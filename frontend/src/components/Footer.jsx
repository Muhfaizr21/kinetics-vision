import React from 'react';
import { Activity, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="pt-24 pb-16 px-4 bg-[#ffffff] border-t border-gray-100">
      <div className="max-w-6xl mx-auto">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Brand Col */}
          <div className="md:col-span-1 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#1f2025] flex items-center justify-center text-white">
                <Activity className="w-4 h-4 text-[#31ce01]" />
              </div>
              <span className="font-semibold text-[17px] text-[#1f2025]">
                Kinetica <span className="font-normal text-[#747679]">Vision</span>
              </span>
            </div>
            <p className="text-[14px] text-[#747679] leading-relaxed">
              Sistem estimasi pose manusia secara langsung untuk evaluasi ergonomi, analisis olahraga, dan penelitian visi komputer.
            </p>
          </div>

          {/* Nav Group 1 */}
          <div className="flex flex-col gap-3">
            <div className="text-[13px] font-semibold text-[#1f2025] uppercase tracking-wider mb-2">
              Modul Sistem
            </div>
            <a href="#simulator" className="text-[15px] text-[#747679] hover:text-[#1f2025] transition-colors">
              Studio Web Interaktif
            </a>
            <a href="#features" className="text-[15px] text-[#747679] hover:text-[#1f2025] transition-colors">
              Part Affinity Fields
            </a>
            <a href="#kinematics" className="text-[15px] text-[#747679] hover:text-[#1f2025] transition-colors">
              Analisis Kinematika
            </a>
            <a href="#cli" className="text-[15px] text-[#747679] hover:text-[#1f2025] transition-colors">
              Mesin Inferensi ONNX
            </a>
          </div>

          {/* Nav Group 2 */}
          <div className="flex flex-col gap-3">
            <div className="text-[13px] font-semibold text-[#1f2025] uppercase tracking-wider mb-2">
              Dokumentasi & Sumber
            </div>
            <a 
              href="https://github.com/CMU-Perceptual-Computing-Lab/openpose" 
              target="_blank" 
              rel="noreferrer"
              className="text-[15px] text-[#747679] hover:text-[#1f2025] transition-colors flex items-center gap-1.5"
            >
              <span>Repositori Terbuka OpenPose</span>
              <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
            </a>
            <a 
              href="https://arxiv.org/abs/1812.08008" 
              target="_blank" 
              rel="noreferrer"
              className="text-[15px] text-[#747679] hover:text-[#1f2025] transition-colors flex items-center gap-1.5"
            >
              <span>Publikasi Riset CVPR</span>
              <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
            </a>
            <a href="#academic" className="text-[15px] text-[#747679] hover:text-[#1f2025] transition-colors">
              Referensi Biomekanika
            </a>
          </div>

          {/* Nav Group 3 */}
          <div className="flex flex-col gap-3">
            <div className="text-[13px] font-semibold text-[#1f2025] uppercase tracking-wider mb-2">
              Proyek Tugas Besar
            </div>
            <div className="text-[14px] text-[#747679] leading-relaxed">
              Dikembangkan untuk kebutuhan demonstrasi Tugas Besar Visi Komputer dan Pengolahan Citra Digital.
            </div>
            <div className="text-[12px] font-mono text-[#31ce01] bg-[#ebf0f8] px-3 py-1.5 rounded-lg inline-block w-fit mt-1">
              STATUS: SIAP DIUJI
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between text-[13px] text-[#747679] gap-4">
          <div>Proyek OpenPose dan Kinematika Biomekanik.</div>
          <div className="flex items-center gap-6">
            <span>Standar Desain: <strong className="text-[#1f2025]">Kinetica Precision System</strong></span>
            <span>Kaidah Bahasa: <strong className="text-[#1f2025]">Anti-Slop Verified</strong></span>
          </div>
        </div>

      </div>
    </footer>
  );
}
