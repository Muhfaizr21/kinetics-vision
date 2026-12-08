import React, { useState } from 'react';
import { Terminal, Copy, Check } from 'lucide-react';

export default function ArchitectureSpec() {
  const [copiedIndex, setCopiedIndex] = useState(null);

  const snippets = [
    {
      title: '1. Jalankan Fullstack Sekaligus (Frontend + Python)',
      command: 'npm run dev',
      description: 'Menjalankan server antarmuka web Vite dan server streaming Python YOLOv8 secara bersamaan dalam satu perintah terminal.'
    },
    {
      title: '2. Deteksi Banyak Orang Langsung (Jendela OpenCV)',
      command: 'python backend/multi_person_pose.py --source 0',
      description: 'Menjalankan inferensi multi-person via model ONNX dan threading kamera untuk mendeteksi kerumunan dan 10 jari tangan.'
    },
    {
      title: '3. Mode Holistik Satu Subjek (Wajah + Tubuh + 10 Jari)',
      command: 'python backend/webcam_realtime.py',
      description: 'Mode presisi tinggi untuk membaca kontur wajah, artikulasi jari, dan pergerakan tubuh dengan filter peredam getaran.'
    }
  ];

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <section id="cli" className="py-20 px-4 max-w-5xl mx-auto">
      <div className="bg-[#1f2025] rounded-[32px] p-8 md:p-12 text-white shadow-xl relative overflow-hidden">
        
        {/* Latar Belakang Gradasi Sudut */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#415eee]/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-white/10 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-[#31ce01] text-[13px] font-mono font-medium mb-2">
              <Terminal className="w-4 h-4" />
              <span>PERINTAH TERMINAL LOKAL</span>
            </div>
            <h3 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
              Menjalankan Skrip Python di Komputer Lokal
            </h3>
          </div>
          <span className="text-[13px] text-gray-400 font-mono">
            Python 3.11, ONNX Runtime, macOS x86_64
          </span>
        </div>

        {/* Daftar Perintah */}
        <div className="flex flex-col gap-4 mt-8 relative z-10">
          {snippets.map((snip, idx) => (
            <div key={idx} className="bg-black/40 rounded-2xl p-4 md:p-5 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="text-[14px] font-semibold text-white mb-1.5">{snip.title}</div>
                <code className="text-[13px] font-mono text-[#31ce01] block bg-black/60 px-3 py-2 rounded-lg border border-white/5 break-all">
                  {snip.command}
                </code>
                <p className="text-[12px] text-gray-400 mt-2 font-normal leading-relaxed">
                  {snip.description}
                </p>
              </div>

              <button
                onClick={() => handleCopy(snip.command, idx)}
                className="self-start md:self-center px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[13px] font-medium flex items-center gap-2 transition-colors border border-white/10 shrink-0"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="w-4 h-4 text-[#31ce01]" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-gray-300" />
                    <span>Salin Perintah</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Catatan Kaki */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[12px] text-gray-400 gap-3 relative z-10">
          <span>Semua paket terpasang di folder lingkungan virtual <code className="text-white">.venv</code></span>
          <span>Hasil ekspor tersimpan dalam format <code className="text-[#ffca00]">.json</code> dan rekaman video <code className="text-[#31ce01]">.mp4</code></span>
        </div>

      </div>
    </section>
  );
}
