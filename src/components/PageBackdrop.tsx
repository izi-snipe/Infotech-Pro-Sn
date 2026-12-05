import React from 'react';
import oceanicGlassBackdrop from '../assets/images/oceanic_glass_backdrop_1796490682538.jpg';

interface PageBackdropProps {
  variant?: 'sticky' | 'fixed';
}

export default function PageBackdrop({ variant = 'sticky' }: PageBackdropProps) {
  const layerPosition =
    variant === 'fixed'
      ? 'fixed inset-0'
      : 'sticky top-0 h-screen -mb-[100vh]';

  return (
    <>
      {/* Architectural Oceanic Glass Background (pinned to viewport across page sections) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none ${layerPosition} z-0 overflow-hidden bg-[#051026]`}
      >
        <img
          src={oceanicGlassBackdrop}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-80 scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#051026]/40 via-[#06142e]/35 to-[#050811]/88" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(4,10,24,0.55)_100%)]" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      >
        {/* Top-left oceanic sky refractive bloom */}
        <div className="absolute -top-40 left-[4%] w-[780px] h-[780px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.34)_0%,rgba(37,99,235,0.18)_42%,transparent_72%)] blur-3xl" />

        {/* Top-right coastal lagoon bloom */}
        <div className="absolute top-12 right-[-6%] w-[640px] h-[640px] rounded-full bg-[radial-gradient(circle,rgba(20,184,166,0.28)_0%,rgba(14,165,233,0.12)_48%,transparent_74%)] blur-3xl" />

        {/* Top hero diagonal silk sheen & fading micro-dot mesh */}
        <div className="absolute inset-x-0 top-0 h-[820px] bg-[linear-gradient(122deg,transparent_18%,rgba(186,230,253,0.08)_44%,rgba(153,246,228,0.07)_56%,transparent_78%),radial-gradient(rgba(226,232,240,0.22)_1px,transparent_1px)] [background-size:100%_100%,30px_30px] [mask-image:radial-gradient(ellipse_85%_75%_at_50%_35%,black_35%,transparent_100%)]" />

        {/* Mid-page sapphire & teal ambient refraction */}
        <div className="absolute top-[42%] right-[5%] w-[620px] h-[620px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.18)_0%,rgba(37,99,235,0.07)_45%,transparent_72%)] blur-3xl" />
        <div className="absolute top-[60%] left-[2%] w-[560px] h-[560px] rounded-full bg-[radial-gradient(circle,rgba(20,184,166,0.16)_0%,rgba(14,165,233,0.05)_50%,transparent_72%)] blur-3xl" />

        {/* Lower-page calm horizon wash fading into #050811 footer */}
        <div className="absolute bottom-[8%] left-1/2 -translate-x-1/2 w-[880px] h-[440px] rounded-full bg-[radial-gradient(ellipse,rgba(56,189,248,0.14)_0%,rgba(20,184,166,0.06)_45%,transparent_72%)] blur-3xl" />
      </div>
    </>
  );
}

