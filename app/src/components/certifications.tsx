import type { CertBadge } from '@/lib/certifications';

function VerifiedTick() {
  return (
    <>
      <circle cx="8" cy="8" r="7.25" fill="#d4a03a" stroke="#ffffff" strokeWidth="1.5" />
      <path d="M4.9 8.2l2.1 2.1 4.1-4.2" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

export function CertificationBadge({ badge, size = 48 }: { badge: CertBadge; size?: number }) {
  switch (badge) {
    case 'usda':
      return <img src="/certifications/usda-organic.png" alt="USDA Organic seal" width={size} height={size} loading="lazy" decoding="async" className="object-contain" style={{ width: size, height: size }} />;
    case 'haccp':
      return <img src="/certifications/haccp.png" alt="HACCP logo" width={size} height={size} loading="lazy" decoding="async" className="object-contain" style={{ width: size, height: size }} />;
    case 'gmp':
      return (
        <svg role="img" aria-label="GMP certified badge" width={size} height={size} viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="19" fill="none" stroke="#f4f1ea" strokeWidth="1.5" />
          <circle cx="20" cy="20" r="15" fill="none" stroke="#f4f1ea" strokeWidth="0.75" />
          <text x="20" y="24" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontSize="11.5" fontWeight="600" letterSpacing="0.6" fill="#f4f1ea">GMP</text>
        </svg>
      );
    case 'lab':
      return (
        <svg role="img" aria-label="Lab tested" width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="#b8862a" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="20" cy="20" r="18.5" fill="#ffffff" stroke="none" />
          <path d="M16.5 10.5h7M17.5 10.5v7.2L11.6 28a1.6 1.6 0 0 0 1.4 2.4h14a1.6 1.6 0 0 0 1.4-2.4l-5.9-10.3v-7.2" strokeWidth="1.5" />
          <g transform="translate(24.5 24.5) scale(0.625)"><VerifiedTick /></g>
        </svg>
      );
    case 'micro':
      return (
        <svg role="img" aria-label="Microbiological testing" width={size} height={size} viewBox="0 0 40 40" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="20" cy="20" r="18.5" fill="#ffffff" stroke="none" />
          <g transform="translate(10.4 10) scale(0.8)" fill="none" stroke="#b8862a" strokeWidth="1.9">
            <path d="M6 18h8" />
            <path d="M3 22h18" />
            <path d="M14 22a7 7 0 1 0 0-14h-1" />
            <path d="M9 14h2" />
            <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
            <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
          </g>
          <g transform="translate(24.5 24.5) scale(0.625)"><VerifiedTick /></g>
        </svg>
      );
    case 'coumarin':
      return (
        <div className="rounded-full bg-white flex items-center justify-center" style={{ width: size, height: size }}>
          <span className="relative block">
            <img src="/certifications/sri-lanka-map.png" alt="Map of Sri Lanka" loading="lazy" decoding="async" className="block w-auto" style={{ height: Math.round(size * 0.65) }} />
            <svg role="img" aria-label="Verified" width="13" height="13" viewBox="0 0 16 16" className="absolute -right-[7px] -bottom-px">
              <VerifiedTick />
            </svg>
          </span>
        </div>
      );
  }
}
