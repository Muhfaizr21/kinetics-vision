import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function FeatureCards() {
  const cards = [
    {
      category: 'Efisiensi Skala',
      accentColor: '#415eee', // Metric Blue
      title: 'Part Affinity Fields',
      description: 'Pendekatan bottom-up yang memetakan vektor asosiasi 2D antar-sendi. Waktu komputasi tetap stabil meskipun jumlah orang di dalam bingkai kamera bertambah.',
      metric: 'Kompleksitas O(1)',
      submetric: 'Stabil untuk satu hingga banyak orang'
    },
    {
      category: 'Artikulasi Rinci',
      accentColor: '#31ce01', // Recovery Green
      title: '135 Titik Anatomi',
      description: 'Mencakup 18 titik rangka utama tubuh, 42 sendi pada 10 jari tangan, dan kontur wajah untuk membaca postur serta artikulasi tangan mikro secara lengkap.',
      metric: 'Topologi Tubuh & Jari',
      submetric: 'Koordinat spasial ternormalisasi'
    },
    {
      category: 'Komputasi Lokal',
      accentColor: '#b9a6ff', // Sleep Lilac
      title: 'Inferensi 26 ms pada CPU',
      description: 'Ditenagai runtime ONNX dan pembacaan kamera multi-thread. Menghasilkan kecepatan 30+ FPS di prosesor laptop tanpa memerlukan kartu grafis tambahan.',
      metric: '30+ FPS Berkelanjutan',
      submetric: 'Ringan pada CPU Mac dan laptop standar'
    }
  ];

  return (
    <section id="features" className="py-24 px-4 max-w-6xl mx-auto">
      {/* Section Header */}
      <div className="max-w-3xl mb-16">
        <span className="text-[13px] font-semibold text-[#415eee] uppercase tracking-wider block mb-2">
          Arsitektur Komputasi
        </span>
        <h2 className="text-3xl md:text-5xl font-semibold text-[#1f2025] tracking-tight-display mb-4">
          Tiga pilar teknis di balik kinerja OpenPose.
        </h2>
        <p className="text-[18px] md:text-[20px] text-[#5e6166] leading-relaxed">
          Menggabungkan ketelitian graf Part Affinity Fields dengan efisiensi akselerasi model machine learning lokal.
        </p>
      </div>

      {/* Cloud Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, idx) => (
          <div
            key={idx}
            className="cloud-card flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
          >
            <div>
              {/* Category Pill */}
              <div className="flex items-center justify-between mb-8">
                <span 
                  className="text-[12px] font-semibold tracking-wide uppercase px-3 py-1 rounded-full bg-white/80"
                  style={{ color: card.accentColor }}
                >
                  {card.category}
                </span>
                <ArrowUpRight className="w-4 h-4 text-gray-400" />
              </div>

              {/* Title */}
              <h3 className="text-[26px] md:text-[30px] font-semibold text-[#1f2025] leading-tight tracking-[-0.03em] mb-4">
                {card.title}
              </h3>

              {/* Body copy */}
              <p className="text-[15px] md:text-[16px] text-[#5e6166] leading-[1.45] mb-8 font-normal">
                {card.description}
              </p>
            </div>

            {/* Bottom Inset Metric Visualization */}
            <div className="bg-white/90 rounded-2xl p-4 border border-white/60 shadow-xs">
              <div className="text-[18px] font-semibold text-[#1f2025] font-mono tracking-tight">
                {card.metric}
              </div>
              <div className="text-[12px] text-[#747679] mt-0.5">
                {card.submetric}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
