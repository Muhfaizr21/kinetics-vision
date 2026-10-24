import React from 'react';

export default function KinematicsTelemetry() {
  const metrics = [
    {
      title: 'Simetri Langkah Berjalan',
      score: '98.4%',
      status: 'Simetri Optimal',
      color: '#31ce01', // Recovery Green
      description: 'Keseimbangan gaya dorong antara kaki kiri dan kanan dalam fase kontak tanah.'
    },
    {
      title: 'Kelurusan Tulang Belakang',
      score: '4.2°',
      status: 'Rentang Netral',
      color: '#415eee', // Metric Blue
      description: 'Deviasi lateral vertebra torakal dan lumbal di bawah ambang kompensasi postural.'
    },
    {
      title: 'Stabilitas Artikulasi Lutut',
      score: '96.8%',
      status: 'Risiko Kompensasi Rendah',
      color: '#b9a6ff', // Sleep Lilac
      description: 'Stabilitas sudut valgus dan varus saat pembebanan sendi pada fase deselerasi.'
    },
    {
      title: 'Keseimbangan Panggul',
      score: '50:50',
      status: 'Bilateral Seimbang',
      color: '#ffab94', // Coral Signal
      description: 'Keseimbangan elevasi spina iliaka anterior superior selama fase ayunan kaki.'
    }
  ];

  return (
    <section id="kinematics" className="py-20 px-4 bg-[#f8fafc] border-y border-gray-100">
      <div className="max-w-6xl mx-auto">
        
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-[12px] font-semibold text-[#31ce01] uppercase tracking-wider block mb-2">
              Telemetri Biomekanika
            </span>
            <h2 className="text-3xl md:text-5xl font-semibold text-[#1f2025] tracking-tight-display">
              Konversi koordinat visual menjadi parameter kinematika terukur.
            </h2>
          </div>
          <p className="text-[15px] md:text-[17px] text-[#5e6166] max-w-md font-normal leading-relaxed">
            Data titik sendi OpenPose diproses menjadi parameter gerak terukur untuk evaluasi postur tubuh, analisis ergonomi, dan latihan fisik.
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {metrics.map((item, idx) => (
            <div 
              key={idx} 
              className="bg-white rounded-3xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-gray-100 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <span className="text-[13px] font-medium text-[#747679] truncate">{item.title}</span>
                </div>

                <div className="text-3xl font-semibold text-[#1f2025] font-mono tracking-tight mb-1">
                  {item.score}
                </div>

                <div className="inline-block text-[12px] font-medium px-2.5 py-0.5 rounded-md mb-4" style={{ backgroundColor: `${item.color}15`, color: item.color }}>
                  {item.status}
                </div>
              </div>

              <p className="text-[13px] text-[#747679] leading-normal pt-4 border-t border-gray-100">
                {item.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
