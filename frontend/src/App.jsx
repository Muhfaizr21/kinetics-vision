import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PartnersRow from './components/PartnersRow';
import OpenPoseSimulator from './components/OpenPoseSimulator';
import FeatureCards from './components/FeatureCards';
import KinematicsTelemetry from './components/KinematicsTelemetry';
import ArchitectureSpec from './components/ArchitectureSpec';
import Footer from './components/Footer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#ffffff] text-[#222326] flex flex-col selection:bg-[#ebf0f8] selection:text-[#1f2025]">
      {/* Floating Capsule Nav */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section */}
        <Hero />

        {/* Academic Partners Row */}
        <PartnersRow />

        {/* Interactive OpenPose Live Simulator */}
        <OpenPoseSimulator />

        {/* 3 Core Cloud Feature Cards */}
        <FeatureCards />

        {/* Health & Kinematics Telemetry */}
        <KinematicsTelemetry />

        {/* Local CLI & Terminal Runner */}
        <ArchitectureSpec />
      </main>

      {/* Editorial Footer */}
      <Footer />
    </div>
  );
}
