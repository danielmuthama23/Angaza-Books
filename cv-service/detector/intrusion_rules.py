"""
intrusion_rules.py
------------------------------------------------------------------
Decides whether a set of person detections in one camera's frame
constitute an "intrusion" worth alerting the owner about:

  1. The camera must be marked `restricted` (e.g. the storage room).
  2. At least one detection's bounding-box center must fall inside
     the camera's configured restricted-zone polygon.
  3. The camera must not still be within its post-alert cooldown
     window (so one lingering person raises one alert, not one per
     frame).
------------------------------------------------------------------
"""
import time
from datetime import datetime

from config import ALERT_COOLDOWN_SECONDS, ALWAYS_ENFORCE_RESTRICTED_ZONES, BUSINESS_HOURS


def point_in_polygon(point, polygon) -> bool:
    """Standard ray-casting point-in-polygon test. `point` and `polygon`
    points are both in the same coordinate space (normalized 0-1 here)."""
    x, y = point
    inside = False
    n = len(polygon)
    j = n - 1
    for i in range(n):
        xi, yi = polygon[i]
        xj, yj = polygon[j]
        intersects = ((yi > y) != (yj > y)) and (x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi)
        if intersects:
            inside = not inside
        j = i
    return inside


def bbox_center_normalized(bbox, frame_width, frame_height):
    x1, y1, x2, y2 = bbox
    return ((x1 + x2) / 2 / frame_width, (y1 + y2) / 2 / frame_height)


def _within_business_hours() -> bool:
    hour = datetime.now().hour
    return BUSINESS_HOURS[0] <= hour < BUSINESS_HOURS[1]


class IntrusionRuleEngine:
    def __init__(self):
        self._last_alert_at: dict[str, float] = {}

    def _cooldown_active(self, camera_id: str) -> bool:
        last = self._last_alert_at.get(camera_id)
        return last is not None and (time.time() - last) < ALERT_COOLDOWN_SECONDS

    def evaluate(self, camera: dict, detections, frame_width: int, frame_height: int):
        """Returns a list of (detection, reason) tuples that should trigger
        an alert for this camera right now, respecting cooldown."""
        if not camera.get("restricted"):
            return []
        if not ALWAYS_ENFORCE_RESTRICTED_ZONES and _within_business_hours():
            return []
        if self._cooldown_active(camera["id"]):
            return []

        zone = camera.get("zone")
        flagged = []
        for det in detections:
            center = bbox_center_normalized(det.bbox, frame_width, frame_height)
            if zone is None or point_in_polygon(center, zone):
                flagged.append((det, "person detected in restricted zone"))

        if flagged:
            self._last_alert_at[camera["id"]] = time.time()
        return flagged
