import sys
import os
import time

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from detector.intrusion_rules import point_in_polygon, bbox_center_normalized, IntrusionRuleEngine  # noqa: E402
from detector.yolo_detector import Detection  # noqa: E402


def test_point_in_polygon_inside():
    square = [(0.1, 0.1), (0.9, 0.1), (0.9, 0.9), (0.1, 0.9)]
    assert point_in_polygon((0.5, 0.5), square) is True


def test_point_in_polygon_outside():
    square = [(0.1, 0.1), (0.9, 0.1), (0.9, 0.9), (0.1, 0.9)]
    assert point_in_polygon((0.02, 0.02), square) is False


def test_bbox_center_normalized():
    cx, cy = bbox_center_normalized([100, 100, 200, 300], frame_width=640, frame_height=480)
    assert round(cx, 3) == round(150 / 640, 3)
    assert round(cy, 3) == round(200 / 480, 3)


def test_rule_engine_flags_person_in_restricted_zone():
    engine = IntrusionRuleEngine()
    camera = {"id": "CAM-04", "restricted": True, "zone": [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]}
    det = Detection([10, 10, 60, 100], 0.9)
    flagged = engine.evaluate(camera, [det], frame_width=640, frame_height=360)
    assert len(flagged) == 1


def test_rule_engine_ignores_unrestricted_camera():
    engine = IntrusionRuleEngine()
    camera = {"id": "CAM-01", "restricted": False, "zone": None}
    det = Detection([10, 10, 60, 100], 0.9)
    flagged = engine.evaluate(camera, [det], frame_width=640, frame_height=360)
    assert flagged == []


def test_rule_engine_respects_cooldown():
    engine = IntrusionRuleEngine()
    camera = {"id": "CAM-04", "restricted": True, "zone": [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]}
    det = Detection([10, 10, 60, 100], 0.9)
    first = engine.evaluate(camera, [det], frame_width=640, frame_height=360)
    second = engine.evaluate(camera, [det], frame_width=640, frame_height=360)
    assert len(first) == 1
    assert len(second) == 0  # still within cooldown window
