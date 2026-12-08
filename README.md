<div align="center">

# Kinetica Vision
### Real-Time Movement Intelligence, Multi-Person Pose Estimation & Kinematics Studio

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![ONNX Runtime](https://img.shields.io/badge/ONNX_Runtime-CPU_Accelerated-005CED?style=for-the-badge&logo=onnx&logoColor=white)](https://onnxruntime.ai)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

<p align="center">
  A high-performance fullstack computer vision platform translating uncalibrated video feeds into clinical-grade biomechanical telemetry. Combines in-browser WebAssembly pose tracking with a multi-threaded Python ONNX inference backend, delivering multi-person tracking and micro-scale 10-finger hand kinematics at 35+ FPS on standard CPU hardware.
</p>

</div>

---

## Key Architectural Highlights

- **Multi-Topology Anatomical Tracking:** 33 body landmarks + 42 hand joints (75 keypoints in Browser Wasm) and 17 COCO body joints + up to 4×21 hand joints in Python ONNX Runtime (`backend/stream_server.py`), plus holistic face+body+hands mode in `backend/webcam_realtime.py`.
- **Single-Stage YOLOv8n-Pose ONNX:** Adopts OpenPose skeleton topology and color coding over lightweight YOLOv8n-Pose ONNX Runtime, achieving **26.7ms latency (~37.5 FPS)** on standard CPU hardware (3.51× faster than PyTorch).
- **Client-Side WebAssembly Studio:** MediaPipe Pose and Hands running in-browser with a custom 320x240 offscreen canvas buffer, slashing matrix computation 4x to achieve sustainable 35 to 50+ FPS.
- **Trigonometric Kinematics Engine:** Computes real-time angular vectors (arctan2) across 3-point joint chains (e.g., knee flexion, elbow articulation, lateral spinal tilt) with automated postural symmetry indexing.
- **Single-Command Fullstack Runner:** Concurrently launches both the React frontend and the Python streaming server via `npm run dev` with automated process cleanup (`-k` flag).
- **Universal Safari/WebKit Streaming:** Dual-mode video delivery using strict multipart framing (Content-Length) and low-latency Blob ObjectURL polling to eliminate canvas dropouts and black screens.

---

## System Architecture

```
                                      +-------------------------------+
                                      |     Video / Camera Source     |
                                      +---------------+---------------+
                                                      |
                             +------------------------+------------------------+
                             |                                                 |
                             v                                                 v
             [ Browser Client (WebAssembly) ]                  [ Python Local Server (Port 8000) ]
                             |                                                 |
             +---------------+---------------+                 +---------------+---------------+
             | 320x240 Offscreen Frame Down- |                 | Threaded OpenCV Capture       |
             | scaling Buffer (4x Speedup)   |                 | (AVFoundation / DirectShow)   |
             +---------------+---------------+                 +---------------+---------------+
                             |                                                 |
             +---------------+---------------+                 +---------------+---------------+
             | MediaPipe Wasm (Pose + Hands) |                 | YOLOv8n ONNX Runtime (CPU)    |
             | 10-Finger 42 Keypoint Tracking|                 | + MediaPipe Hands Parallel    |
             +---------------+---------------+                 +---------------+---------------+
                             |                                                 |
                             v                                                 v
             +---------------+---------------+                 +---------------+---------------+
             | Real-Time Canvas Overlay &    |                 | High-Rate Stream & Telemetry  |
             | Dynamic Trigonometry Feed     |                 | (/video_feed, /latest_frame)  |
             +-------------------------------+                 +-------------------------------+
```

---

## Quick Start

### 1. Prerequisites
- **Node.js** v18+ and **npm** v9+
- **Python** 3.10+ (tested on Python 3.11)
- Built-in or external USB webcam

### 2. Installation

Clone the repository and set up both the Python virtual environment and Node packages:

```bash
# Clone repository
git clone https://github.com/Muhfaizr21/kinetics-vision.git
cd kinetics-vision

# Set up Python virtual environment
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 3. Launch Fullstack Application

Run the unified fullstack development server with a single command from either the root folder or `frontend/`:

```bash
npm run dev
```

This concurrently boots:
- **Web Studio (Vite + React):** http://localhost:5174
- **Inference Streaming Engine (Python Flask):** http://localhost:8000

Pressing `Ctrl + C` in the terminal cleanly terminates both processes simultaneously.

---

## Interactive Studio Features

The web studio offers four flexible evaluation modes:

1. **Preset Motions:**
   - *Sprint Drive:* High knee flexion (124°), posterior drive alignment.
   - *Warrior II:* Bilateral arm extension (178°), 90° anterior femur angle.
   - *Orthodox Stance:* Low center-of-mass guard, 54° compact elbow defense.
   - *Clinical Gait:* Neutral cervical posture (174°), 97% bilateral symmetry.
2. **In-Browser Webcam:** Runs offline via local MediaPipe WebAssembly models stored in `frontend/public/mediapipe/`.
3. **Python Backend Stream:** Streams high-speed YOLOv8 ONNX multi-person detection directly from `http://localhost:8000/video_feed`.
4. **Image Upload:** Analyze single static photographic captures with full keypoint and joint angle overlays.

---

## Exported JSON Kinematic Schema

Clicking **"Ekspor JSON"** generates structured biomechanical telemetry matching the OpenPose coordinate standard:

```json
{
  "version": 1.3,
  "generator": "Kinetica Vision Movement Intelligence Studio",
  "timestamp": "2026-10-24T10:00:00.000Z",
  "mode": "webcam",
  "metrics": {
    "fps": "48.2",
    "latency": "18.4ms",
    "kneeAngle": "124°",
    "elbowAngle": "92°",
    "postureScore": 98
  },
  "hands_detected": 2,
  "people": [
    {
      "person_id": 0,
      "keypoints": [
        { "id": 0, "name": "nose", "x": 0.52, "y": 0.22, "confidence": 0.98 },
        { "id": 1, "name": "neck", "x": 0.50, "y": 0.30, "confidence": 0.98 }
      ],
      "kinematics": {
        "kneeAngle": "124°",
        "elbowAngle": "92°",
        "postureScore": "98%"
      }
    }
  ]
}
```

---

## Standalone Python Tools

You can also run individual Python scripts independently without the web interface:

- **Multi-Person Camera Stream:**
  ```bash
  python backend/multi_person_pose.py --source 0
  ```
- **High-Precision Holistic Tracking (Face + Hands + Body):**
  ```bash
  python backend/webcam_realtime.py
  ```
- **Headless Video File Processing:**
  ```bash
  python backend/multi_person_pose.py --source path/to/video.mp4
  ```

---

## License & Acknowledgments

This project is licensed under the [MIT License](LICENSE).

- Built with inspiration from **OpenPose** (CMU Perceptual Computing Lab).
- Models powered by **Ultralytics YOLOv8** and **Google MediaPipe**.
- Designed with high-performance telemetry tokens and clean human biomechanics interfaces.
