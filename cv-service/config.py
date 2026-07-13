"""
config.py
------------------------------------------------------------------
Central configuration for the computer-vision security service:
which cameras exist, which ones guard restricted areas, and the
polygon zone within each restricted camera's frame that counts as
"inside the restricted area" for intrusion detection.

Camera `source` accepts:
  - an integer, e.g. 0            -> local webcam index
  - an RTSP/HTTP URL string       -> "rtsp://user:pass@host/stream1"
  - None                          -> synthetic demo frames (no hardware
                                      required; used for local dev/demo)
------------------------------------------------------------------
"""
import os

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:4000")
SERVICE_SECRET = os.getenv("CV_SERVICE_SHARED_SECRET", "change-this-too")

# How often (in frames) to run the (relatively expensive) YOLO pass.
DETECT_EVERY_N_FRAMES = int(os.getenv("DETECT_EVERY_N_FRAMES", "5"))

# Minimum seconds between repeat intrusion alerts for the *same* camera,
# so one lingering person doesn't spam the owner with duplicate alerts.
ALERT_COOLDOWN_SECONDS = int(os.getenv("ALERT_COOLDOWN_SECONDS", "45"))

# Confidence threshold below which a "person" detection is ignored.
PERSON_CONF_THRESHOLD = float(os.getenv("PERSON_CONF_THRESHOLD", "0.55"))

CAMERAS = [
    {
        "id": "CAM-01",
        "label": "Front Entrance",
        "source": os.getenv("CAM_01_SOURCE") or None,
        "restricted": False,
        "zone": None,
    },
    {
        "id": "CAM-02",
        "label": "Sales Floor",
        "source": os.getenv("CAM_02_SOURCE") or None,
        "restricted": False,
        "zone": None,
    },
    {
        "id": "CAM-03",
        "label": "Reading Nook",
        "source": os.getenv("CAM_03_SOURCE") or None,
        "restricted": False,
        "zone": None,
    },
    {
        "id": "CAM-04",
        "label": "Storage Room",
        "source": os.getenv("CAM_04_SOURCE") or None,
        "restricted": True,
        # Polygon (in normalized 0-1 coordinates so it works at any
        # resolution) marking the shelving/stockroom area customers and
        # unrecognized staff should never be standing in.
        "zone": [(0.05, 0.15), (0.95, 0.15), (0.95, 0.95), (0.05, 0.95)],
    },
]

# Restricted cameras are treated as "always restricted" (a stockroom has
# no legitimate walk-in traffic), but you could extend this with real
# business-hours logic, e.g. only alert outside 08:00-20:00.
ALWAYS_ENFORCE_RESTRICTED_ZONES = True
BUSINESS_HOURS = (8, 20)  # 24h clock, used only if ALWAYS_ENFORCE_RESTRICTED_ZONES is False
