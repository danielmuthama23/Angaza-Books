# Model weights

Place YOLOv8 weights here, e.g. `yolov8n.pt` (nano — fastest, good for CPU)
or `yolov8s.pt` (small — better accuracy if you have a GPU).

Ultralytics will auto-download the file the first time `YoloPersonDetector`
runs if it isn't present here, as long as the container/host has internet
access:

```bash
python -c "from ultralytics import YOLO; YOLO('yolov8n.pt')"
```

If `ultralytics`/`torch` can't be installed on this machine (no matching
wheel, no GPU, offline environment, etc.), you don't need anything here —
`detector/yolo_detector.py` automatically falls back to an OpenCV
background-subtraction "motion blob" detector so the rest of the security
pipeline (streaming, restricted-zone rules, alert dispatch, Hedera
logging) still runs end-to-end.
