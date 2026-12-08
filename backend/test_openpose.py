import os
from PIL import Image
from controlnet_aux import OpenposeDetector

def main():
    print("=== OpenPose Detector Test ===")
    
    # 1. Memuat model OpenPose
    print("1. Memuat model OpenPose (akan download bobot ringan otomatis di run pertama)...")
    openpose = OpenposeDetector.from_pretrained("lllyasviel/ControlNet")
    
    # 2. Ambil gambar sample dari folder examples/media/
    input_path = "examples/media/COCO_val2014_000000000192.jpg"
    if not os.path.exists(input_path):
        print(f"Error: Gambar {input_path} tidak ditemukan!")
        return

    print(f"2. Membaca gambar sample: {input_path}")
    image = Image.open(input_path)

    # 3. Proses estimasi pose (tubuh, tangan, wajah)
    print("3. Mendeteksi pose tubuh, tangan, dan wajah...")
    pose_image = openpose(image, include_body=True, include_hand=True, include_face=True)

    # 4. Simpan gambar skeleton hasil deteksi
    os.makedirs("outputs", exist_ok=True)
    output_path = os.path.join("outputs", "output_pose.png")
    pose_image.save(output_path)
    print(f"\n4. Selesai! Hasil gambar skeleton berhasil disimpan ke: {os.path.abspath(output_path)}")

if __name__ == "__main__":
    main()
