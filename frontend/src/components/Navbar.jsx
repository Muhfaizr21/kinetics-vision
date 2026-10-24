import React, { useState } from 'react';
import { Activity, Camera, Terminal, Menu, X, ArrowUpRight } from 'lucide-react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-5 left-0 right-0 z-50 flex justify-center px-4 sm:px-6 pointer-events-none">
      <nav 
        className="w-full max-w-6xl pointer-events-auto bg-white/90 backdrop-blur-2xl border border-black/[0.08] shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08)] rounded-full px-5 sm:px-7 py-3 flex items-center justify-between transition-all duration-300"
      >
        {/* Brand */}
        <a href="#" className="flex items-center gap-2.5 text-inherit no-underline shrink-0 group">
          <div className="w-8 h-8 rounded-full bg-[#1f2025] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <Activity className="w-4 h-4 text-[#31ce01]" />
          </div>
          <span className="font-semibold text-[16px] sm:text-[17px] tracking-[-0.02em] text-[#1f2025] whitespace-nowrap">
            Kinetica <span className="font-normal text-[#747679]">Vision</span>
          </span>
        </a>

        {/* Desktop Links with generous spacing & hover pills */}
        <div className="hidden lg:flex items-center gap-1 xl:gap-2 text-[13.5px] font-medium text-[#5a5c60]">
          <a 
            href="#simulator" 
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full hover:bg-black/[0.04] hover:text-[#1f2025] transition-all whitespace-nowrap"
          >
            <span className="w-2 h-2 rounded-full bg-[#31ce01] animate-pulse"></span>
            <span>Studio Langsung</span>
          </a>
          <a 
            href="#features" 
            className="px-3.5 py-1.5 rounded-full hover:bg-black/[0.04] hover:text-[#1f2025] transition-all whitespace-nowrap"
          >
            Arsitektur
          </a>
          <a 
            href="#kinematics" 
            className="px-3.5 py-1.5 rounded-full hover:bg-black/[0.04] hover:text-[#1f2025] transition-all whitespace-nowrap"
          >
            Kinematika
          </a>
          <a 
            href="#academic" 
            className="px-3.5 py-1.5 rounded-full hover:bg-black/[0.04] hover:text-[#1f2025] transition-all whitespace-nowrap"
          >
            Riset
          </a>
          <a 
            href="#cli" 
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full hover:bg-black/[0.04] hover:text-[#1f2025] transition-all whitespace-nowrap"
          >
            <Terminal className="w-3.5 h-3.5 text-[#747679]" />
            <span>CLI Python</span>
          </a>
        </div>

        {/* Right CTA */}
        <div className="hidden sm:flex items-center shrink-0">
          <a 
            href="#simulator" 
            className="px-4 sm:px-5 py-2 rounded-full bg-[#1f2025] hover:bg-[#2c2e35] text-white text-[13.5px] font-medium transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 flex items-center gap-2 whitespace-nowrap"
          >
            <Camera className="w-3.5 h-3.5 text-[#31ce01]" />
            <span>Uji Pose Kamera</span>
          </a>
        </div>

        {/* Mobile Toggle */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-[#222326] hover:bg-gray-100 rounded-full transition-colors"
          aria-label="Toggle Navigasi"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto absolute top-20 left-4 right-4 bg-white/95 backdrop-blur-2xl rounded-3xl p-6 shadow-2xl border border-gray-100 flex flex-col gap-3 lg:hidden animate-in fade-in slide-in-from-top-4 duration-200">
          <a 
            href="#simulator" 
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between text-[16px] font-medium text-[#1f2025] py-2.5 px-3 rounded-xl hover:bg-gray-50"
          >
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#31ce01]"></span>
              Studio Langsung
            </span>
            <ArrowUpRight className="w-4 h-4 text-gray-400" />
          </a>
          <a 
            href="#features" 
            onClick={() => setMobileMenuOpen(false)}
            className="text-[16px] font-medium text-[#1f2025] py-2.5 px-3 rounded-xl hover:bg-gray-50"
          >
            Arsitektur
          </a>
          <a 
            href="#kinematics" 
            onClick={() => setMobileMenuOpen(false)}
            className="text-[16px] font-medium text-[#1f2025] py-2.5 px-3 rounded-xl hover:bg-gray-50"
          >
            Kinematika
          </a>
          <a 
            href="#academic" 
            onClick={() => setMobileMenuOpen(false)}
            className="text-[16px] font-medium text-[#1f2025] py-2.5 px-3 rounded-xl hover:bg-gray-50"
          >
            Riset
          </a>
          <a 
            href="#cli" 
            onClick={() => setMobileMenuOpen(false)}
            className="text-[16px] font-medium text-[#1f2025] py-2.5 px-3 rounded-xl hover:bg-gray-50"
          >
            CLI Python
          </a>
          <a 
            href="#simulator"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-2 py-3 rounded-full bg-[#1f2025] text-white font-medium text-center flex items-center justify-center gap-2"
          >
            <Camera className="w-4 h-4 text-[#31ce01]" />
            Uji Pose Kamera
          </a>
        </div>
      )}
    </header>
  );
}
