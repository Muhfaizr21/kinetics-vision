import React from 'react';
import { ArrowRight, Activity, Cpu, CheckCircle2 } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative min-h-[92vh] pt-40 sm:pt-44 md:pt-48 pb-20 sm:pb-24 px-4 overflow-hidden flex items-center justify-center">
      {/* High-Clarity Ambient Wallpaper Background Layer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
        <img 
          src="/hero-wallpaper.jpg" 
          alt="Studio Biomekanika OpenPose" 
          className="w-full h-full object-cover object-[center_35%] scale-[1.01] opacity-85 transition-opacity duration-700"
        />
        
        {/* Lapisan Lembut untuk Memastikan Teks Terbaca Jelas */}
        <div className="absolute inset-0 bg-white/45 backdrop-blur-[0.5px]" />
        
        {/* Gradasi Lembut di Bawah Navbar */}
        <div className="absolute top-0 left-0 right-0 h-44 bg-gradient-to-b from-white/95 via-white/70 to-transparent" />

        {/* Transisi Halus ke Bagian Putih Bawah */}
        <div className="absolute bottom-0 left-0 right-0 h-52 bg-gradient-to-t from-white via-white/80 to-transparent" />

        {/* Garis Grid Biomekanika */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f202508_1px,transparent_1px),linear-gradient(to_bottom,#1f202508_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_45%,#000_60%,transparent_100%)] opacity-40" />
      </div>

      {/* Panel Telemetri Melayang Sisi Kiri */}
      <div className="hidden xl:block absolute left-12 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
        <div className="bg-white/85 backdrop-blur-md border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.06)] rounded-2xl p-4 flex flex-col gap-2 w-52">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider uppercase text-[#747679]">
            <Activity className="w-3.5 h-3.5 text-[#31ce01]" />
            <span>Arus Telemetri</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-[12px] text-[#5e6166]">Fleksi Lutut</span>
            <span className="font-mono text-[14px] font-bold text-[#1f2025]">138.4°</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-[12px] text-[#5e6166]">Irama Langkah</span>
            <span className="font-mono text-[14px] font-bold text-[#415eee]">178 SPM</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1 mt-1 overflow-hidden">
            <div className="bg-[#31ce01] h-full w-[88%] rounded-full animate-pulse" />
          </div>
        </div>
      </div>

      {/* Panel Telemetri Melayang Sisi Kanan */}
      <div className="hidden xl:block absolute right-12 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
        <div className="bg-white/85 backdrop-blur-md border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.06)] rounded-2xl p-4 flex flex-col gap-2 w-52 text-right">
          <div className="flex items-center justify-end gap-2 text-[11px] font-semibold tracking-wider uppercase text-[#747679]">
            <Cpu className="w-3.5 h-3.5 text-[#ffca00]" />
            <span>Mesin Inferensi ONNX</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-[12px] text-[#5e6166]">Waktu Komputasi</span>
            <span className="font-mono text-[14px] font-bold text-[#31ce01]">26.7 ms</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-[12px] text-[#5e6166]">Kecepatan Frame</span>
            <span className="font-mono text-[14px] font-bold text-[#1f2025]">37.5 FPS</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1 mt-1 overflow-hidden">
            <div className="bg-[#415eee] h-full w-[94%] rounded-full" />
          </div>
        </div>
      </div>

      {/* Konten Utama Hero */}
      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
        
        {/* Judul Utama: 600 weight, -0.035em tracking */}
        <h1 className="text-4xl sm:text-6xl md:text-[74px] lg:text-[80px] font-semibold text-[#1f2025] leading-[1.04] tracking-[-0.035em] max-w-4xl mb-7 drop-shadow-[0_2px_12px_rgba(255,255,255,0.9)]">
          Analisis pergerakan tubuh dan kinematika sendi hingga 75 titik anatomi.
        </h1>

        {/* Teks Penjelas (Bebas Buzzword AI) */}
        <p className="text-[18px] sm:text-[21px] md:text-[23px] text-[#3d4046] leading-[1.45] max-w-2xl mb-10 font-normal drop-shadow-[0_1px_6px_rgba(255,255,255,0.85)]">
          Estimasi pose manusia secara langsung untuk banyak orang sekaligus, pelacakan artikulasi 10 jari tangan, dan evaluasi kinematika sendi. Mengadopsi standar topologi OpenPose dengan YOLOv8n-Pose ONNX serta MediaPipe.
        </p>

        {/* Tombol Tindakan Nyata (CTA) */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
          <a 
            href="#simulator" 
            className="px-7 py-3.5 rounded-full bg-[#1f2025] text-white text-[15px] font-medium hover:bg-[#2c2d33] transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5 flex items-center gap-2.5"
          >
            <span>Uji Coba Studio Interaktif</span>
            <ArrowRight className="w-4 h-4 text-[#31ce01]" />
          </a>
          <a 
            href="#cli" 
            className="px-7 py-3.5 rounded-full bg-white/95 backdrop-blur-md text-[#1f2025] text-[15px] font-medium border border-black/[0.1] hover:bg-white hover:border-black/[0.2] transition-all shadow-xs"
          >
            Dokumentasi CLI & Python
          </a>
        </div>

        {/* Verifikasi Spesifikasi Teknis (Bukan Rating Palsu) */}
        <div className="flex items-center gap-2.5 py-2 px-5 rounded-full bg-white/85 backdrop-blur-md border border-black/[0.06] shadow-[0_2px_10px_rgba(0,0,0,0.03)] text-[13px] text-[#5e6166]">
          <CheckCircle2 className="w-4 h-4 text-[#31ce01]" />
          <span>Topologi Terverifikasi: 33/17 Sendi Tubuh + 21 Titik Tiap Tangan (+ Holistik CLI)</span>
        </div>

      </div>
    </section>
  );
}
