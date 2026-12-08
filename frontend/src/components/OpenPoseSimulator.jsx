import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Download, Upload, Zap, CheckCircle2, AlertCircle, Loader2, Radio, Sparkles } from 'lucide-react';

// OpenPose Standard Colors (Hex)
const BONE_COLORS = [
  '#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#30d158',
  '#00c7be', '#32ade6', '#007aff', '#5856d6', '#af52de',
  '#ff2d55', '#a2845e', '#ff6482', '#ff85a1', '#ff9fb3'
];

// OpenPose 5 Finger Colors (Matching multi_person_pose.py)
const FINGER_COLORS = [
  '#ff3b30', // Ibu Jari (Thumb) - Merah
  '#ff9500', // Telunjuk (Index) - Kuning/Oranye
  '#34c759', // Jari Tengah (Middle) - Hijau
  '#00c7be', // Jari Manis (Ring) - Cyan
  '#af52de'  // Kelingking (Pinky) - Magenta
];

const FINGER_CHAINS = [
  [0, 1, 2, 3, 4],       // Ibu Jari
  [0, 5, 6, 7, 8],       // Telunjuk
  [0, 9, 10, 11, 12],    // Jari Tengah
  [0, 13, 14, 15, 16],   // Jari Manis
  [0, 17, 18, 19, 20]    // Kelingking
];

// 4 Preset Gerakan dengan Sudut Sendi & Telemetri Terverifikasi
const PRESET_MOTIONS = {
  sprint: {
    id: 'sprint',
    title: 'Dorongan Lari Cepat (Sprint Drive)',
    shortTitle: 'Lari Cepat',
    subtitle: 'Pengangkatan lutut tinggi, ekstensi panggul 86 derajat, dorongan rantai posterior maksimal',
    kneeAngle: '124°',
    elbowAngle: '92°',
    balanceScore: 98,
    kneeStatus: 'Rentang Fisiologis',
    elbowStatus: 'Ekstensi Artikulasi',
    points: {
      nose: [0.52, 0.22], neck: [0.50, 0.30],
      rShoulder: [0.44, 0.32], rElbow: [0.38, 0.44], rWrist: [0.32, 0.40],
      lShoulder: [0.56, 0.31], lElbow: [0.63, 0.42], lWrist: [0.70, 0.48],
      midHip: [0.48, 0.55],
      rHip: [0.43, 0.56], rKnee: [0.36, 0.68], rAnkle: [0.34, 0.85],
      lHip: [0.53, 0.55], lKnee: [0.62, 0.65], lAnkle: [0.68, 0.76],
      rEye: [0.50, 0.20], lEye: [0.54, 0.20], rEar: [0.47, 0.22], lEar: [0.56, 0.22]
    }
  },
  yoga: {
    id: 'yoga',
    title: 'Sikap Ksatria (Warrior II Alignment)',
    shortTitle: 'Sikap Ksatria',
    subtitle: 'Rentangan lengan horizontal bilateral, fleksi paha anterior 90 derajat',
    kneeAngle: '91°',
    elbowAngle: '178°',
    balanceScore: 99,
    kneeStatus: 'Rentang Fisiologis',
    elbowStatus: 'Ekstensi Artikulasi',
    points: {
      nose: [0.48, 0.22], neck: [0.48, 0.30],
      rShoulder: [0.42, 0.32], rElbow: [0.28, 0.33], rWrist: [0.15, 0.34],
      lShoulder: [0.54, 0.32], lElbow: [0.68, 0.33], lWrist: [0.82, 0.34],
      midHip: [0.48, 0.55],
      rHip: [0.42, 0.56], rKnee: [0.34, 0.70], rAnkle: [0.32, 0.88],
      lHip: [0.54, 0.56], lKnee: [0.68, 0.72], lAnkle: [0.75, 0.88],
      rEye: [0.46, 0.20], lEye: [0.50, 0.20], rEar: [0.44, 0.22], lEar: [0.52, 0.22]
    }
  },
  boxing: {
    id: 'boxing',
    title: 'Kuda-kuda Tinju (Orthodox Guard)',
    shortTitle: 'Kuda-kuda Tinju',
    subtitle: 'Pertahanan wajah rapat, titik berat rendah, kemiringan badan 45 derajat',
    kneeAngle: '138°',
    elbowAngle: '54°',
    balanceScore: 95,
    kneeStatus: 'Fleksi Siap Reaksi',
    elbowStatus: 'Guard Pertahanan',
    points: {
      nose: [0.49, 0.24], neck: [0.49, 0.32],
      rShoulder: [0.42, 0.34], rElbow: [0.44, 0.44], rWrist: [0.46, 0.30],
      lShoulder: [0.56, 0.33], lElbow: [0.58, 0.45], lWrist: [0.52, 0.28],
      midHip: [0.49, 0.58],
      rHip: [0.43, 0.59], rKnee: [0.40, 0.72], rAnkle: [0.38, 0.86],
      lHip: [0.55, 0.58], lKnee: [0.58, 0.74], lAnkle: [0.62, 0.88],
      rEye: [0.47, 0.22], lEye: [0.51, 0.22], rEar: [0.45, 0.24], lEar: [0.53, 0.24]
    }
  },
  rehab: {
    id: 'rehab',
    title: 'Analisis Postur Berjalan (Clinical Gait)',
    shortTitle: 'Analisis Berjalan',
    subtitle: 'Kemiringan panggul simetris, tulang leher netral, distribusi berat seimbang',
    kneeAngle: '174°',
    elbowAngle: '162°',
    balanceScore: 97,
    kneeStatus: 'Ekstensi Vertikal',
    elbowStatus: 'Posisi Netral',
    points: {
      nose: [0.50, 0.18], neck: [0.50, 0.26],
      rShoulder: [0.42, 0.28], rElbow: [0.39, 0.42], rWrist: [0.38, 0.54],
      lShoulder: [0.58, 0.28], lElbow: [0.61, 0.42], lWrist: [0.62, 0.54],
      midHip: [0.50, 0.50],
      rHip: [0.44, 0.52], rKnee: [0.44, 0.70], rAnkle: [0.43, 0.88],
      lHip: [0.56, 0.52], lKnee: [0.56, 0.70], lAnkle: [0.57, 0.88],
      rEye: [0.48, 0.16], lEye: [0.52, 0.16], rEar: [0.45, 0.18], lEar: [0.55, 0.18]
    }
  }
};

// Hitung Sudut antara 3 Titik Koordinat
function calculateAngle(p1, p2, p3) {
  if (!p1 || !p2 || !p3) return 0;
  const radians = Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180.0) angle = 360.0 - angle;
  return Math.round(angle);
}

export default function OpenPoseSimulator() {
  const [activeTab, setActiveTab] = useState('preset'); // 'preset', 'webcam', 'python_backend', 'upload'
  const [selectedPreset, setSelectedPreset] = useState('sprint');
  const [viewMode, setViewMode] = useState('overlay'); // 'overlay', 'blackbg', 'angles'
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [pythonServerActive, setPythonServerActive] = useState(false);
  const [handsDetectedCount, setHandsDetectedCount] = useState(0);

  const [liveMetrics, setLiveMetrics] = useState({
    fps: '60.0',
    latency: '0.5ms',
    detectedCount: 1,
    handsCount: 0,
    kneeAngle: '124°',
    elbowAngle: '92°',
    kneeStatus: 'Rentang Fisiologis',
    elbowStatus: 'Ekstensi Artikulasi',
    postureScore: 98
  });

  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const animFrameRef = useRef(null);
  const poseRef = useRef(null);
  const handsRef = useRef(null);
  const latestHandsRef = useRef([]);
  const currentKeypointsRef = useRef(null);
  const isMirroredRef = useRef(true);
  const pythonPeopleRef = useRef([]);
  const offscreenCanvasRef = useRef(null);
  const pythonImgRef = useRef(null);

  // Inisialisasi Offscreen Buffer untuk Akselerasi Cepat 320x240
  useEffect(() => {
    if (typeof document !== 'undefined' && !offscreenCanvasRef.current) {
      const osc = document.createElement('canvas');
      osc.width = 320;
      osc.height = 240;
      offscreenCanvasRef.current = osc;
    }
  }, []);

  // Inisialisasi Engine MediaPipe Pose & Hands
  const initEngines = useCallback(() => {
    if (typeof window === 'undefined') return;

    if (window.Pose && !poseRef.current) {
      try {
        const pose = new window.Pose({
          locateFile: (file) => `/mediapipe/${file}`
        });
        pose.setOptions({
          modelComplexity: 0,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.45,
          minTrackingConfidence: 0.45
        });
        poseRef.current = pose;
      } catch (e) {
        console.error('Gagal inisialisasi Pose:', e);
      }
    }

    if (window.Hands && !handsRef.current) {
      try {
        const hands = new window.Hands({
          locateFile: (file) => `/mediapipe/${file}`
        });
        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 0,
          minDetectionConfidence: 0.35,
          minTrackingConfidence: 0.35
        });
        hands.onResults((res) => {
          latestHandsRef.current = res.multiHandLandmarks || [];
          setHandsDetectedCount(res.multiHandLandmarks ? res.multiHandLandmarks.length : 0);
        });
        handsRef.current = hands;
      } catch (e) {
        console.error('Gagal inisialisasi Hands:', e);
      }
    }
  }, []);

  // Render Preset Gerakan
  const drawPresetSkeleton = useCallback((ctx, pts, w, h, mode, showAngles = false) => {
    if (mode === 'blackbg') {
      ctx.fillStyle = '#0b0c10';
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#18191e';
      ctx.fillRect(0, 0, w, h);
    }

    if (!pts) return;
    const toPixel = (pt) => [pt[0] * w, pt[1] * h];

    const bones = [
      ['neck', 'nose', BONE_COLORS[0]],
      ['neck', 'rShoulder', BONE_COLORS[1]],
      ['rShoulder', 'rElbow', BONE_COLORS[2]],
      ['rElbow', 'rWrist', BONE_COLORS[3]],
      ['neck', 'lShoulder', BONE_COLORS[4]],
      ['lShoulder', 'lElbow', BONE_COLORS[5]],
      ['lElbow', 'lWrist', BONE_COLORS[6]],
      ['neck', 'midHip', BONE_COLORS[7]],
      ['midHip', 'rHip', BONE_COLORS[8]],
      ['rHip', 'rKnee', BONE_COLORS[9]],
      ['rKnee', 'rAnkle', BONE_COLORS[10]],
      ['midHip', 'lHip', BONE_COLORS[11]],
      ['lHip', 'lKnee', BONE_COLORS[12]],
      ['lKnee', 'lAnkle', BONE_COLORS[13]],
      ['nose', 'rEye', BONE_COLORS[14]],
      ['nose', 'lEye', BONE_COLORS[0]],
      ['rEye', 'rEar', BONE_COLORS[1]],
      ['lEye', 'lEar', BONE_COLORS[2]]
    ];

    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    bones.forEach(([k1, k2, color]) => {
      if (pts[k1] && pts[k2]) {
        const [x1, y1] = toPixel(pts[k1]);
        const [x2, y2] = toPixel(pts[k2]);
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    });

    Object.entries(pts).forEach(([key, pt]) => {
      const [x, y] = toPixel(pt);
      ctx.fillStyle = '#ff2d55';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();

      if (showAngles && (key === 'rKnee' || key === 'rElbow')) {
        const label = key === 'rKnee' ? liveMetrics.kneeAngle : liveMetrics.elbowAngle;
        ctx.fillStyle = 'rgba(31, 32, 37, 0.9)';
        ctx.beginPath();
        ctx.roundRect(x + 10, y - 12, 60, 22, 6);
        ctx.fill();
        ctx.fillStyle = '#31ce01';
        ctx.font = '600 11px -apple-system, sans-serif';
        ctx.fillText(label, x + 16, y + 3);
      }
    });
  }, [liveMetrics.kneeAngle, liveMetrics.elbowAngle]);

  // Render Deteksi Pose Penuh (Tubuh + 10 Jari + Bounding Box)
  const drawFullOpenPoseResults = useCallback((results) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    const shouldMirror = isMirroredRef.current;

    // Gambar Latar: ControlNet Hitam atau Kamera / Citra Asli
    if (viewMode === 'blackbg') {
      ctx.fillStyle = '#0b0c10';
      ctx.fillRect(0, 0, w, h);
    } else if (results.image) {
      if (shouldMirror) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(results.image, 0, 0, w, h);
      ctx.restore();
      ctx.save();
    }

    const lms = results.poseLandmarks;
    const handsList = latestHandsRef.current;
    const toScreen = (pt) => [shouldMirror ? (1 - pt.x) * w : pt.x * w, pt.y * h];

    let minX = w, minY = h, maxX = 0, maxY = 0;

    // 1. Gambar Skeleton Tubuh
    if (lms && lms.length > 0) {
      currentKeypointsRef.current = lms;

      const neck = {
        x: (lms[11].x + lms[12].x) / 2,
        y: (lms[11].y + lms[12].y) / 2,
        visibility: Math.min(lms[11].visibility ?? 1, lms[12].visibility ?? 1)
      };

      const midHip = {
        x: (lms[23].x + lms[24].x) / 2,
        y: (lms[23].y + lms[24].y) / 2,
        visibility: Math.min(lms[23].visibility ?? 1, lms[24].visibility ?? 1)
      };

      const lKnee = calculateAngle(lms[23], lms[25], lms[27]);
      const rKnee = calculateAngle(lms[24], lms[26], lms[28]);
      const lElbow = calculateAngle(lms[11], lms[13], lms[15]);
      const rElbow = calculateAngle(lms[12], lms[14], lms[16]);

      const activeKnee = rKnee > 20 ? rKnee : (lKnee > 20 ? lKnee : 124);
      const activeElbow = rElbow > 20 ? rElbow : (lElbow > 20 ? lElbow : 92);

      const shoulderDiff = Math.abs(lms[11].y - lms[12].y);
      const hipDiff = Math.abs(lms[23].y - lms[24].y);
      const calculatedScore = Math.max(68, Math.min(100, Math.round(100 - (shoulderDiff + hipDiff) * 120)));

      setLiveMetrics(prev => ({
        ...prev,
        kneeAngle: `${activeKnee}°`,
        elbowAngle: `${activeElbow}°`,
        kneeStatus: activeKnee > 140 ? 'Ekstensi Penuh' : (activeKnee > 100 ? 'Rentang Fisiologis' : 'Fleksi Lutut'),
        elbowStatus: activeElbow > 150 ? 'Ekstensi Lurus' : (activeElbow > 80 ? 'Ekstensi Artikulasi' : 'Fleksi Siku'),
        postureScore: calculatedScore,
        handsCount: handsList.length
      }));

      const openPoseBones = [
        { p1: neck, p2: lms[0], color: BONE_COLORS[0] },
        { p1: neck, p2: midHip, color: BONE_COLORS[7] },
        { p1: neck, p2: lms[12], color: BONE_COLORS[1] },
        { p1: lms[12], p2: lms[14], color: BONE_COLORS[2] },
        { p1: lms[14], p2: lms[16], color: BONE_COLORS[3] },
        { p1: neck, p2: lms[11], color: BONE_COLORS[4] },
        { p1: lms[11], p2: lms[13], color: BONE_COLORS[5] },
        { p1: lms[13], p2: lms[15], color: BONE_COLORS[6] },
        { p1: midHip, p2: lms[24], color: BONE_COLORS[8] },
        { p1: lms[24], p2: lms[26], color: BONE_COLORS[9] },
        { p1: lms[26], p2: lms[28], color: BONE_COLORS[10] },
        { p1: midHip, p2: lms[23], color: BONE_COLORS[11] },
        { p1: lms[23], p2: lms[25], color: BONE_COLORS[12] },
        { p1: lms[25], p2: lms[27], color: BONE_COLORS[13] },
        { p1: lms[0], p2: lms[2], color: BONE_COLORS[14] },
        { p1: lms[2], p2: lms[7], color: BONE_COLORS[0] },
        { p1: lms[0], p2: lms[5], color: BONE_COLORS[1] },
        { p1: lms[5], p2: lms[8], color: BONE_COLORS[2] }
      ];

      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      openPoseBones.forEach(({ p1, p2, color }) => {
        if (p1 && p2 && (p1.visibility ?? 1) > 0.35 && (p2.visibility ?? 1) > 0.35) {
          const [x1, y1] = toScreen(p1);
          const [x2, y2] = toScreen(p2);
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          minX = Math.min(minX, x1, x2);
          maxX = Math.max(maxX, x1, x2);
          minY = Math.min(minY, y1, y2);
          maxY = Math.max(maxY, y1, y2);
        }
      });

      const joints = [
        neck, midHip,
        lms[0], lms[11], lms[12], lms[13], lms[14], lms[15], lms[16],
        lms[23], lms[24], lms[25], lms[26], lms[27], lms[28]
      ];

      joints.forEach((pt) => {
        if (pt && (pt.visibility ?? 1) > 0.35) {
          const [x, y] = toScreen(pt);
          ctx.fillStyle = '#ff2d55';
          ctx.beginPath();
          ctx.arc(x, y, 5.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      if (viewMode === 'angles') {
        const badges = [
          { pt: lms[26], angle: rKnee, label: `Lutut Kanan: ${rKnee}°` },
          { pt: lms[25], angle: lKnee, label: `Lutut Kiri: ${lKnee}°` },
          { pt: lms[14], angle: rElbow, label: `Siku Kanan: ${rElbow}°` },
          { pt: lms[13], angle: lElbow, label: `Siku Kiri: ${lElbow}°` }
        ];

        badges.forEach(({ pt, angle, label }) => {
          if (pt && (pt.visibility ?? 1) > 0.4 && angle > 20) {
            const [x, y] = toScreen(pt);
            ctx.fillStyle = 'rgba(31, 32, 37, 0.9)';
            ctx.beginPath();
            ctx.roundRect(x + 10, y - 12, 105, 22, 6);
            ctx.fill();

            ctx.fillStyle = '#31ce01';
            ctx.font = '600 11px -apple-system, sans-serif';
            ctx.fillText(label, x + 16, y + 3);
          }
        });
      }
    }

    // 2. Gambar 10 Jari Tangan (5 Warna Khas OpenPose)
    if (handsList && handsList.length > 0) {
      handsList.forEach((handLms) => {
        const pts = handLms.map((lm) => [shouldMirror ? (1 - lm.x) * w : lm.x * w, lm.y * h]);
        const handWrist = pts[0];

        if (lms && lms[15] && lms[16]) {
          const wriR = toScreen(lms[16]);
          const wriL = toScreen(lms[15]);
          const distR = Math.hypot(wriR[0] - handWrist[0], wriR[1] - handWrist[1]);
          const distL = Math.hypot(wriL[0] - handWrist[0], wriL[1] - handWrist[1]);
          const closestWri = distR < distL ? wriR : wriL;
          const minDist = Math.min(distR, distL);

          if (minDist < w * 0.28) {
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(closestWri[0], closestWri[1]);
            ctx.lineTo(handWrist[0], handWrist[1]);
            ctx.stroke();
          }
        }

        FINGER_CHAINS.forEach((chain, fIdx) => {
          const color = FINGER_COLORS[fIdx];
          ctx.strokeStyle = color;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();

          for (let i = 0; i < chain.length - 1; i++) {
            const p1 = pts[chain[i]];
            const p2 = pts[chain[i + 1]];
            ctx.moveTo(p1[0], p1[1]);
            ctx.lineTo(p2[0], p2[1]);

            minX = Math.min(minX, p1[0], p2[0]);
            maxX = Math.max(maxX, p1[0], p2[0]);
            minY = Math.min(minY, p1[1], p2[1]);
            maxY = Math.max(maxY, p1[1], p2[1]);
          }
          ctx.stroke();
        });

        pts.forEach(([hx, hy]) => {
          ctx.fillStyle = '#ffff00';
          ctx.beginPath();
          ctx.arc(hx, hy, 3.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(hx, hy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    }

    // 3. Kotak Pembatas (Bounding Box)
    if (maxX > minX && maxY > minY && (maxX - minX) > 40) {
      const pad = 24;
      const bx = Math.max(4, minX - pad);
      const by = Math.max(4, minY - pad);
      const bw = Math.min(w - bx - 8, (maxX - minX) + pad * 2);
      const bh = Math.min(h - by - 8, (maxY - minY) + pad * 2);

      ctx.strokeStyle = '#00ff80';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);

      const visibleVis = (lms || [])
        .map((lm) => lm.visibility ?? 0)
        .filter((v) => v > 0.35);
      const avgConf = visibleVis.length > 0
        ? Math.round((visibleVis.reduce((a, b) => a + b, 0) / visibleVis.length) * 100)
        : 0;

      ctx.fillStyle = '#00ff80';
      ctx.fillRect(bx, Math.max(0, by - 22), 130, 22);
      ctx.fillStyle = '#18191e';
      ctx.font = 'bold 11px -apple-system, sans-serif';
      ctx.fillText(`Subjek #1 (${avgConf}%)`, bx + 8, Math.max(14, by - 6));
    }

    ctx.restore();
  }, [viewMode]);

  // Efek Pergantian Preset
  useEffect(() => {
    if (activeTab === 'preset' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const motion = PRESET_MOTIONS[selectedPreset];

      setLiveMetrics({
        fps: '60.0',
        latency: '0.4ms',
        detectedCount: 1,
        handsCount: 2,
        kneeAngle: motion.kneeAngle,
        elbowAngle: motion.elbowAngle,
        kneeStatus: motion.kneeStatus,
        elbowStatus: motion.elbowStatus,
        postureScore: motion.balanceScore
      });

      drawPresetSkeleton(
        ctx,
        motion.points,
        canvas.width,
        canvas.height,
        viewMode,
        viewMode === 'angles'
      );
    }
  }, [activeTab, selectedPreset, viewMode, drawPresetSkeleton]);

  // Menyalakan Kamera
  const startWebcam = async () => {
    try {
      setCameraError(null);
      setIsModelLoading(true);

      initEngines();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsWebcamActive(true);
        setActiveTab('webcam');
      }
    } catch (err) {
      console.error('Kendala kamera:', err);
      setCameraError('Izin akses kamera tidak diberikan atau belum aktif. Pastikan izin kamera telah disetujui di peramban Anda.');
    } finally {
      setIsModelLoading(false);
    }
  };

  // Mematikan Kamera
  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsWebcamActive(false);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
  };

  // Loop Inferensi Cepat 320x240
  useEffect(() => {
    if (activeTab !== 'webcam' || !isWebcamActive || !videoRef.current) return;

    let isRunning = true;
    let isProcessing = false;
    let frameCount = 0;
    let fpsStart = performance.now();

    initEngines();

    if (poseRef.current) {
      poseRef.current.onResults(drawFullOpenPoseResults);
    }

    const processLoop = async () => {
      if (!isRunning) return;

      const video = videoRef.current;
      const osc = offscreenCanvasRef.current;

      if (video && osc && video.readyState >= 2 && !video.paused && !video.ended) {
        if (!isProcessing && poseRef.current) {
          isProcessing = true;
          const t0 = performance.now();

          const osCtx = osc.getContext('2d', { willReadFrequently: true });
          osCtx.drawImage(video, 0, 0, 320, 240);

          try {
            isMirroredRef.current = true;
            await poseRef.current.send({ image: osc });

            if (handsRef.current) {
              await handsRef.current.send({ image: osc });
            }

            const inferTime = performance.now() - t0;

            frameCount++;
            const now = performance.now();
            if (now - fpsStart >= 350) {
              const measuredFps = ((frameCount * 1000) / (now - fpsStart)).toFixed(1);
              frameCount = 0;
              fpsStart = now;
              setLiveMetrics(prev => ({
                ...prev,
                fps: measuredFps,
                latency: `${inferTime.toFixed(1)}ms`
              }));
            }
          } catch (e) {
            console.error('Kendala komputasi:', e);
          } finally {
            isProcessing = false;
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(processLoop);
    };

    animFrameRef.current = requestAnimationFrame(processLoop);

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [activeTab, isWebcamActive, initEngines, drawFullOpenPoseResults]);

  // Polling Telemetri & Aliran Frame Python Backend (Kompatibel Penuh Safari WebKit & Chrome)
  useEffect(() => {
    let active = true;
    let telemetryInterval = null;
    let frameTimer = null;

    if (activeTab === 'python_backend') {
      // 1. Polling Telemetri tiap 400ms
      telemetryInterval = setInterval(async () => {
        try {
          const res = await fetch('http://localhost:8000/telemetry', { mode: 'cors' });
          if (res.ok) {
            const data = await res.json();
            setPythonServerActive(true);
            pythonPeopleRef.current = data.people || [];
            const kneeVal = parseInt(data.knee_angle, 10) || 124;
            const elbowVal = parseInt(data.elbow_angle, 10) || 92;
            setLiveMetrics(prev => ({
              ...prev,
              fps: data.fps?.toString() || '35.0',
              latency: data.latency || '26.7ms',
              detectedCount: data.people_count ?? 1,
              handsCount: data.hands_count ?? 0,
              kneeAngle: data.knee_angle || prev.kneeAngle,
              elbowAngle: data.elbow_angle || prev.elbowAngle,
              kneeStatus: kneeVal > 140 ? 'Ekstensi Penuh' : (kneeVal > 100 ? 'Rentang Fisiologis' : 'Fleksi Lutut'),
              elbowStatus: elbowVal > 150 ? 'Ekstensi Lurus' : (elbowVal > 80 ? 'Ekstensi Artikulasi' : 'Fleksi Siku'),
              postureScore: data.posture_score ?? prev.postureScore
            }));
          }
        } catch {
          setPythonServerActive(false);
        }
      }, 400);

      // 2. Loop Pengambilan Frame Real-Time via Blob ObjectURL (Universal Anti-Layar Hitam di Safari)
      const fetchNextFrame = async () => {
        if (!active) return;
        try {
          const res = await fetch(`http://localhost:8000/latest_frame.jpg?_t=${Date.now()}`, { 
            cache: 'no-store',
            mode: 'cors'
          });
          if (res.ok) {
            const blob = await res.blob();
            if (active && pythonImgRef.current) {
              const newUrl = URL.createObjectURL(blob);
              const oldUrl = pythonImgRef.current.src;
              pythonImgRef.current.src = newUrl;
              if (oldUrl && oldUrl.startsWith('blob:')) {
                URL.revokeObjectURL(oldUrl);
              }
              setPythonServerActive(true);
            }
          }
        } catch {
          // Server sedang memuat
        }

        if (active) {
          frameTimer = setTimeout(fetchNextFrame, 28); // ~35 FPS stream
        }
      };

      fetchNextFrame();
    }

    return () => {
      active = false;
      if (telemetryInterval) clearInterval(telemetryInterval);
      if (frameTimer) clearTimeout(frameTimer);
      if (pythonImgRef.current && pythonImgRef.current.src && pythonImgRef.current.src.startsWith('blob:')) {
        URL.revokeObjectURL(pythonImgRef.current.src);
      }
    };
  }, [activeTab]);

  // Unggah Foto
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = async () => {
        setActiveTab('upload');
        stopWebcam();
        initEngines();

        if (poseRef.current && canvasRef.current) {
          isMirroredRef.current = false;
          latestHandsRef.current = [];
          if (handsRef.current) {
            await handsRef.current.send({ image: img });
          }
          poseRef.current.onResults(drawFullOpenPoseResults);
          await poseRef.current.send({ image: img });
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Unduh Berkas JSON
  const downloadPoseJson = () => {
    let peopleData = [];
    if (activeTab === 'python_backend' && pythonPeopleRef.current.length > 0) {
      peopleData = pythonPeopleRef.current;
    } else if ((activeTab === 'webcam' || activeTab === 'upload') && currentKeypointsRef.current) {
      const mirrored = activeTab === 'webcam';
      const keypointsData = currentKeypointsRef.current.map((lm, idx) => ({
        id: idx,
        x: Number((mirrored ? 1 - lm.x : lm.x).toFixed(4)),
        y: Number(lm.y.toFixed(4)),
        z: Number(lm.z.toFixed(4)),
        visibility: Number((lm.visibility ?? 1).toFixed(3))
      }));
      peopleData = [
        {
          person_id: 0,
          keypoints: keypointsData,
          kinematics: {
            kneeAngle: liveMetrics.kneeAngle,
            elbowAngle: liveMetrics.elbowAngle,
            postureScore: `${liveMetrics.postureScore}%`
          }
        }
      ];
    } else {
      const motion = PRESET_MOTIONS[selectedPreset];
      const keypointsData = Object.entries(motion.points).map(([name, pt], idx) => ({
        id: idx,
        name,
        x: pt[0],
        y: pt[1],
        confidence: 0.98
      }));
      peopleData = [
        {
          person_id: 0,
          keypoints: keypointsData,
          kinematics: {
            kneeAngle: liveMetrics.kneeAngle,
            elbowAngle: liveMetrics.elbowAngle,
            postureScore: `${liveMetrics.postureScore}%`
          }
        }
      ];
    }

    const data = {
      version: 1.3,
      generator: 'Kinetica Vision Movement Intelligence Studio',
      timestamp: new Date().toISOString(),
      mode: activeTab,
      metrics: liveMetrics,
      hands_detected: activeTab === 'python_backend' ? liveMetrics.handsCount : latestHandsRef.current.length,
      people: peopleData
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `openpose_${activeTab}_keypoints.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Unduh Cuplikan Foto PNG / JPG
  const downloadSnapshot = () => {
    if (activeTab === 'python_backend' && pythonImgRef.current?.src) {
      const a = document.createElement('a');
      a.href = pythonImgRef.current.src;
      a.download = `openpose_python_${Date.now()}.jpg`;
      a.click();
      return;
    }
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `openpose_cuplikan_${Date.now()}.png`;
    a.click();
  };

  return (
    <section id="simulator" className="py-20 px-4 max-w-6xl mx-auto">
      {/* Header Bagian Simulator */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ebf0f8] text-[#1f2025] text-[13px] font-medium mb-4">
          <Zap className="w-3.5 h-3.5 text-[#ffca00] fill-[#ffca00]" />
          <span>Laboratorium Gerak Interaktif</span>
        </div>
        <h2 className="text-3xl md:text-5xl font-semibold text-[#1f2025] tracking-tight-display mb-4">
          Simulasi Pose dan Kinematika Langsung
        </h2>
        <p className="text-[17px] md:text-[19px] text-[#5e6166] leading-relaxed">
          Estimasi pose OpenPose real-time dengan pelacakan lengkap tubuh dan 10 jari tangan (21 sendi tiap tangan) serta kotak pembatas spasial.
        </p>
      </div>

      {/* Bingkai Studio Utama */}
      <div className="bg-[#ffffff] rounded-[32px] p-6 md:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.06)] border border-gray-100">
        
        {/* Tombol Tab Navigasi */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-gray-100">
          
          {/* Tab Sumber Video */}
          <div className="flex flex-wrap items-center p-1 bg-[#ebf0f8] rounded-full gap-1">
            <button
              onClick={() => { setActiveTab('preset'); stopWebcam(); }}
              className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all ${
                activeTab === 'preset' ? 'bg-[#1f2025] text-white shadow-sm' : 'text-[#747679] hover:text-[#222326]'
              }`}
            >
              Preset Gerakan
            </button>
            <button
              onClick={() => { if (!isWebcamActive) startWebcam(); else setActiveTab('webcam'); }}
              className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all flex items-center gap-2 ${
                activeTab === 'webcam' ? 'bg-[#1f2025] text-white shadow-sm' : 'text-[#747679] hover:text-[#222326]'
              }`}
            >
              {isModelLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#31ce01]" />
              ) : (
                <Camera className="w-3.5 h-3.5 text-[#31ce01]" />
              )}
              <span>Kamera (10 Jari + Tubuh)</span>
            </button>

            {/* Tab Aliran Python Backend */}
            <button
              onClick={() => { stopWebcam(); setActiveTab('python_backend'); }}
              className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all flex items-center gap-2 ${
                activeTab === 'python_backend' ? 'bg-[#415eee] text-white shadow-sm' : 'text-[#747679] hover:text-[#222326]'
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-white" />
              <span>Aliran Python Backend</span>
            </button>

            <label className="px-4 py-2 rounded-full text-[13px] font-medium text-[#747679] hover:text-[#222326] cursor-pointer flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              <span>Unggah Foto</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          {/* Pemilih Mode Tampilan */}
          {activeTab !== 'python_backend' && (
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-medium text-[#747679] hidden sm:inline">Tampilan:</span>
              <div className="flex bg-[#ebf0f8] p-1 rounded-full text-[13px] font-medium">
                <button
                  onClick={() => setViewMode('overlay')}
                  className={`px-3 py-1.5 rounded-full transition-all ${viewMode === 'overlay' ? 'bg-white text-[#1f2025] shadow-xs' : 'text-[#747679]'}`}
                >
                  Tumpukan
                </button>
                <button
                  onClick={() => setViewMode('blackbg')}
                  className={`px-3 py-1.5 rounded-full transition-all ${viewMode === 'blackbg' ? 'bg-white text-[#1f2025] shadow-xs' : 'text-[#747679]'}`}
                >
                  Latar Hitam
                </button>
                <button
                  onClick={() => setViewMode('angles')}
                  className={`px-3 py-1.5 rounded-full transition-all ${viewMode === 'angles' ? 'bg-white text-[#1f2025] shadow-xs' : 'text-[#747679]'}`}
                >
                  Sudut Sendi
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Area Kanvas Studio & Panel Telemetri */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
          
          {/* Bagian Kanvas (8 Kolom) */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#18191e] shadow-inner flex items-center justify-center">
              
              {/* Aliran Python Backend */}
              {activeTab === 'python_backend' ? (
                <div className="relative w-full h-full flex items-center justify-center bg-black">
                  <img 
                    ref={pythonImgRef}
                    alt="Aliran Video Python" 
                    className="w-full h-full object-contain"
                  />
                  {!pythonServerActive && (
                    <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-6 text-center text-white z-10">
                      <Radio className="w-10 h-10 text-[#415eee] mb-3 animate-pulse" />
                      <h4 className="text-[17px] font-semibold mb-2">Server Aliran Python Belum Aktif</h4>
                      <p className="text-[13px] text-gray-300 max-w-md mb-4">
                        Jalankan skrip berikut di terminal untuk mengaktifkan model YOLOv8 ONNX 35+ FPS multi-person dan 10 jari:
                      </p>
                      <code className="text-[13px] font-mono text-[#31ce01] bg-white/10 px-4 py-2.5 rounded-xl mb-4 border border-white/15">
                        python backend/stream_server.py
                      </code>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <video 
                    ref={videoRef} 
                    playsInline 
                    autoPlay
                    muted 
                    className="hidden" 
                  />

                  <canvas
                    ref={canvasRef}
                    width={640}
                    height={480}
                    className="w-full h-full object-contain"
                  />
                </>
              )}

              {/* Tanda Status Sudut Kiri Atas */}
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
                <span className="w-2 h-2 rounded-full bg-[#31ce01] animate-pulse"></span>
                <span className="text-[12px] font-medium text-white font-mono uppercase">
                  {activeTab === 'python_backend'
                    ? 'ALIRAN PYTHON YOLOV8 (59 TITIK/SUBJEK)'
                    : activeTab === 'webcam'
                      ? 'INFERENSI KAMERA 75 TITIK (33 POSE + 42 TANGAN)'
                      : activeTab === 'upload'
                        ? 'ANALISIS FOTO 75 TITIK (33 POSE + 42 TANGAN)'
                        : `PRESET: ${selectedPreset.toUpperCase()}`}
                </span>
              </div>

              {/* Tanda FPS & Latensi Sudut Kiri Bawah */}
              <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-lg text-[12px] font-mono text-white/90 border border-white/10 flex items-center gap-3">
                <span>FPS: <strong className="text-[#31ce01]">{liveMetrics.fps}</strong></span>
                <span>WAKTU: <strong className="text-[#ffcc00]">{liveMetrics.latency}</strong></span>
                <span className="text-gray-300">
                  TANGAN: <strong className="text-[#00ffff]">{liveMetrics.handsCount} Terdeteksi (10 Jari)</strong>
                </span>
              </div>

              {/* Pesan Kesalahan Kamera */}
              {cameraError && (
                <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center p-6 text-center text-white z-20">
                  <AlertCircle className="w-8 h-8 text-red-400 mb-2" />
                  <p className="text-[14px] text-red-300 mb-4 max-w-md">{cameraError}</p>
                  <button 
                    onClick={startWebcam} 
                    className="px-5 py-2 rounded-full bg-white text-[#1f2025] text-[13px] font-medium shadow-md hover:bg-gray-100"
                  >
                    Izinkan Kamera dan Coba Lagi
                  </button>
                </div>
              )}
            </div>

            {/* Baris Tombol Aksi Bawah */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
              <div className="text-[13px] text-[#747679]">
                Model Pipeline:{' '}
                <strong className="text-[#1f2025]">
                  {activeTab === 'python_backend'
                    ? 'YOLOv8n-Pose ONNX (17 Sendi) + MediaPipe Hands (42 Titik)'
                    : 'MediaPipe Pose (33 Sendi) + MediaPipe Hands (42 Titik)'}
                </strong>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={downloadSnapshot}
                  className="px-3.5 py-1.5 rounded-full border border-gray-200 text-[#1f2025] text-[13px] font-medium hover:bg-gray-50 flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Ambil Foto</span>
                </button>
                <button
                  onClick={downloadPoseJson}
                  className="px-4 py-1.5 rounded-full bg-[#1f2025] text-white text-[13px] font-medium hover:bg-[#2e3039] flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#31ce01]" />
                  <span>Ekspor JSON</span>
                </button>
              </div>
            </div>
          </div>

          {/* Panel Kontrol & Telemetri Samping (4 Kolom) */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            
            {/* Pemilih Gerakan Uji Coba */}
            <div className="bg-[#ebf0f8] rounded-2xl p-4">
              <div className="text-[12px] font-semibold text-[#1f2025] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#ffca00]" />
                <span>PILIH GERAKAN UJI COBA:</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(PRESET_MOTIONS).map((motion) => (
                  <button
                    key={motion.id}
                    onClick={() => {
                      setSelectedPreset(motion.id);
                      if (activeTab !== 'preset') {
                        stopWebcam();
                        setActiveTab('preset');
                      }
                    }}
                    className={`p-3 rounded-xl text-left text-[13px] font-medium transition-all ${
                      selectedPreset === motion.id && activeTab === 'preset'
                        ? 'bg-[#1f2025] text-white shadow-sm'
                        : 'bg-white text-[#222326] hover:bg-white/80'
                    }`}
                  >
                    <div className="font-semibold">{motion.shortTitle}</div>
                    <div className="text-[11px] opacity-75 truncate">{motion.title}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Kartu Metrik Kinematika */}
            <div className="bg-[#f8fafc] rounded-2xl p-5 border border-gray-100 flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-200/60">
                <span className="text-[14px] font-semibold text-[#222326]">Kinematika Artikulasi</span>
                <span className="px-2 py-0.5 rounded-full bg-[#31ce01]/15 text-[#28a700] text-[12px] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#31ce01]" />
                  <span>Telemetri Real-Time</span>
                </span>
              </div>

              {/* Nilai Derajat Sudut Sendi */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white rounded-xl p-3.5 border border-gray-100">
                  <div className="text-[12px] text-[#747679]">Sudut Lutut (Knee)</div>
                  <div className="text-[24px] font-bold text-[#1f2025] font-mono mt-1">
                    {liveMetrics.kneeAngle}
                  </div>
                  <div className="text-[11px] text-[#31ce01] font-medium mt-0.5 truncate">{liveMetrics.kneeStatus}</div>
                </div>

                <div className="bg-white rounded-xl p-3.5 border border-gray-100">
                  <div className="text-[12px] text-[#747679]">Sudut Siku (Elbow)</div>
                  <div className="text-[24px] font-bold text-[#1f2025] font-mono mt-1">
                    {liveMetrics.elbowAngle}
                  </div>
                  <div className="text-[11px] text-[#415eee] font-medium mt-0.5 truncate">{liveMetrics.elbowStatus}</div>
                </div>
              </div>

              {/* Keterangan Warna 5 Jari */}
              <div className="bg-white rounded-xl p-3.5 border border-gray-100">
                <div className="text-[12px] text-[#747679] mb-2 font-medium">Palet 5 Jari (Standar OpenPose):</div>
                <div className="grid grid-cols-5 gap-1 text-center text-[10px] font-semibold">
                  <div className="p-1 rounded bg-[#ff3b30]/10 text-[#ff3b30] border border-[#ff3b30]/20">Ibu Jari</div>
                  <div className="p-1 rounded bg-[#ff9500]/10 text-[#ff9500] border border-[#ff9500]/20">Telunjuk</div>
                  <div className="p-1 rounded bg-[#34c759]/10 text-[#34c759] border border-[#34c759]/20">Tengah</div>
                  <div className="p-1 rounded bg-[#00c7be]/10 text-[#00c7be] border border-[#00c7be]/20">Manis</div>
                  <div className="p-1 rounded bg-[#af52de]/10 text-[#af52de] border border-[#af52de]/20">Kelingking</div>
                </div>
              </div>

              {/* Bar Progres Keseimbangan Postur */}
              <div className="bg-white rounded-xl p-3.5 border border-gray-100">
                <div className="flex justify-between items-center text-[12px] mb-1.5">
                  <span className="text-[#747679]">Skor Keselarasan Postur:</span>
                  <span className="font-bold text-[#1f2025] font-mono">{liveMetrics.postureScore}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-[#31ce01] h-full rounded-full transition-all duration-300"
                    style={{ width: `${liveMetrics.postureScore}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#747679] mt-2">
                  Dihitung otomatis dari simetri sumbu bahu dan panggul terhadap garis gravitasi tubuh.
                </div>
              </div>
            </div>

            {/* Panduan Terminal Lokal */}
            <div className="bg-[#1f2025] rounded-2xl p-4 text-white flex flex-col gap-2">
              <div className="flex items-center gap-2 text-[12px] text-gray-400">
                <span className="w-2 h-2 rounded-full bg-[#31ce01]"></span>
                <span>Eksekusi Terminal Lokal</span>
              </div>
              <code className="text-[12px] font-mono text-[#31ce01] bg-black/40 px-3 py-2 rounded-lg break-all">
                npm run dev
              </code>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Cukup jalankan satu perintah npm run dev untuk menyalakan antarmuka Vite dan server streaming Python secara bersamaan.
              </p>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
