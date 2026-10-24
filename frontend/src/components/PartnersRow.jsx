import React from 'react';

export default function PartnersRow() {
  const references = [
    { name: 'Carnegie Mellon University', sub: 'Laboratorium Perceptual Computing' },
    { name: 'Stanford Vision Lab', sub: 'Riset Ilmu Pergerakan Tubuh' },
    { name: 'Berkeley AI Research', sub: 'Institut BAIR' },
    { name: 'MIT Media Lab', sub: 'Grup Biomekatronika' },
    { name: 'Google Research MediaPipe', sub: 'Topologi Sendi Wasm' }
  ];

  return (
    <section id="academic" className="py-16 px-4 bg-[#ffffff] border-y border-gray-100">
      <div className="max-w-5xl mx-auto text-center">
        <h3 className="text-[20px] md:text-[22px] font-semibold text-[#1f2025] tracking-[-0.02em] mb-8">
          Dasar Riset Biomekanika dan Arsitektur Komputasi
        </h3>

        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {references.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center cursor-default">
              <span className="text-[16px] font-semibold text-[#1f2025] tracking-tight">
                {item.name}
              </span>
              <span className="text-[12px] font-normal text-[#747679]">
                {item.sub}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
