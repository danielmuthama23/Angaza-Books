"""
yolo_detector.py
------------------------------------------------------------------
Thin wrapper around Ultralytics YOLOv8 filtered down to the "person"
class (COCO class id 0) — that's all a shoplifting/intrusion monitor
actually needs.

Like hederaService.js on the backend, this degrades gracefully: if
`ultralytics`/`torch` aren't installed (e.g. no GPU box available),
it falls back to a simple motion-blob detector using OpenCV background
subtraction, so the whole intrusion pipeline keeps working — with
real, if less accurate, "person-shaped blob" detections — until you
install the real model.
------------------------------------------------------------------
"""
import cv2
import numpy as np

PERSON_CLASS_ID = 0


class Detection:
    __slots__ = ("bbox", "confidence", "class_name")

    def __init__(self, bbox, confidence, class_name="person"):
        self.bbox = bbox  # [x1, y1, x2, y2] in pixels
        self.confidence = confidence
        self.class_name = class_name

    def to_dict(self):
        return {"bbox": list(self.bbox), "confidence": round(float(self.confidence), 3), "class_name": self.class_name}


class YoloPersonDetector:
    def __init__(self, model_path="yolov8n.pt", conf_threshold=0.55):
        self.conf_threshold = conf_threshold
        self.model = None
        self.mode = "yolo"
        try:
            from ultralytics import YOLO  # heavy import — deferred so the rest of the service works without it

            self.model = YOLO(model_path)
            print(f"[yolo_detector] loaded {model_path}")
        except Exception as exc:  # noqa: BLE001 - deliberately broad: any failure means "use the fallback"
            print(f"[yolo_detector] ultralytics unavailable ({exc}); using motion-blob fallback detector")
            self.mode = "motion-fallback"
            self._bg_subtractor = cv2.createBackgroundSubtractorMOG2(history=200, varThreshold=40, detectShadows=False)

    def detect(self, frame) -> list[Detection]:
        if self.mode == "yolo":
            return self._detect_yolo(frame)
        return self._detect_motion_fallback(frame)

    def _detect_yolo(self, frame) -> list[Detection]:
        results = self.model.predict(frame, verbose=False, conf=self.conf_threshold, classes=[PERSON_CLASS_ID])
        detections = []
        for r in results:
            for box in r.boxes:
                conf = float(box.conf[0])
                if conf < self.conf_threshold:
                    continue
                x1, y1, x2, y2 = [float(v) for v in box.xyxy[0]]
                detections.append(Detection([x1, y1, x2, y2], conf))
        return detections

    def _detect_motion_fallback(self, frame) -> list[Detection]:
        """Background-subtraction based blob detector. Not a real classifier,
        but good enough to demonstrate the alerting pipeline without a GPU
        or the ultralytics dependency installed."""
        mask = self._bg_subtractor.apply(frame)
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        detections = []
        for c in contours:
            area = cv2.contourArea(c)
            if area < 1500:  # ignore small noise blobs
                continue
            x, y, w, h = cv2.boundingRect(c)
            aspect = h / max(w, 1)
            if aspect < 1.1:  # people are taller than they are wide; filters out most non-person blobs
                continue
            # Pseudo-confidence scaled by blob size, capped at 0.95
            confidence = min(0.95, 0.5 + area / 40000)
            if confidence < self.conf_threshold:
                continue
            detections.append(Detection([x, y, x + w, y + h], confidence))
        return detections
