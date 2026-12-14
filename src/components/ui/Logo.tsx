interface LogoProps {
  className?: string;
  title?: string;
}

/**
 * HepatoScan emblem: dual-lobe liver contour in Formal Garden (#1F5129)
 * with Plumeria (#FB90A2) diagnostic scan arc and precision cross-hairs
 * on a Pristine (#F2E8DA) backdrop.
 */
export default function Logo({ className = "h-10 w-10", title = "HepatoScan" }: LogoProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <circle cx="32" cy="32" r="30" fill="#F2E8DA" />
      {/* Diagnostic scan arc in Plumeria */}
      <circle
        cx="32"
        cy="32"
        r="27"
        fill="none"
        stroke="#FB90A2"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="128 42"
        transform="rotate(118 32 32)"
      />
      <circle
        cx="32"
        cy="32"
        r="23.5"
        fill="none"
        stroke="#1F5129"
        strokeOpacity="0.22"
        strokeWidth="0.9"
        strokeDasharray="1.4 3.2"
      />
      <circle cx="55.8" cy="44.6" r="2.8" fill="#1F5129" />

      {/* Precision cross-hairs in Formal Garden */}
      <g stroke="#1F5129" strokeWidth="1.7" strokeLinecap="round">
        <line x1="32" y1="2" x2="32" y2="9" />
        <line x1="32" y1="55" x2="32" y2="62" />
        <line x1="2" y1="32" x2="9" y2="32" />
        <line x1="55" y1="32" x2="62" y2="32" />
      </g>

      {/* Dual-lobe liver contour */}
      <path
        d="M12.5 31.5C11.6 23.2 19.8 17.4 30.4 17.6C38.6 17.8 46 19.2 51.6 22.4C54.4 24 53.6 27.4 50.4 28.6C45.2 30.6 40.4 33.6 36.4 37.8C32.2 42.2 26.4 46.4 20.2 44.6C15.2 43.1 13 37.6 12.5 31.5Z"
        fill="#1F5129"
      />
      {/* Falciform division */}
      <path
        d="M33.4 18.2C32.2 24.6 32.6 30.8 34.4 37.4"
        fill="none"
        stroke="#F2E8DA"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Focal reticle in Plumeria */}
      <circle cx="23.5" cy="30.5" r="4.8" fill="none" stroke="#FB90A2" strokeWidth="1.7" />
      <circle cx="23.5" cy="30.5" r="1.6" fill="#FFFFFF" />
      <path
        d="M23.5 23.5v2.5M23.5 35v2.5M16.5 30.5h2.5M28 30.5h2.5"
        stroke="#FB90A2"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
