"""
alert_dispatcher.py
------------------------------------------------------------------
Sends a confirmed intrusion event to the main backend's
POST /api/security/intrusion webhook, which is what actually writes
the immutable Hedera ledger entry, raises the dashboard alert, and
pushes the real-time websocket event to connected clients.

Also saves a JPEG snapshot of the offending frame to disk (served
statically by main.py) so the alert can carry visual evidence.
------------------------------------------------------------------
"""
import os
import time
import uuid

import cv2
import httpx

from config import BACKEND_URL, SERVICE_SECRET

SNAPSHOT_DIR = os.path.join(os.path.dirname(__file__), "..", "snapshots")
os.makedirs(SNAPSHOT_DIR, exist_ok=True)


class AlertDispatcher:
    def __init__(self, backend_url: str = BACKEND_URL, secret: str = SERVICE_SECRET, max_retries: int = 3):
        self.backend_url = backend_url.rstrip("/")
        self.secret = secret
        self.max_retries = max_retries

    def _save_snapshot(self, frame, camera_id: str) -> str:
        filename = f"{camera_id}-{uuid.uuid4().hex[:8]}.jpg"
        path = os.path.join(SNAPSHOT_DIR, filename)
        cv2.imwrite(path, frame)
        return f"/snapshots/{filename}"

    def dispatch(self, camera_id: str, detection, frame=None, note: str | None = None) -> bool:
        snapshot_url = self._save_snapshot(frame, camera_id) if frame is not None else None
        payload = {
            "cameraId": camera_id,
            "confidence": detection.confidence,
            "bbox": detection.bbox,
            "snapshotUrl": snapshot_url,
            "note": note,
        }
        headers = {"x-service-secret": self.secret, "Content-Type": "application/json"}

        for attempt in range(1, self.max_retries + 1):
            try:
                resp = httpx.post(f"{self.backend_url}/api/security/intrusion", json=payload, headers=headers, timeout=5.0)
                if resp.status_code < 300:
                    print(f"[alert_dispatcher] intrusion reported for {camera_id} (attempt {attempt})")
                    return True
                print(f"[alert_dispatcher] backend responded {resp.status_code}: {resp.text}")
            except httpx.HTTPError as exc:
                print(f"[alert_dispatcher] attempt {attempt} failed: {exc}")
            time.sleep(0.5 * attempt)  # simple linear backoff
        print(f"[alert_dispatcher] giving up after {self.max_retries} attempts for {camera_id}")
        return False
