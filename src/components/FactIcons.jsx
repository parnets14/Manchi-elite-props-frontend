// Two-tone illustrated icons for project facts (status, units, area)

export function ConstructionIcon({ className = 'w-8 h-8' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      {/* crane */}
      <path d="M6 6h22" stroke="#8a5a2b" strokeWidth="2" strokeLinecap="round" />
      <path d="M10 6v30" stroke="#8a5a2b" strokeWidth="2" strokeLinecap="round" />
      <path d="M10 6l-4 5h8z" fill="#f59e0b" />
      <path d="M24 6v6" stroke="#8a5a2b" strokeWidth="1.5" />
      <rect x="22" y="12" width="4" height="3" rx=".5" fill="#f59e0b" />
      {/* building */}
      <rect x="16" y="18" width="18" height="18" rx="1" fill="#fde7c7" stroke="#8a5a2b" strokeWidth="1.6" />
      <rect x="19" y="21" width="3" height="3" fill="#f59e0b" />
      <rect x="24" y="21" width="3" height="3" fill="#f59e0b" />
      <rect x="29" y="21" width="2.5" height="3" fill="#f59e0b" />
      <rect x="19" y="27" width="3" height="3" fill="#f59e0b" />
      <rect x="24" y="27" width="3" height="3" fill="#f59e0b" />
      <rect x="29" y="27" width="2.5" height="3" fill="#f59e0b" />
      <path d="M4 36h32" stroke="#8a5a2b" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function UnitsIcon({ className = 'w-8 h-8' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="9" y="5" width="22" height="31" rx="1.5" fill="#fff4e6" stroke="#8a5a2b" strokeWidth="1.8" />
      {[10, 16, 22].map(y => (
        <g key={y}>
          <rect x="13" y={y} width="4" height="3.5" fill="#f97316" />
          <rect x="18.5" y={y} width="4" height="3.5" fill="#f97316" />
          <rect x="24" y={y} width="4" height="3.5" fill="#f97316" />
        </g>
      ))}
      <rect x="17" y="29" width="6" height="7" fill="#8a5a2b" />
      <path d="M5 36h30" stroke="#8a5a2b" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CalendarIcon({ className = 'w-8 h-8' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="5" y="8" width="26" height="25" rx="2" fill="#fff" stroke="#334155" strokeWidth="1.8" />
      <path d="M5 15h26" stroke="#334155" strokeWidth="1.8" />
      <path d="M11 5v6M25 5v6" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="9" y="19" width="4" height="3" fill="#bfdbfe" />
      <rect x="16" y="19" width="4" height="3" fill="#bfdbfe" />
      <rect x="9" y="25" width="4" height="3" fill="#bfdbfe" />
      <circle cx="30" cy="30" r="7" fill="#fff" stroke="#334155" strokeWidth="1.8" />
      <path d="M30 26.5V30l2.5 2" stroke="#f97316" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function BedIcon({ className = 'w-8 h-8' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path d="M5 12v20M35 22v10" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="5" y="22" width="30" height="6" rx="1" fill="#eef4fb" stroke="#334155" strokeWidth="1.8" />
      <rect x="8" y="16" width="9" height="6" rx="2" fill="#bfdbfe" stroke="#334155" strokeWidth="1.5" />
      <path d="M17 22v-4h15a3 3 0 0 1 3 3v1" fill="#fde7c7" stroke="#334155" strokeWidth="1.5" />
    </svg>
  );
}

export function SizeIcon({ className = 'w-8 h-8' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="9" y="9" width="22" height="22" rx="1" fill="#eef4fb" stroke="#334155" strokeWidth="1.8" strokeDasharray="3 2" />
      <path d="M5 5h8M5 5v8M35 35h-8M35 35v-8" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M5 5l9 9M35 35l-9-9" stroke="#f97316" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function AreaIcon({ className = 'w-8 h-8' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="5" y="5" width="30" height="30" rx="1.5" fill="#eef4fb" stroke="#334155" strokeWidth="1.8" />
      <path d="M5 18h14V5" fill="none" stroke="#334155" strokeWidth="1.8" />
      <path d="M19 18v17" stroke="#334155" strokeWidth="1.8" />
      <path d="M19 26h16" stroke="#334155" strokeWidth="1.8" />
      <rect x="8" y="8" width="8" height="7" fill="#bfdbfe" />
      <rect x="22" y="29" width="10" height="3" fill="#bfdbfe" />
    </svg>
  );
}
