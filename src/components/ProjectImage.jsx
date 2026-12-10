import { useState } from 'react';
import { MdOutlineApartment } from 'react-icons/md';
import { isVideoUrl } from '../utils/projectUtils';

// Project image that falls back to a clean placeholder when the URL is empty or broken
export default function ProjectImage({ src, alt = '', className = '', label = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#f7f3ea] to-[#ece4d2] text-gold/70 ${className}`}>
        <MdOutlineApartment className="w-12 h-12" />
        {label && <span className="text-[11px] font-semibold uppercase tracking-widest text-gray-400">{label}</span>}
      </div>
    );
  }

  if (isVideoUrl(src)) return <video src={src} muted loop playsInline autoPlay preload="metadata" onError={() => setFailed(true)} className={className} />;
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} />;
}
