interface JournalsIllustrationProps {
  className?: string;
}

export function JournalsIllustration({ className }: JournalsIllustrationProps) {
  return (
    <svg viewBox="0 0 360 260" fill="none" aria-hidden className={className}>
      {/* Backdrop */}
      <circle cx="190" cy="130" r="112" className="fill-brand/10" />
      <circle cx="190" cy="130" r="80" className="stroke-brand/30" strokeWidth="2" strokeDasharray="4 6" />

      {/* Research network */}
      <g className="stroke-brand/40" strokeWidth="2" strokeLinecap="round">
        <line x1="238" y1="48" x2="286" y2="82" />
        <line x1="286" y1="82" x2="318" y2="130" />
        <line x1="238" y1="48" x2="200" y2="30" />
      </g>
      <g className="fill-brand">
        <circle cx="238" cy="48" r="6" />
        <circle cx="286" cy="82" r="6" />
        <circle cx="318" cy="130" r="6" />
        <circle cx="200" cy="30" r="4" />
      </g>

      {/* Sparkle */}
      <path d="M72 62v26M59 75h26" className="stroke-brand" strokeWidth="3" strokeLinecap="round" />

      {/* Journals on a shelf */}
      <rect x="96" y="108" width="46" height="118" rx="6" className="fill-brand" />
      <rect x="106" y="128" width="26" height="4" rx="2" className="fill-white/70" />
      <rect x="106" y="140" width="18" height="4" rx="2" className="fill-white/40" />

      <rect x="148" y="86" width="40" height="140" rx="6" className="fill-ink" />
      <rect x="157" y="106" width="22" height="4" rx="2" className="fill-white/70" />
      <rect x="157" y="118" width="14" height="4" rx="2" className="fill-white/40" />

      <rect x="194" y="116" width="52" height="110" rx="6" className="fill-white stroke-ink" strokeWidth="3" />
      <rect x="206" y="136" width="28" height="4" rx="2" className="fill-brand/40" />
      <rect x="206" y="148" width="20" height="4" rx="2" className="fill-brand/25" />

      <line x1="72" y1="228" x2="280" y2="228" className="stroke-line" strokeWidth="3" strokeLinecap="round" />

      {/* Magnifier */}
      <circle cx="294" cy="178" r="22" className="fill-white stroke-ink" strokeWidth="5" />
      <line x1="310" y1="194" x2="328" y2="212" className="stroke-ink" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
