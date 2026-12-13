"""Face detector with the old MediaPipe interface and an OpenCV fallback.

Newer MediaPipe releases (0.10.30+ / 1.x) removed `mp.solutions`, which the
original claude-shorts scripts call. `make_detector()` returns an object with
the same `.process(rgb)` / `.close()` interface:

- MediaPipe legacy face detection when `mp.solutions` exists,
- otherwise OpenCV's bundled Haar cascade (ships with opencv-python and
  opencv-python-headless, no download needed).

Results expose `.detections`, each with
`.location_data.relative_bounding_box` (xmin, ymin, width, height in 0..1).
"""

from types import SimpleNamespace


def _mediapipe_detector():
    try:
        import mediapipe as mp
        solutions = getattr(mp, "solutions", None)
        if solutions is None or not hasattr(solutions, "face_detection"):
            return None
        return solutions.face_detection.FaceDetection(
            model_selection=1, min_detection_confidence=0.5)
    except Exception:
        return None


class _OpenCVDetector:
    backend = "opencv-haar"

    def __init__(self):
        import cv2
        path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        self._cv2 = cv2
        self._cascade = cv2.CascadeClassifier(path)
        if self._cascade.empty():
            raise RuntimeError(f"OpenCV face cascade not found at {path}")

    def process(self, rgb):
        cv2 = self._cv2
        h, w = rgb.shape[:2]
        gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
        min_side = max(24, int(min(w, h) * 0.05))
        faces = self._cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=6, minSize=(min_side, min_side))
        detections = []
        for (x, y, fw, fh) in faces:
            box = SimpleNamespace(xmin=x / w, ymin=y / h, width=fw / w, height=fh / h)
            detections.append(SimpleNamespace(
                location_data=SimpleNamespace(relative_bounding_box=box)))
        return SimpleNamespace(detections=detections or None)

    def close(self):
        pass


def make_detector():
    det = _mediapipe_detector()
    if det is not None:
        return det
    return _OpenCVDetector()
