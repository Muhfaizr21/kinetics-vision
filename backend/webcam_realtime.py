import cv2
import time
import json
import numpy as np
import mediapipe as mp

# Skema warna OpenPose asli (format BGR OpenCV)
OPENPOSE_BODY_COLORS = [
    (0, 0, 255),     # 0: Leher -> Hidung (Merah)
    (0, 85, 255),    # 1: Leher -> Bahu Kanan (Oranye)
    (0, 170, 255),   # 2: Bahu Kanan -> Siku Kanan
    (0, 255, 255),   # 3: Siku Kanan -> Pergelangan Kanan (Kuning)
    (85, 255, 0),    # 4: Leher -> Bahu Kiri
    (0, 255, 85),    # 5: Bahu Kiri -> Siku Kiri
    (0, 255, 0),     # 6: Siku Kiri -> Pergelangan Kiri (Hijau)
    (255, 255, 0),   # 7: Leher -> Tengah Pinggul (Cyan)
    (255, 170, 0),   # 8: Tengah Pinggul -> Pinggul Kanan
    (255, 85, 0),    # 9: Pinggul Kanan -> Lutut Kanan
    (255, 0, 0),     # 10: Lutut Kanan -> Pergelangan Kaki Kanan (Biru)
    (255, 0, 85),    # 11: Tengah Pinggul -> Pinggul Kiri
    (255, 0, 170),   # 12: Pinggul Kiri -> Lutut Kiri
    (255, 0, 255),   # 13: Lutut Kiri -> Pergelangan Kaki Kiri (Ungu)
    (0, 0, 200),     # 14: Hidung -> Mata Kanan
    (0, 200, 255),   # 15: Hidung -> Mata Kiri
    (0, 0, 150),     # 16: Mata Kanan -> Telinga Kanan
    (0, 150, 255),   # 17: Mata Kiri -> Telinga Kiri
]

# Warna 5 Jari Tangan khas OpenPose
HAND_FINGER_COLORS = [
    (0, 0, 255),     # Ibu jari (Thumb) - Merah
    (0, 170, 255),   # Telunjuk (Index) - Kuning/Oranye
    (0, 255, 0),     # Jari Tengah (Middle) - Hijau
    (255, 255, 0),   # Jari Manis (Ring) - Cyan
    (255, 0, 255),   # Kelingking (Pinky) - Magenta
]

def draw_openpose_body(canvas, pose_landmarks, w, h, min_vis=0.2, glow=False):
    """Menggambar skeleton tubuh dengan sensitivitas tinggi untuk mendeteksi orang dari jarak jauh."""
    if not pose_landmarks:
        return None, None

    lm = pose_landmarks.landmark

    def get_pt(idx):
        if idx < len(lm) and lm[idx].visibility >= min_vis:
            return (int(lm[idx].x * w), int(lm[idx].y * h))
        return None

    nose = get_pt(0)
    l_eye, r_eye = get_pt(2), get_pt(5)
    l_ear, r_ear = get_pt(7), get_pt(8)
    l_sh, r_sh = get_pt(11), get_pt(12)
    l_elb, r_elb = get_pt(13), get_pt(14)
    l_wri, r_wri = get_pt(15), get_pt(16)
    l_hip, r_hip = get_pt(23), get_pt(24)
    l_knee, r_knee = get_pt(25), get_pt(26)
    l_ank, r_ank = get_pt(27), get_pt(28)

    neck = None
    if l_sh and r_sh:
        neck = ((l_sh[0] + r_sh[0]) // 2, (l_sh[1] + r_sh[1]) // 2)

    mid_hip = None
    if l_hip and r_hip:
        mid_hip = ((l_hip[0] + r_hip[0]) // 2, (l_hip[1] + r_hip[1]) // 2)

    bones = [
        (neck, nose, OPENPOSE_BODY_COLORS[0]),
        (neck, r_sh, OPENPOSE_BODY_COLORS[1]),
        (r_sh, r_elb, OPENPOSE_BODY_COLORS[2]),
        (r_elb, r_wri, OPENPOSE_BODY_COLORS[3]),
        (neck, l_sh, OPENPOSE_BODY_COLORS[4]),
        (l_sh, l_elb, OPENPOSE_BODY_COLORS[5]),
        (l_elb, l_wri, OPENPOSE_BODY_COLORS[6]),
        (neck, mid_hip, OPENPOSE_BODY_COLORS[7]),
        (mid_hip, r_hip, OPENPOSE_BODY_COLORS[8]),
        (r_hip, r_knee, OPENPOSE_BODY_COLORS[9]),
        (r_knee, r_ank, OPENPOSE_BODY_COLORS[10]),
        (mid_hip, l_hip, OPENPOSE_BODY_COLORS[11]),
        (l_hip, l_knee, OPENPOSE_BODY_COLORS[12]),
        (l_knee, l_ank, OPENPOSE_BODY_COLORS[13]),
        (nose, r_eye, OPENPOSE_BODY_COLORS[14]),
        (nose, l_eye, OPENPOSE_BODY_COLORS[15]),
        (r_eye, r_ear, OPENPOSE_BODY_COLORS[16]),
        (l_eye, l_ear, OPENPOSE_BODY_COLORS[17]),
    ]

    for pt1, pt2, color in bones:
        if pt1 and pt2:
            if glow:
                cv2.line(canvas, pt1, pt2, color, 8, cv2.LINE_AA)
            cv2.line(canvas, pt1, pt2, color, 4, cv2.LINE_AA)

    joints = [nose, neck, mid_hip, r_sh, r_elb, r_wri, l_sh, l_elb, l_wri,
              r_hip, r_knee, r_ank, l_hip, l_knee, l_ank]
    for pt in joints:
        if pt:
            cv2.circle(canvas, pt, 6, (0, 0, 255), -1, cv2.LINE_AA)
            cv2.circle(canvas, pt, 3, (255, 255, 255), -1, cv2.LINE_AA)

    return l_wri, r_wri

def draw_openpose_hand(canvas, hand_landmarks, w, h, wrist_pt=None, glow=False):
    """Menggambar 21 sendi jari tangan lengkap ala OpenPose."""
    if not hand_landmarks:
        return

    pts = [(int(lm.x * w), int(lm.y * h)) for lm in hand_landmarks.landmark]

    if wrist_pt:
        cv2.line(canvas, wrist_pt, pts[0], (0, 255, 255), 3, cv2.LINE_AA)

    fingers = [
        [0, 1, 2, 3, 4],       # Thumb
        [0, 5, 6, 7, 8],       # Index
        [0, 9, 10, 11, 12],    # Middle
        [0, 13, 14, 15, 16],   # Ring
        [0, 17, 18, 19, 20],   # Pinky
    ]

    palm = [5, 9, 13, 17, 0]
    for i in range(len(palm) - 1):
        cv2.line(canvas, pts[palm[i]], pts[palm[i+1]], (120, 120, 120), 2, cv2.LINE_AA)

    for f_idx, finger in enumerate(fingers):
        color = HAND_FINGER_COLORS[f_idx]
        for i in range(len(finger) - 1):
            p1 = pts[finger[i]]
            p2 = pts[finger[i+1]]
            if glow:
                cv2.line(canvas, p1, p2, color, 6, cv2.LINE_AA)
            cv2.line(canvas, p1, p2, color, 3, cv2.LINE_AA)

    for pt in pts:
        cv2.circle(canvas, pt, 4, (0, 255, 255), -1, cv2.LINE_AA)
        cv2.circle(canvas, pt, 2, (0, 0, 0), -1, cv2.LINE_AA)

def draw_colored_facemesh(canvas, face_landmarks, w, h, mp_face_mesh):
    """Menggambar kontur wajah berpenampilan detail."""
    if not face_landmarks:
        return

    pts = [(int(lm.x * w), int(lm.y * h)) for lm in face_landmarks.landmark]

    def draw_conns(connections, color, thickness=1):
        for idx1, idx2 in connections:
            if idx1 < len(pts) and idx2 < len(pts):
                cv2.line(canvas, pts[idx1], pts[idx2], color, thickness, cv2.LINE_AA)

    draw_conns(mp_face_mesh.FACEMESH_FACE_OVAL, (200, 200, 200), 1)
    draw_conns(mp_face_mesh.FACEMESH_LEFT_EYEBROW, (0, 215, 255), 1)
    draw_conns(mp_face_mesh.FACEMESH_RIGHT_EYEBROW, (0, 215, 255), 1)
    draw_conns(mp_face_mesh.FACEMESH_LEFT_EYE, (255, 200, 0), 1)
    draw_conns(mp_face_mesh.FACEMESH_RIGHT_EYE, (255, 200, 0), 1)
    draw_conns(mp_face_mesh.FACEMESH_LIPS, (50, 50, 255), 1)

def export_openpose_json(results, w, h, filename="pose_data.json"):
    pose_pts_2d = []
    if results.pose_landmarks:
        for lm in results.pose_landmarks.landmark:
            pose_pts_2d.extend([round(lm.x * w, 2), round(lm.y * h, 2), round(lm.visibility, 2)])

    left_hand_pts = []
    if results.left_hand_landmarks:
        for lm in results.left_hand_landmarks.landmark:
            left_hand_pts.extend([round(lm.x * w, 2), round(lm.y * h, 2), 1.0])

    right_hand_pts = []
    if results.right_hand_landmarks:
        for lm in results.right_hand_landmarks.landmark:
            right_hand_pts.extend([round(lm.x * w, 2), round(lm.y * h, 2), 1.0])

    data = {
        "version": 1.3,
        "people": [{
            "person_id": [-1],
            "pose_keypoints_2d": pose_pts_2d,
            "hand_left_keypoints_2d": left_hand_pts,
            "hand_right_keypoints_2d": right_hand_pts
        }]
    }

    with open(filename, "w") as f:
        json.dump(data, f, indent=2)
    print(f"📁 JSON Keypoints OpenPose tersimpan ke: {filename}")

def main():
    print("=" * 65)
    print(" 🌟 OPENPOSE PRO (Sensitivitas Tinggi / Jarak Jauh Optimal)")
    print("=" * 65)
    print(" Kontrol Keyboard:")
    print("   [b] : Ganti mode tampilan (Overlay Kamera / Background Hitam / Split)")
    print("   [g] : Toggle Neon Glow effect")
    print("   [h] : Toggle deteksi 10 jari tangan (Hands)")
    print("   [f] : Toggle kontur wajah (Face)")
    print("   [+] : Tingkatkan sensitivitas jarak jauh")
    print("   [-] : Kurangi sensitivitas (hindari false positive)")
    print("   [r] : Mulai / Berhenti Rekam Video (.mp4)")
    print("   [j] : Simpan Keypoints Pose ke JSON Standar OpenPose")
    print("   [s] : Simpan Screenshot Gambar")
    print("   [q] : Keluar")
    print("=" * 65)

    mp_holistic = mp.solutions.holistic
    mp_face_mesh = mp.solutions.face_mesh

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("❌ Error: Kamera webcam tidak dapat dibuka.")
        return

    # GUNAKAN RESOLUSI TINGGI HD 1280x720 agar orang dari jarak jauh tetap jelas pikselnya
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    view_mode = 0
    enable_hands = True
    enable_face = True
    enable_glow = False

    # Nilai visibility threshold rendah agar orang jauh tetap terdeteksi
    current_min_vis = 0.2
    confidence_thresh = 0.3

    is_recording = False
    video_writer = None
    prev_time = time.time()

    with mp_holistic.Holistic(
        min_detection_confidence=confidence_thresh,
        min_tracking_confidence=confidence_thresh,
        model_complexity=1,
        smooth_landmarks=True,
        refine_face_landmarks=True
    ) as holistic:
        while cap.isOpened():
            success, frame = cap.read()
            if not success:
                continue

            frame = cv2.flip(frame, 1)
            h, w, _ = frame.shape

            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            rgb_frame.flags.writeable = False

            results = holistic.process(rgb_frame)

            skeleton_canvas = np.zeros_like(frame)

            # 1. Gambar Tubuh dengan sensitivitas jarak jauh
            l_wri, r_wri = draw_openpose_body(skeleton_canvas, results.pose_landmarks, w, h,
                                              min_vis=current_min_vis, glow=enable_glow)

            # 2. Gambar Jari Tangan Kiri & Kanan
            if enable_hands:
                if results.left_hand_landmarks:
                    draw_openpose_hand(skeleton_canvas, results.left_hand_landmarks, w, h, wrist_pt=l_wri, glow=enable_glow)
                if results.right_hand_landmarks:
                    draw_openpose_hand(skeleton_canvas, results.right_hand_landmarks, w, h, wrist_pt=r_wri, glow=enable_glow)

            # 3. Gambar Kontur Wajah
            if enable_face and results.face_landmarks:
                draw_colored_facemesh(skeleton_canvas, results.face_landmarks, w, h, mp_face_mesh)

            # Mode Tampilan
            if view_mode == 0:
                mask = cv2.cvtColor(skeleton_canvas, cv2.COLOR_BGR2GRAY)
                _, mask = cv2.threshold(mask, 10, 255, cv2.THRESH_BINARY)
                inv_mask = cv2.bitwise_not(mask)
                bg = cv2.bitwise_and(frame, frame, mask=inv_mask)
                fg = cv2.bitwise_and(skeleton_canvas, skeleton_canvas, mask=mask)
                output_display = cv2.add(bg, fg)
                mode_label = "Overlay HD"
            elif view_mode == 1:
                output_display = skeleton_canvas
                mode_label = "Background Hitam"
            else:
                # Resize untuk split screen HD
                small_frame = cv2.resize(frame, (w // 2, h // 2))
                small_skel = cv2.resize(skeleton_canvas, (w // 2, h // 2))
                output_display = np.hstack((small_frame, small_skel))
                mode_label = "Split Screen"

            curr_time = time.time()
            fps = 1.0 / (curr_time - prev_time) if (curr_time - prev_time) > 0 else 0
            prev_time = curr_time

            # Rekaman
            if is_recording and video_writer is not None:
                rec_frame = cv2.resize(output_display, (1280, 720))
                video_writer.write(rec_frame)
                cv2.circle(output_display, (output_display.shape[1] - 30, 30), 8, (0, 0, 255), -1, cv2.LINE_AA)
                cv2.putText(output_display, "REC", (output_display.shape[1] - 75, 36),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)

            # HUD
            hud_color = (0, 255, 0)
            cv2.putText(output_display, f"FPS: {fps:.1f} | {mode_label} (720p HD) | Sensitivitas: {1.0 - current_min_vis:.2f}",
                        (15, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.6, hud_color, 2)
            cv2.putText(output_display, "[+] Tambah Jarak Jangkau | [-] Kurangi Jangkau | [b] Mode | [q] Keluar",
                        (15, output_display.shape[0] - 15), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)

            cv2.imshow("OpenPose Realtime Webcam", output_display)

            key = cv2.waitKey(1) & 0xFF
            if key == ord('q'):
                break
            elif key == ord('b'):
                view_mode = (view_mode + 1) % 3
            elif key == ord('g'):
                enable_glow = not enable_glow
            elif key == ord('h'):
                enable_hands = not enable_hands
            elif key == ord('f'):
                enable_face = not enable_face
            elif key == ord('+') or key == ord('='):
                current_min_vis = max(0.05, current_min_vis - 0.05)
                print(f"🔍 Sensitivitas jarak jauh dinaikkan (min_vis={current_min_vis:.2f})")
            elif key == ord('-') or key == ord('_'):
                current_min_vis = min(0.6, current_min_vis + 0.05)
                print(f"🔍 Sensitivitas jarak jauh diturunkan (min_vis={current_min_vis:.2f})")
            elif key == ord('j'):
                json_name = f"pose_{int(time.time())}.json"
                export_openpose_json(results, w, h, json_name)
            elif key == ord('s'):
                filename = f"openpose_shot_{int(time.time())}.png"
                cv2.imwrite(filename, output_display)
                print(f"📸 Screenshot disimpan: {filename}")
            elif key == ord('r'):
                is_recording = not is_recording
                if is_recording:
                    rec_name = f"openpose_video_{int(time.time())}.mp4"
                    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
                    video_writer = cv2.VideoWriter(rec_name, fourcc, 20.0, (1280, 720))
                    print(f"🔴 Mulai merekam video: {rec_name}")
                else:
                    if video_writer:
                        video_writer.release()
                        video_writer = None
                    print("⏹️ Rekaman video selesai dan tersimpan.")

    if video_writer:
        video_writer.release()
    cap.release()
    cv2.destroyAllWindows()
    print("Webcam ditutup.")

if __name__ == "__main__":
    main()
