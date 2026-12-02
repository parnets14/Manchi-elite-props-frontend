import { MdOutlineHome } from 'react-icons/md';

/**
 * Full-screen loading screen shown while the app fetches initial data.
 * Matches the dark luxury brand — no content flash, no layout shift.
 */
export default function PageLoader() {
  return (
    <div className="fixed inset-0 z-[9999] bg-[#0d0d0d] flex flex-col items-center justify-center gap-6">
      {/* Gold animated bar at top */}
      <div className="absolute top-0 left-0 w-full h-1 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c] animate-[shimmer_1.4s_ease-in-out_infinite]"
          style={{ width: '40%', animation: 'slide 1.4s ease-in-out infinite' }} />
      </div>

      {/* Logo / brand mark */}
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 border-2 border-[#c9a84c]/40 flex items-center justify-center">
          <MdOutlineHome className="w-8 h-8 text-[#c9a84c]" />
        </div>

        {/* Spinning ring */}
        <div className="relative w-10 h-10">
          <div className="absolute inset-0 rounded-full border-2 border-[#c9a84c]/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#c9a84c] animate-spin" />
        </div>

        <p className="text-[#c9a84c]/60 text-xs tracking-[0.4em] uppercase font-light">
          Loading
        </p>
      </div>

      <style>{`
        @keyframes slide {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(350%); }
        }
      `}</style>
    </div>
  );
}
