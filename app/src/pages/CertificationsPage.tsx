import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { CertificationBadge } from '@/components/certifications';
import { OFFICIAL_GROWER, growerStandards, labTests, type Certification } from '@/lib/certifications';

export default function CertificationsPage() {
  return (
    <div className="min-h-screen bg-charcoal pt-20">
      <SEOHead
        title="Certifications & Lab Reports — Silonka"
        description="Silonka Ceylon cinnamon is USDA Organic, GMP and HACCP (SLS 1266:2011) certified by Control Union, and independently tested by SGS for heavy metals, microbes and coumarin."
        keywords="Silonka certifications, USDA Organic Ceylon cinnamon, HACCP cinnamon, GMP certified spices, SGS tested cinnamon, low coumarin lab report"
        canonicalPath="/certifications"
      />

      <section className="relative py-16 sm:py-24 lg:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_30%,rgba(212,175,55,0.06),transparent_60%)] pointer-events-none" />

        <div className="relative px-4 sm:px-6 lg:px-[7vw]">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-ivory-muted hover:text-gold transition-colors font-mono text-xs uppercase tracking-widest mb-10 sm:mb-14"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="max-w-[1240px] mx-auto flex flex-col lg:flex-row gap-12 lg:gap-20 items-start">
            {/* Intro */}
            <div className="lg:basis-[440px] lg:shrink-0 flex flex-col gap-5 lg:sticky lg:top-32">
              <span className="font-mono text-label text-gold uppercase tracking-[0.2em]">Certifications</span>
              <h1 className="font-display text-[clamp(36px,4.5vw,52px)] text-ivory leading-[1.1]">
                The Proof Behind
                <br />
                the Purity
              </h1>
              <p className="font-display italic text-[clamp(20px,2vw,25px)] leading-snug text-ivory-muted">
                Every Ceylon quill carries a legend. Every certificate tells it true.
              </p>
            </div>

            {/* Lists */}
            <div className="flex-1 min-w-0 w-full flex flex-col gap-14">
              <div>
                <div className="flex flex-col gap-4 pb-7 border-b border-gold/35">
                  <h2 className="font-mono text-sm sm:text-base uppercase tracking-[0.15em] text-gold">
                    Silonka Growers' Standards
                  </h2>
                  <div className="flex items-stretch gap-5">
                    <span aria-hidden="true" className="w-0.5 shrink-0 bg-gold" />
                    <div className="flex flex-col gap-1.5">
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-ivory-muted">Our official grower</span>
                      <span className="font-display text-[clamp(24px,3vw,34px)] leading-tight text-ivory">{OFFICIAL_GROWER}</span>
                    </div>
                  </div>
                </div>
                <ul>
                  {growerStandards.map((cert) => (
                    <CertRow key={cert.id} cert={cert} linkLabel="Certificate" />
                  ))}
                </ul>
              </div>

              <div>
                <div className="pb-5 border-b border-gold/35">
                  <h2 className="font-mono text-sm sm:text-base uppercase tracking-[0.15em] text-gold">Tested by Silonka</h2>
                </div>
                <ul>
                  {labTests.map((cert) => (
                    <CertRow key={cert.id} cert={cert} linkLabel="Report" />
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function CertRow({ cert, linkLabel }: { cert: Certification; linkLabel: 'Certificate' | 'Report' }) {
  const linkClass =
    'shrink-0 inline-flex items-center gap-2.5 min-h-[44px] ml-[72px] sm:ml-0 font-mono text-xs sm:text-[13px] uppercase tracking-[0.1em] text-gold hover:text-gold-light transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-4';

  return (
    <li className="flex flex-wrap sm:flex-nowrap items-center gap-x-6 gap-y-1 py-6 px-2 border-b border-white/[0.06] hover:bg-white/[0.02] transition-colors">
      <div className="shrink-0 w-12 h-12 flex items-center justify-center">
        <CertificationBadge badge={cert.badge} size={cert.badge === 'usda' || cert.badge === 'haccp' || cert.badge === 'gmp' ? 44 : 48} />
      </div>
      <div className="basis-[calc(100%-72px)] sm:basis-auto flex-1 min-w-0 flex flex-col gap-1">
        <h3 className="font-display text-[22px] leading-7 text-ivory">{cert.title}</h3>
        <p className="font-mono text-xs leading-[18px] tracking-[0.03em] text-ivory-muted">
          {cert.standard}
          <br />
          {cert.detail}
        </p>
      </div>
      {cert.documentUrl ? (
        <a href={cert.documentUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {linkLabel}
          <span className="sr-only"> for {cert.title} (opens in a new tab)</span>
          <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
        </a>
      ) : (
        <a
          href={`mailto:hello@silonka.co?subject=${encodeURIComponent(`Request: ${cert.title} ${linkLabel.toLowerCase()}`)}`}
          className={linkClass}
        >
          Request a copy
          <span className="sr-only"> of the {cert.title} {linkLabel.toLowerCase()}</span>
          <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
        </a>
      )}
    </li>
  );
}
