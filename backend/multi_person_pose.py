import sys
import os
import time
import json
import argparse
import threading
import cv2
import numpy as np
import mediapipe as mp
from ultralytics import YOLO

# Sambungan skeleton COCO / OpenPose (17 keypoints tubuh)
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

# Warna 5 Jari Tangan khas OpenPose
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
    """Membaca frame webcam di background thread agar tidak menahan FPS."""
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

    def read(self):
        with self.lock:
            if self.frame is None:
                return False, None
            return self.ret, self.frame.copy()

    def stop(self):
        self.running = False
        time.sleep(0.1)
        self.cap.release()

def draw_person_skeleton(canvas, kpts, conf_thresh=0.2):
    wrists = []
    for idx1, idx2, color in SKELETON_CONNECTIONS:
        if idx1 < len(kpts) and idx2 < len(kpts):
            x1, y1, conf1 = kpts[idx1]
            x2, y2, conf2 = kpts[idx2]
            if conf1 >= conf_thresh and conf2 >= conf_thresh:
                pt1 = (int(x1), int(y1))
                pt2 = (int(x2), int(y2))
                cv2.line(canvas, pt1, pt2, color, 3, cv2.LINE_AA)

    for idx, (x, y, conf) in enumerate(kpts):
        if conf >= conf_thresh:
            pt = (int(x), int(y))
            cv2.circle(canvas, pt, 4, (0, 0, 255), -1, cv2.LINE_AA)
            cv2.circle(canvas, pt, 2, (255, 255, 255), -1, cv2.LINE_AA)
            if idx in (9, 10):
                wrists.append(pt)

    return wrists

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

    hand_count = len(multi_hand_landmarks)

    for hand_landmarks in multi_hand_landmarks:
        pts = [(int(lm.x * w), int(lm.y * h)) for lm in hand_landmarks.landmark]
        hand_wrist = pts[0]

        if all_wrists:
            closest_wri = min(all_wrists, key=lambda p: (p[0] - hand_wrist[0])**2 + (p[1] - hand_wrist[1])**2)
            dist = np.hypot(closest_wri[0] - hand_wrist[0], closest_wri[1] - hand_wrist[1])
            if dist < w * 0.15:
                cv2.line(canvas, closest_wri, hand_wrist, (0, 255, 255), 3, cv2.LINE_AA)

        palm = [5, 9, 13, 17, 0]
        for i in range(len(palm) - 1):
            cv2.line(canvas, pts[palm[i]], pts[palm[i+1]], (120, 120, 120), 2, cv2.LINE_AA)

        for f_idx, finger in enumerate(fingers):
            color = HAND_FINGER_COLORS[f_idx]
            for i in range(len(finger) - 1):
                p1 = pts[finger[i]]
                p2 = pts[finger[i+1]]
                cv2.line(canvas, p1, p2, color, 3, cv2.LINE_AA)

        for pt in pts:
            cv2.circle(canvas, pt, 4, (0, 255, 255), -1, cv2.LINE_AA)
            cv2.circle(canvas, pt, 2, (0, 0, 0), -1, cv2.LINE_AA)

    return hand_count

def export_tubes_json(results_data, filename="tubes_multi_pose.json"):
    with open(filename, "w") as f:
        json.dump(results_data, f, indent=2)
    print(f"📁 [Tubes Report] Data keypoints berhasil diekspor ke: {filename}")

def main():
    parser = argparse.ArgumentParser(description="Multi-Person Pose Super Fast untuk Tubes")
    parser.add_argument("--source", type=str, default="0",
                        help="Input source: '0' untuk webcam, atau path file video/gambar")
    parser.add_argument("--conf", type=float, default=0.25,
                        help="Confidence threshold deteksi orang (default: 0.25)")
    args = parser.parse_args()

    print("=" * 65)
    print(" 🚀 MULTI-PERSON POSE HIGH-FPS (Akselerasi ONNX + Multithreading)")
    print("=" * 65)
    print(" Shortcut Kecepatan:")
    print("   [1] : Mode TURBO (30+ FPS, Super Halus)")
    print("   [2] : Mode BALANCED (20-25 FPS)")
    print("   [3] : Mode HD (Akurasi Tinggi)")
    print(" Kontrol:")
    print("   [b] : Toggle Background Hitam (ControlNet) / Overlay")
    print("   [t] : Toggle Bounding Box On/Off")
    print("   [h] : Toggle Deteksi Jari Tangan On/Off")
    print("   [r] : Mulai / Stop Rekam Video (.mp4)")
    print("   [j] : Ekspor Data Koordinat ke JSON (Laporan Tubes)")
    print("   [s] : Screenshot Foto")
    print("   [q] : Keluar")
    print("=" * 65)

    # Muat model ONNX teroptimasi jika ada, atau fallback ke .pt
    model_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "models", "yolo"))
    onnx_path = os.path.join(model_dir, "yolov8n-pose.onnx")
    pt_path = os.path.join(model_dir, "yolov8n-pose.pt")
    if os.path.exists(onnx_path):
        print("⚡ Menggunakan model ONNX Runtime terakselerasi...")
        yolo_model = YOLO(onnx_path)
    else:
        print("Memuat model PyTorch...")
        yolo_model = YOLO(pt_path)

    # Inisialisasi MediaPipe Hands ringan
    mp_hands = mp.solutions.hands.Hands(
        static_image_mode=False,
        max_num_hands=4,
        min_detection_confidence=0.35,
        min_tracking_confidence=0.35
    )
    print("✅ Engine Pose siap digunakan!\n")

    is_webcam = args.source == "0" or args.source.isdigit()

    if is_webcam:
        cam_idx = int(args.source)
        cam = ThreadedCamera(src=cam_idx, width=640, height=480)
        time.sleep(0.5)
    else:
        cam = cv2.VideoCapture(args.source)
        if not cam.isOpened():
            print(f"❌ Error: Tidak dapat membuka source {args.source}")
            return

    current_conf = args.conf
    # Mode inferensi: 1: Turbo (320), 2: Balanced (384), 3: HD (480)
    img_sizes = {1: 320, 2: 384, 3: 480}
    current_mode_key = 1
    current_imgsz = img_sizes[current_mode_key]

    black_bg = False
    show_boxes = True
    enable_hands = True
    is_recording = False
    video_writer = None
    prev_time = time.time()
    fps_smooth = 30.0

    while True:
        if is_webcam:
            success, frame = cam.read()
        else:
            success, frame = cam.read()

        if not success or frame is None:
            if not is_webcam:
                print("Video selesai.")
                break
            time.sleep(0.005)
            continue

        if is_webcam:
            frame = cv2.flip(frame, 1)

        h, w, _ = frame.shape

        # 1. Inferensi Multi-Person cepat via ONNX (imgsz disesuaikan)
        results = yolo_model(frame, imgsz=current_imgsz, conf=current_conf, verbose=False)[0]
        num_people = len(results.boxes) if results.boxes is not None else 0

        # 2. Deteksi Jari Tangan cepat
        multi_hand_landmarks = None
        if enable_hands:
            # Gunakan versi resize ringan untuk deteksi tangan agar hemat komputasi
            small_rgb = cv2.cvtColor(cv2.resize(frame, (320, 240)), cv2.COLOR_BGR2RGB)
            hand_results = mp_hands.process(small_rgb)
            multi_hand_landmarks = hand_results.multi_hand_landmarks

        # Siapkan canvas
        if black_bg:
            canvas = np.zeros_like(frame)
        else:
            canvas = frame.copy()

        all_wrists = []
        people_export_data = []

        if results.keypoints is not None and results.boxes is not None:
            boxes = results.boxes.xyxy.cpu().numpy()
            confs = results.boxes.conf.cpu().numpy()
            kpts_data = results.keypoints.data.cpu().numpy()

            for i in range(num_people):
                box = boxes[i].astype(int)
                conf = confs[i]
                color = BOX_COLORS[i % len(BOX_COLORS)]

                if show_boxes:
                    cv2.rectangle(canvas, (box[0], box[1]), (box[2], box[3]), color, 2)
                    cv2.putText(canvas, f"ID #{i+1} ({conf*100:.0f}%)", (box[0], max(20, box[1] - 8)),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)

                wrists = draw_person_skeleton(canvas, kpts_data[i], conf_thresh=0.2)
                all_wrists.extend(wrists)

                people_export_data.append({
                    "id": i + 1,
                    "confidence": float(conf),
                    "box": box.tolist(),
                    "keypoints": kpts_data[i].tolist()
                })

        num_hands = 0
        if enable_hands and multi_hand_landmarks:
            num_hands = draw_openpose_hands(canvas, multi_hand_landmarks, w, h, all_wrists)

        # Hitung FPS halus (Exponential Moving Average)
        curr_time = time.time()
        instant_fps = 1.0 / (curr_time - prev_time) if (curr_time - prev_time) > 0 else 30
        prev_time = curr_time
        fps_smooth = 0.8 * fps_smooth + 0.2 * instant_fps

        mode_names = {1: "TURBO (30+ FPS)", 2: "BALANCED", 3: "HD QUALITY"}
        # Tampilkan Panel Info Bersih
        cv2.rectangle(canvas, (10, 10), (390, 95), (20, 20, 20), -1)
        cv2.putText(canvas, f"PEOPLE: {num_people} | HANDS: {num_hands}", (20, 35),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.65, (0, 255, 255), 2)
        cv2.putText(canvas, f"FPS: {fps_smooth:.1f} | Profile: {mode_names[current_mode_key]}", (20, 60),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 255, 0), 2)
        cv2.putText(canvas, f"Mode: {'Black BG' if black_bg else 'Camera'} | [1] Turbo [2] Bal [3] HD",
                    (20, 82), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (200, 200, 200), 1)

        cv2.putText(canvas, "[1/2/3] Speed | [b] BG | [h] Jari | [t] Box | [q] Keluar",
                    (15, h - 15), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1)

        if is_recording and video_writer is not None:
            video_writer.write(canvas)
            cv2.circle(canvas, (w - 25, 25), 8, (0, 0, 255), -1)
            cv2.putText(canvas, "REC", (w - 65, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 2)

        cv2.imshow("Multi-Person Pose High-FPS (Tubes)", canvas)

        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            break
        elif key == ord('1'):
            current_mode_key = 1
            current_imgsz = img_sizes[1]
            print("🚀 Berpindah ke Mode TURBO (Maksimum FPS)")
        elif key == ord('2'):
            current_mode_key = 2
            current_imgsz = img_sizes[2]
            print("⚖️ Berpindah ke Mode BALANCED")
        elif key == ord('3'):
            current_mode_key = 3
            current_imgsz = img_sizes[3]
            print("🎯 Berpindah ke Mode HD QUALITY")
        elif key == ord('b'):
            black_bg = not black_bg
        elif key == ord('t'):
            show_boxes = not show_boxes
        elif key == ord('h'):
            enable_hands = not enable_hands
        elif key == ord('s'):
            shot_name = f"tubes_shot_{int(time.time())}.png"
            cv2.imwrite(shot_name, canvas)
            print(f"📸 Screenshot tersimpan: {shot_name}")
        elif key == ord('j'):
            report_data = {
                "timestamp": time.time(),
                "total_people_detected": num_people,
                "hands_detected": num_hands,
                "people": people_export_data
            }
            export_tubes_json(report_data)
        elif key == ord('r'):
            is_recording = not is_recording
            if is_recording:
                rec_name = f"tubes_multivid_{int(time.time())}.mp4"
                fourcc = cv2.VideoWriter_fourcc(*'mp4v')
                video_writer = cv2.VideoWriter(rec_name, fourcc, 25.0, (w, h))
                print(f"🔴 Merekam video ke: {rec_name}")
            else:
                if video_writer:
                    video_writer.release()
                    video_writer = None
                print("⏹️ Rekaman video selesai.")

    if video_writer:
        video_writer.release()
    mp_hands.close()
    if is_webcam:
        cam.stop()
    else:
        cam.release()
    cv2.destroyAllWindows()
    print("Selesai.")

if __name__ == "__main__":
    main()
