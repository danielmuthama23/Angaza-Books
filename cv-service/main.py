"""
main.py
------------------------------------------------------------------
Angaza Books computer-vision security service.

For every configured camera this starts:
  - a CameraStream        (background frame capture / synthesis)
  - a detection worker     (runs YOLO every N frames, evaluates
                             intrusion rules, dispatches alerts)

And exposes:
  GET  /health
  GET  /cameras                      list configured cameras + status
  GET  /cameras/{id}/snapshot.jpg    latest annotated frame (JPEG)
  GET  /cameras/{id}/stream          live MJPEG stream (multipart)
  WS   /ws/detections                live JSON detection events, all cameras
  GET  /snapshots/{file}             static intrusion-evidence snapshots

Run with:  uvicorn main:app --reload --port 8001
------------------------------------------------------------------
"""
import asyncio
import json
import os
import threading
import time

import cv2
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv

load_dotenv()

from config import CAMERAS, DETECT_EVERY_N_FRAMES, PERSON_CONF_THRESHOLD  # noqa: E402
from detector.camera_stream import CameraStream  # noqa: E402
from detector.yolo_detector import YoloPersonDetector  # noqa: E402
from detector.intrusion_rules import IntrusionRuleEngine  # noqa: E402
from detector.alert_dispatcher import AlertDispatcher  # noqa: E402

app = FastAPI(title="Angaza Books CV Security Service", version="1.0.0")

SNAPSHOT_DIR = os.path.join(os.path.dirname(__file__), "snapshots")
os.makedirs(SNAPSHOT_DIR, exist_ok=True)
app.mount("/snapshots", StaticFiles(directory=SNAPSHOT_DIR), name="snapshots")

detector = YoloPersonDetector(conf_threshold=PERSON_CONF_THRESHOLD)
rule_engine = IntrusionRuleEngine()
dispatcher = AlertDispatcher()

streams: dict[str, CameraStream] = {}
latest_detections: dict[str, list] = {c["id"]: [] for c in CAMERAS}
_ws_clients: set[WebSocket] = set()
_frame_counters: dict[str, int] = {c["id"]: 0 for c in CAMERAS}


def _annotate(frame, detections, alert: bool):
    color = (60, 90, 224) if not alert else (60, 60, 224)  # BGR: teal-ish normally, red on active alert
    for det in detections:
        x1, y1, x2, y2 = [int(v) for v in det.bbox]
        cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
        label = f"person {det.confidence:.2f}" + (" · unauthorized" if alert else "")
        cv2.putText(frame, label, (x1, max(0, y1 - 8)), cv2.FONT_HERSHEY_SIMPLEX, 0.45, color, 1)
    cv2.putText(frame, time.strftime("%H:%M:%S"), (8, frame.shape[0] - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (220, 220, 220), 1)
    return frame


def _camera_worker(camera: dict):
    cam_id = camera["id"]
    stream = streams[cam_id]
    while True:
        frame = stream.get_frame()
        if frame is None:
            time.sleep(0.1)
            continue

        _frame_counters[cam_id] += 1
        run_detection = _frame_counters[cam_id] % DETECT_EVERY_N_FRAMES == 0

        if run_detection:
            detections = detector.detect(frame)
            latest_detections[cam_id] = [d.to_dict() for d in detections]

            flagged = rule_engine.evaluate(camera, detections, frame.shape[1], frame.shape[0])
            for det, reason in flagged:
                dispatcher.dispatch(cam_id, det, frame=frame, note=reason)
                _broadcast_ws({"type": "intrusion", "cameraId": cam_id, "confidence": det.confidence, "reason": reason})

            _broadcast_ws({"type": "detections", "cameraId": cam_id, "detections": latest_detections[cam_id]})

        time.sleep(1 / 15)  # cap worker loop ~15fps


def _broadcast_ws(message: dict):
    if not _ws_clients:
        return
    payload = json.dumps(message)
    dead = []
    for ws in _ws_clients:
        try:
            asyncio.run_coroutine_threadsafe(ws.send_text(payload), _loop)
        except Exception:  # noqa: BLE001
            dead.append(ws)
    for ws in dead:
        _ws_clients.discard(ws)


_loop = None  # set on startup so the sync worker threads can schedule websocket sends


@app.on_event("startup")
async def startup():
    global _loop
    _loop = asyncio.get_event_loop()
    for camera in CAMERAS:
        stream = CameraStream(camera["id"], camera["label"], source=camera["source"]).start()
        streams[camera["id"]] = stream
        threading.Thread(target=_camera_worker, args=(camera,), daemon=True).start()
    print(f"[main] started {len(CAMERAS)} camera stream(s); detector mode = {detector.mode}")


@app.get("/health")
async def health():
    return {"ok": True, "service": "angaza-cv-service", "detector_mode": detector.mode, "cameras": len(CAMERAS)}


@app.get("/cameras")
async def list_cameras():
    return [
        {**{k: v for k, v in c.items() if k != "zone"}, "status": "online" if streams[c["id"]].get_frame() is not None else "starting"}
        for c in CAMERAS
    ]


def _camera_or_404(camera_id: str):
    cam = next((c for c in CAMERAS if c["id"] == camera_id), None)
    if cam is None or camera_id not in streams:
        return None, None
    return cam, streams[camera_id]


@app.get("/cameras/{camera_id}/snapshot.jpg")
async def snapshot(camera_id: str):
    cam, stream = _camera_or_404(camera_id)
    if not cam:
        return JSONResponse({"error": "unknown camera"}, status_code=404)
    frame = stream.get_frame()
    if frame is None:
        return JSONResponse({"error": "no frame yet"}, status_code=503)
    frame = _annotate(frame.copy(), [], alert=False)
    ok, buf = cv2.imencode(".jpg", frame)
    return StreamingResponse(iter([buf.tobytes()]), media_type="image/jpeg")


@app.get("/cameras/{camera_id}/stream")
async def stream_camera(camera_id: str):
    cam, stream = _camera_or_404(camera_id)
    if not cam:
        return JSONResponse({"error": "unknown camera"}, status_code=404)

    def gen():
        while True:
            frame = stream.get_frame()
            if frame is not None:
                annotated = _annotate(frame.copy(), [], alert=False)
                ok, buf = cv2.imencode(".jpg", annotated)
                if ok:
                    yield (b"--frame\r\nContent-Type: image/jpeg\r\n\r\n" + buf.tobytes() + b"\r\n")
            time.sleep(1 / 12)

    return StreamingResponse(gen(), media_type="multipart/x-mixed-replace; boundary=frame")


@app.websocket("/ws/detections")
async def ws_detections(websocket: WebSocket):
    await websocket.accept()
    _ws_clients.add(websocket)
    try:
        while True:
            await websocket.receive_text()  # keep-alive ping/pong from client; we don't expect real messages
    except WebSocketDisconnect:
        _ws_clients.discard(websocket)
