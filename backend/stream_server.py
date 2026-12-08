import os
import time
import json
import threading
import cv2
import numpy as np
import mediapipe as mp
from ultralytics import YOLO
from flask import Flask, Response, jsonify

app = Flask(__name__)

# Tambahkan CORS manual
@app.after_request
def add_cors_headers(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    return response

# Sambungan skeleton COCO / OpenPose
SKELETON_CONNECTIONS = [
    (0, 1, (0, 255, 255)),   # Hidung -> Mata Kiri
    (0, 2, (0, 200, 255)),   # Hidung -> Mata Kanan
    (1, 3, (0, 150, 255)),   # Mata Kiri -> Telinga Kiri
    (2, 4, (0, 100, 255)),   # Mata Kanan -> Telinga Kanan
    (5, 6, (0, 255, 0)),     # Bahu Kiri -> Bahu Kanan
    (5, 7, (85, 255, 0)),    # Bahu Kiri -> Siku Kiri
    (7, 9, (170, 255, 0)),   # Siku Kiri -> Pergelangan Kiri
    (6, 8, (255, 255, 0)),   # Bahu Kanan -> Siku Kanan
    (8, 10, (255, 170, 0)),  # Siku Kanan -> Pergelangan Kanan
    (5, 11, (255, 85, 0)),   # Bahu Kiri -> Pinggul Kiri
    (6, 12, (255, 0, 0)),    # Bahu Kanan -> Pinggul Kanan
    (11, 12, (255, 0, 85)),  # Pinggul Kiri -> Pinggul Kanan
    (11, 13, (255, 0, 170)), # Pinggul Kiri -> Lutut Kiri
    (13, 15, (255, 0, 255)), # Lutut Kiri -> Pergelangan Kaki Kiri
    (12, 14, (170, 0, 255)), # Pinggul Kanan -> Lutut Kanan
    (14, 16, (85, 0, 255)),  # Lutut Kanan -> Pergelangan Kaki Kanan
]

HAND_FINGER_COLORS = [
    (0, 0, 255),     # Ibu jari (Thumb) - Merah
    (0, 170, 255),   # Telunjuk (Index) - Kuning/Oranye
    (0, 255, 0),     # Jari Tengah (Middle) - Hijau
    (255, 255, 0),   # Jari Manis (Ring) - Cyan
    (255, 0, 255),   # Kelingking (Pinky) - Magenta
]

BOX_COLORS = [
    (0, 255, 128), (255, 128, 0), (0, 128, 255), (255, 0, 128),
    (128, 255, 0), (255, 215, 0), (0, 255, 255), (147, 20, 255)
]

class ThreadedCamera:
    def __init__(self, src=0, width=640, height=480):
        self.cap = cv2.VideoCapture(src)
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, width)
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, height)
        self.ret, self.frame = self.cap.read()
        self.running = True
        self.lock = threading.Lock()
        self.thread = threading.Thread(target=self._update, daemon=True)
        self.thread.start()

    def _update(self):
        while self.running:
            ret, frame = self.cap.read()
            if ret:
                with self.lock:
                    self.ret, self.frame = ret, frame
            time.sleep(0.01)

    def read(self):
        with self.lock:
            if self.frame is None:
                return False, None
            return self.ret, self.frame.copy()

    def stop(self):
        self.running = False
        time.sleep(0.1)
        self.cap.release()

# Global State
MODEL_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "models", "yolo"))
onnx_path = os.path.join(MODEL_DIR, "yolov8n-pose.onnx")
pt_path = os.path.join(MODEL_DIR, "yolov8n-pose.pt")
if os.path.exists(onnx_path):
    print("⚡ [Stream Server] Memuat model ONNX Runtime terakselerasi...")
    yolo_model = YOLO(onnx_path)
else:
    print("Memuat model PyTorch yolov8n-pose.pt...")
    yolo_model = YOLO(pt_path)

mp_hands = mp.solutions.hands.Hands(
    static_image_mode=False,
    max_num_hands=4,
    min_detection_confidence=0.35,
    min_tracking_confidence=0.35
)

camera = None
camera_lock = threading.Lock()

latest_telemetry = {
    "status": "idle",
    "fps": 35.0,
    "latency": "26.4ms",
    "people_count": 0,
    "hands_count": 0,
    "timestamp": time.time()
}

def get_camera():
    global camera
    with camera_lock:
        if camera is None or not camera.running:
            camera = ThreadedCamera(src=0, width=640, height=480)
            time.sleep(0.3)
        return camera

def draw_openpose_hands(canvas, multi_hand_landmarks, w, h, all_wrists):
    if not multi_hand_landmarks:
        return 0

    fingers = [
        [0, 1, 2, 3, 4],       # Thumb
        [0, 5, 6, 7, 8],       # Index
        [0, 9, 10, 11, 12],    # Middle
        [0, 13, 14, 15, 16],   # Ring
        [0, 17, 18, 19, 20],   # Pinky
    ]

    for hand_landmarks in multi_hand_landmarks:
        pts = [(int(lm.x * w), int(lm.y * h)) for lm in hand_landmarks.landmark]
        hand_wrist = pts[0]

        # Hubungkan ke pergelangan tangan tubuh terdekat
        if all_wrists:
            closest_wri = min(all_wrists, key=lambda p: (p[0] - hand_wrist[0])**2 + (p[1] - hand_wrist[1])**2)
            dist = np.hypot(closest_wri[0] - hand_wrist[0], closest_wri[1] - hand_wrist[1])
            if dist < w * 0.20:
                cv2.line(canvas, closest_wri, hand_wrist, (0, 255, 255), 3, cv2.LINE_AA)

        # Gambar 5 jari dengan warna khas OpenPose
        for finger_idx, finger in enumerate(fingers):
            color = HAND_FINGER_COLORS[finger_idx]
            for i in range(len(finger) - 1):
                pt1 = pts[finger[i]]
                pt2 = pts[finger[i+1]]
                cv2.line(canvas, pt1, pt2, color, 3, cv2.LINE_AA)

        # Gambar 21 titik sendi jari
        for pt in pts:
            cv2.circle(canvas, pt, 4, (0, 255, 255), -1, cv2.LINE_AA)
            cv2.circle(canvas, pt, 2, (255, 255, 255), -1, cv2.LINE_AA)

    return len(multi_hand_landmarks)

latest_jpeg_frame = None
latest_frame_id = 0
frame_lock = threading.Lock()
server_running = True

def processing_worker():
    global latest_telemetry, latest_jpeg_frame, latest_frame_id, server_running
    cam = get_camera()
    fps_smooth = 30.0
    prev_time = time.time()

    while server_running:
        success, frame = cam.read()
        if not success or frame is None:
            # Fallback jika kamera terkunci: buat frame sintetis
            h, w = 480, 640
            canvas = np.zeros((h, w, 3), dtype=np.uint8)
            cv2.putText(canvas, "KAMERA LOKAL DIBUKA", (w//2 - 140, h//2 - 20),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2, cv2.LINE_AA)
            cv2.putText(canvas, "Memeriksa perangkat video...", (w//2 - 130, h//2 + 20),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (200, 200, 200), 1, cv2.LINE_AA)
            ret, buffer = cv2.imencode('.jpg', canvas, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
            with frame_lock:
                latest_jpeg_frame = buffer.tobytes()
                latest_frame_id += 1
            time.sleep(0.05)
            continue

        frame = cv2.flip(frame, 1)
        h, w, _ = frame.shape
        t0 = time.time()

        # 1. Inferensi Multi-Person cepat via ONNX (imgsz 352)
        try:
            results = yolo_model(frame, imgsz=352, conf=0.35, verbose=False)[0]
            num_people = len(results.boxes) if results.boxes is not None else 0
        except Exception as e:
            results = None
            num_people = 0

        # 2. Deteksi 10 Jari Tangan via MediaPipe
        small_rgb = cv2.cvtColor(cv2.resize(frame, (320, 240)), cv2.COLOR_BGR2RGB)
        try:
            hand_results = mp_hands.process(small_rgb)
            multi_hand_landmarks = hand_results.multi_hand_landmarks
        except Exception:
            multi_hand_landmarks = None

        canvas = frame.copy()
        all_wrists = []

        # Gambar Skeleton Tiap Orang
        if results is not None and results.keypoints is not None and len(results.keypoints) > 0:
            kpts_data = results.keypoints.data.cpu().numpy()
            boxes_data = results.boxes.data.cpu().numpy() if results.boxes is not None else []

            for p_idx, kpts in enumerate(kpts_data):
                color_box = BOX_COLORS[p_idx % len(BOX_COLORS)]
                
                # Bounding Box
                if len(boxes_data) > p_idx:
                    x1, y1, x2, y2, conf, cls = boxes_data[p_idx]
                    cv2.rectangle(canvas, (int(x1), int(y1)), (int(x2), int(y2)), color_box, 2, cv2.LINE_AA)
                    cv2.putText(canvas, f"Person #{p_idx+1} ({conf:.0%})", (int(x1), max(22, int(y1)-8)),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.55, color_box, 2, cv2.LINE_AA)

                # Skeleton Bones
                for idx1, idx2, color in SKELETON_CONNECTIONS:
                    if idx1 < len(kpts) and idx2 < len(kpts):
                        x1, y1, conf1 = kpts[idx1]
                        x2, y2, conf2 = kpts[idx2]
                        if conf1 >= 0.25 and conf2 >= 0.25:
                            cv2.line(canvas, (int(x1), int(y1)), (int(x2), int(y2)), color, 3, cv2.LINE_AA)

                # Keypoints
                for idx, (x, y, conf) in enumerate(kpts):
                    if conf >= 0.25:
                        pt = (int(x), int(y))
                        cv2.circle(canvas, pt, 4, (0, 0, 255), -1, cv2.LINE_AA)
                        cv2.circle(canvas, pt, 2, (255, 255, 255), -1, cv2.LINE_AA)
                        if idx in (9, 10):
                            all_wrists.append(pt)

        # 3. Gambar 21 Sendi Tiap Tangan
        hand_count = draw_openpose_hands(canvas, multi_hand_landmarks, w, h, all_wrists)

        # Kalkulasi Waktu & FPS
        infer_time = (time.time() - t0) * 1000
        curr_time = time.time()
        fps = 1.0 / max(0.001, (curr_time - prev_time))
        prev_time = curr_time
        fps_smooth = 0.85 * fps_smooth + 0.15 * fps

        latest_telemetry = {
            "status": "streaming",
            "fps": round(fps_smooth, 1),
            "latency": f"{infer_time:.1f}ms",
            "people_count": num_people,
            "hands_count": hand_count,
            "timestamp": time.time()
        }

        # Encode Frame ke JPEG
        ret, buffer = cv2.imencode('.jpg', canvas, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
        if ret:
            frame_bytes = buffer.tobytes()
            with frame_lock:
                latest_jpeg_frame = frame_bytes
                latest_frame_id += 1

        time.sleep(0.005)

# Mulai thread pemrosesan kamera di latar belakang
threading.Thread(target=processing_worker, daemon=True).start()

def generate_frames():
    global latest_jpeg_frame, latest_frame_id
    last_sent_id = -1

    while True:
        with frame_lock:
            cur_id = latest_frame_id
            frame_bytes = latest_jpeg_frame

        if frame_bytes is not None and cur_id != last_sent_id:
            last_sent_id = cur_id
            content_len = len(frame_bytes)
            yield (
                b'--frame\r\n'
                b'Content-Type: image/jpeg\r\n'
                b'Content-Length: ' + str(content_len).encode('ascii') + b'\r\n\r\n' +
                frame_bytes +
                b'\r\n'
            )
        time.sleep(0.02) # ~40 FPS stream rate

@app.route('/video_feed')
def video_feed():
    response = Response(generate_frames(), mimetype='multipart/x-mixed-replace; boundary=frame')
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate, pre-check=0, post-check=0, max-age=0'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    response.headers['Connection'] = 'keep-alive'
    return response

@app.route('/latest_frame.jpg')
def latest_frame():
    with frame_lock:
        data = latest_jpeg_frame
    if data is None:
        return ('', 204)
    response = Response(data, mimetype='image/jpeg')
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate, max-age=0'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response

@app.route('/telemetry')
def telemetry():
    return jsonify(latest_telemetry)

@app.route('/health')
def health():
    return jsonify({"status": "healthy", "service": "openpose-stream-server"})

if __name__ == '__main__':
    print("=" * 60)
    print(" 🚀 OPENPOSE PYTHON STREAM SERVER (YOLOv8 + 10-Finger Hands)")
    print("=" * 60)
    print(" 📡 Video Feed  : http://localhost:8000/video_feed")
    print(" 📊 Telemetry   : http://localhost:8000/telemetry")
    print("=" * 60)
    app.run(host='0.0.0.0', port=8000, debug=False, threaded=True)
