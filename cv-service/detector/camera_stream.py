"""
camera_stream.py
------------------------------------------------------------------
Wraps a single camera (webcam index, RTSP/HTTP URL, or nothing at
all) in a background thread that continuously refreshes a "latest
frame" buffer, so API/detector code never blocks on I/O.

If no real source is configured (or cv2 fails to open one — e.g. this
is running in a container/sandbox with no camera hardware attached),
it synthesizes a moving-person placeholder frame instead, so the full
detection -> intrusion-rule -> alert-dispatch pipeline can be
exercised end-to-end without any physical camera.
------------------------------------------------------------------
"""
import threading
import time
import math

import cv2
import numpy as np


class CameraStream:
    def __init__(self, camera_id: str, label: str, source=None, width=640, height=360):
        self.camera_id = camera_id
        self.label = label
        self.source = source
        self.width = width
        self.height = height

        self._cap = None
        self._latest_frame = None
        self._lock = threading.Lock()
        self._running = False
        self._thread = None
        self._t0 = time.time()
        self._synthetic = source is None

        if not self._synthetic:
            self._cap = cv2.VideoCapture(source)
            if not self._cap.isOpened():
                print(f"[camera_stream] could not open source for {camera_id} ({source}); falling back to synthetic frames")
                self._synthetic = True
                self._cap = None

    def start(self):
        self._running = True
        self._thread = threading.Thread(target=self._loop, daemon=True)
        self._thread.start()
        return self

    def stop(self):
        self._running = False
        if self._thread:
            self._thread.join(timeout=2)
        if self._cap:
            self._cap.release()

    def _loop(self):
        while self._running:
            frame = self._read_real_frame() if not self._synthetic else self._synthesize_frame()
            if frame is not None:
                with self._lock:
                    self._latest_frame = frame
            time.sleep(1 / 20)  # ~20 fps polling

    def _read_real_frame(self):
        ok, frame = self._cap.read()
        if not ok:
            return None
        return cv2.resize(frame, (self.width, self.height))

    def _synthesize_frame(self):
        """Generates a placeholder frame with a moving rectangle standing in
        for a person, so the pipeline has something to detect against."""
        frame = np.full((self.height, self.width, 3), (18, 16, 12), dtype=np.uint8)
        for x in range(0, self.width, 24):
            cv2.line(frame, (x, 0), (x, self.height), (28, 26, 22), 1)

        t = time.time() - self._t0
        cx = int(self.width / 2 + math.sin(t * 0.6) * (self.width / 2 - 60))
        cy = int(self.height / 2 + math.cos(t * 0.4) * (self.height / 2 - 60))
        w, h = 54, 110
        x1, y1 = max(0, cx - w // 2), max(0, cy - h // 2)
        x2, y2 = min(self.width, cx + w // 2), min(self.height, cy + h // 2)
        cv2.rectangle(frame, (x1, y1), (x2, y2), (60, 90, 110), -1)
        cv2.putText(frame, "SYNTHETIC FEED", (10, self.height - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (200, 200, 200), 1)
        return frame

    def get_frame(self):
        with self._lock:
            return None if self._latest_frame is None else self._latest_frame.copy()

    def get_jpeg(self, quality=80):
        frame = self.get_frame()
        if frame is None:
            return None
        ok, buf = cv2.imencode(".jpg", frame, [int(cv2.IMWRITE_JPEG_QUALITY), quality])
        return buf.tobytes() if ok else None
