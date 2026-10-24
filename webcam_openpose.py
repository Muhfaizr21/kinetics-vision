import cv2
import time
import numpy as np
from PIL import Image
from controlnet_aux import OpenposeDetector

def main():
    print("=" * 50)
    print(" Memuat model CMU OpenPose Detector...")
    openpose = OpenposeDetector.from_pretrained("lllyasviel/ControlNet")
    print(" Model siap!")
    print(" Kontrol:")
    print("   [q] : Keluar")
    print("   [h] : Toggle deteksi tangan (Hands)")
    print("   [f] : Toggle deteksi wajah (Face)")
    print("=" * 50)

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("Error: Tidak dapat membuka webcam.")
        return

    # Turunkan resolusi kamera agar inferensi lebih cepat di CPU
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 480)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 360)

    include_hand = False
    include_face = False
    prev_time = time.time()

    while cap.isOpened():
        success, frame = cap.read()
        if not success:
            continue

        frame = cv2.flip(frame, 1)

        # Ubah ke PIL Image untuk OpenPose detector
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        pil_img = Image.fromarray(rgb_frame)

        # Deteksi pose
        pose_pil = openpose(pil_img, include_body=True, include_hand=include_hand, include_face=include_face)
        pose_np = np.array(pose_pil)
        pose_bgr = cv2.cvtColor(pose_np, cv2.COLOR_RGB2BGR)

        # Hitung FPS
        curr_time = time.time()
        fps = 1.0 / (curr_time - prev_time) if (curr_time - prev_time) > 0 else 0
        prev_time = curr_time

        # Tampilkan informasi status
        status_text = f"Hands: {'ON' if include_hand else 'OFF'} | Face: {'ON' if include_face else 'OFF'}"
        cv2.putText(pose_bgr, f"FPS: {fps:.1f}", (15, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
        cv2.putText(pose_bgr, status_text, (15, 60),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)

        # Tampilkan berdampingan (kiri: kamera asli, kanan: skeleton OpenPose)
        combined = np.hstack((frame, pose_bgr))
        cv2.imshow("Pure OpenPose Webcam (Left: WebCam, Right: OpenPose)", combined)

        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            break
        elif key == ord('h'):
            include_hand = not include_hand
            print(f"Deteksi tangan: {'Aktif' if include_hand else 'Mati'}")
        elif key == ord('f'):
            include_face = not include_face
            print(f"Deteksi wajah: {'Aktif' if include_face else 'Mati'}")

    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()
