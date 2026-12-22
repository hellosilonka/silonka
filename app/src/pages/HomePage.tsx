import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { CertificationBadge } from '@/components/certifications';
import { growerStandards, labTests, type Certification } from '@/lib/certifications';
import { useCurrency } from '@/context/CurrencyContext';
import { getProducts, parseWeightKg } from '@/lib/api';
import SEOHead, { ORGANIZATION_SCHEMA, WEBSITE_SCHEMA } from '@/components/SEOHead';

gsap.registerPlugin(ScrollTrigger);

const BASE_URL = import.meta.env.PROD ? '' : 'http://localhost:5000';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  weight?: string;
  shippingWeightKg?: number;
  inStock?: boolean;
  priceIsSample?: boolean;
  imageIsReference?: boolean;
  variations?: { _id: string; label: string; price: number; image?: string; shippingWeightKg?: number; inStock: boolean }[];
}

export default function HomePage() {
  const heroRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const { addItem } = useCart();
  const { format } = useCurrency();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);

  // Fetch real products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const products = await getProducts();
        // Show first 3 products as featured
        setFeaturedProducts(products.slice(0, 3));
      } catch (err) {
        console.error('Error fetching products:', err);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    const bg = bgRef.current;
    const content = contentRef.current;
    const title = titleRef.current;
    const subtitle = subtitleRef.current;
    const cta = ctaRef.current;

    if (!hero || !bg || !content || !title || !subtitle || !cta) return;

    const ctx = gsap.context(() => {
      // Hero entrance animation timeline
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // Background fade (removed scale animation so Tailwind classes persist)
      tl.fromTo(bg,
        { opacity: 0 },
        { opacity: 1, duration: 1.5 }
      )
        // Title words — use opacity-only to avoid CLS from y movement
        .fromTo(title.querySelectorAll('.word'),
          { opacity: 0 },
          {
            opacity: 1,
            duration: 1.0,
            stagger: 0.12,
            ease: 'power3.out'
          },
          '-=0.8'
        )
        // Subtitle
        .fromTo(subtitle,
          { opacity: 0 },
          { opacity: 1, duration: 0.8 },
          '-=0.5'
        )
        // CTA buttons
        .fromTo(cta.children,
          { opacity: 0 },
          { opacity: 1, duration: 0.6, stagger: 0.1 },
          '-=0.4'
        );

      // Parallax scroll effect for background
      gsap.to(bg, {
        yPercent: 15,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5,
        }
      });

      // Content fade and lift on scroll
      gsap.to(content, {
        y: -100,
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: '60% top',
          scrub: 1,
        }
      });

    }, hero);

    return () => ctx.revert();
  }, []);

  const handleQuickAdd = () => {
    if (featuredProducts.length > 0) {
      const first = featuredProducts[0];
      const option = first.variations?.find(v => v.inStock !== false);
      if (first.inStock === false || (first.variations?.length && !option)) return;
      addItem({
        id: first._id,
        name: first.name,
        price: option?.price ?? first.price,
        variationId: option?._id,
        image: option?.image || (first.image?.startsWith('/uploads') ? `${BASE_URL}${first.image}` : first.image),
        variant: option?.label || first.weight || '',
        weightKg: parseWeightKg(first.weight) ?? 0.3,
        shippingWeightKg: option?.shippingWeightKg ?? first.shippingWeightKg ?? 1.2,
      });
    }
  };

  return (
    <div className="relative">
      <SEOHead
        title="Silonka | THE MASTERPIECE OF CEYLON CINNAMON"
        description="Buy authentic Ceylon Cinnamon (Cinnamomum verum) — the world's only true cinnamon. Single-origin, hand-harvested from Sri Lanka's hill country. Low coumarin. Ships Worldwide."
        keywords="buy Ceylon cinnamon, Ceylon cinnamon USA, true cinnamon UK, Ceylon cinnamon Europe, Cinnamomum verum, organic Ceylon cinnamon, Ceylon cinnamon sticks, Ceylon black pepper, low coumarin cinnamon, premium spices Sri Lanka, Silonka"
        canonicalPath="/"
        ogImage="/hero_spice_field.webp"
        jsonLd={[ORGANIZATION_SCHEMA, WEBSITE_SCHEMA]}
      />
      <section
        ref={heroRef}
        className="relative h-[100dvh] min-h-screen w-full overflow-hidden"
      >
        {/* Background: poster image loads instantly as LCP, video plays on top after loading */}
        <div
          ref={bgRef}
          className="absolute inset-0 scale-150 sm:scale-110"
        >
          {/* LCP element: static poster that's immediately visible */}
          <img
            src="/hero_poster.webp"
            alt=""
            aria-hidden="true"
            width={1920}
            height={1080}
            fetchPriority="high"
            decoding="sync"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          {/* Video loads lazily on top; hides poster once playing */}
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="none"
            className="absolute inset-0 w-full h-full object-cover object-center"
          >
            <source src="/heronew.mp4" type="video/mp4" />
          </video>
        </div>

        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/70 via-charcoal/30 to-charcoal" />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/50 via-transparent to-charcoal/50" />

        {/* Vignette Effect */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,transparent_30%,rgba(0,0,0,0.6)_100%)]" />

        {/* Content */}
        <div
          ref={contentRef}
          className="relative z-10 h-full flex flex-col justify-center items-center text-center px-4 sm:px-6"
        >
          {/* Main Title */}
          <h1
            ref={titleRef}
            className="font-display text-[clamp(36px,10vw,100px)] text-ivory leading-[0.9] mb-4 sm:mb-6 perspective-1000"
          >
            <span className="word inline-block uppercase">Silonka</span>
          </h1>

          {/* Subtitle */}
          <p
            ref={subtitleRef}
            className="font-display text-[clamp(22px,4.2vw,44px)] text-ivory/90 max-w-4xl mb-8 sm:mb-10 leading-tight px-4"
          >
            The Masterpiece of Ceylon Cinnamon
          </p>

          {/* CTA Buttons */}
          <div ref={ctaRef} className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
            <a
              href="/shop"
              className="group btn-gold flex items-center gap-2 sm:gap-3 text-sm sm:text-base"
            >
              Explore Collection
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
            <button
              onClick={handleQuickAdd}
              className="min-w-[200px] px-6 sm:px-8 py-3 sm:py-4 rounded-pill font-mono text-label uppercase tracking-widest text-ivory border border-ivory/30 hover:border-gold hover:text-gold transition-all duration-300 text-xs sm:text-sm"
            >
              {featuredProducts.length > 0 ? `Quick Add — ${format(featuredProducts[0].price)}` : 'Shop Collection'}
            </button>
          </div>
        </div>


      </section>

      {/* Featured Products Section */}
      <section id="featured" className="relative pt-16 sm:pt-24 lg:pt-32 pb-10 sm:pb-12 lg:pb-16 bg-charcoal">
        <div className="absolute inset-0 vignette pointer-events-none" />

        <div className="relative px-4 sm:px-6 lg:px-[7vw]">
          {/* Section Header */}
          <div className="text-center mb-12 sm:mb-20">
            <span className="font-mono text-[10px] sm:text-label text-gold uppercase tracking-[0.15em] sm:tracking-[0.2em] mb-3 sm:mb-4 block">
              Curated Selection
            </span>
            <h2 className="font-display text-[clamp(28px,5vw,48px)] text-ivory mb-4 sm:mb-6">
              Our Signature Collection
            </h2>
            <p className="text-sm sm:text-body text-ivory-muted max-w-xl mx-auto px-4">
              Crafted from the magical harvest that enchanted the world
            </p>
          </div>

          {/* Product Grid — skeletons prevent CLS while API loads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {featuredProducts.length === 0
              ? [0, 1, 2].map((i) => (
                  <div key={i} className="rounded-card overflow-hidden bg-charcoal-card border border-white/5 animate-pulse">
                    <div className="aspect-square bg-white/5" />
                    <div className="p-4 sm:p-6">
                      <div className="h-6 bg-white/5 rounded mb-2 w-2/3" />
                      <div className="h-4 bg-white/5 rounded mb-4 w-full" />
                      <div className="flex justify-between items-center">
                        <div className="h-7 bg-white/5 rounded w-16" />
                        <div className="h-8 bg-white/5 rounded-full w-14" />
                      </div>
                    </div>
                  </div>
                ))
              : featuredProducts.map((product, index) => (
                  <ProductCard key={product._id} product={product} index={index} />
                ))
            }
          </div>

          {/* View All Button */}
          <div className="text-center mt-10 sm:mt-16">
            <a
              href="/shop"
              className="inline-flex items-center gap-2 sm:gap-3 text-gold hover:text-gold-light transition-colors font-mono text-label uppercase tracking-widest group text-xs sm:text-sm"
            >
              View All Products
              <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 group-hover:translate-x-2 transition-transform" />
            </a>
          </div>
        </div>
      </section>

      {/* Story Preview Section */}
      <section className="relative pt-10 sm:pt-12 lg:pt-16 pb-16 sm:pb-24 lg:pb-32 bg-charcoal-light">
        <div className="absolute inset-0 vignette pointer-events-none" />

        <div className="relative px-4 sm:px-6 lg:px-[7vw]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 items-center lg:items-start">
            {/* Image */}
            <div className="relative order-2 lg:order-1">
              <div className="aspect-[4/5] rounded-card overflow-hidden flex items-center justify-center p-4 lg:p-8">
                <img
                  src="/our_story_harvester.png"
                  alt="Traditional cinnamon harvester working in Sri Lanka"
                  width={864}
                  height={1080}
                  className="w-full h-full object-contain scale-110 hover:scale-125 transition-transform duration-700 drop-shadow-[0_8px_40px_rgba(0,0,0,0.6)]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            {/* Content */}
            <div className="order-1 lg:order-2">
              <h2 className="font-display text-[clamp(24px,4vw,40px)] text-ivory mb-4 sm:mb-6">
                <span className="text-gradient-gold"> Our Story Starts in the Soil</span>
              </h2>
              <p className="text-sm sm:text-body text-ivory-muted mb-4 sm:mb-6 leading-relaxed">
                From the rugged, rolling plains of the Southern and South-Western regions of Sri Lanka,
                we bring the world cinnamon of quality that is unlike any other. Every leaf and bark
                is handpicked from smallholder farms, nurtured by generations of growers who know
                the land intimately, and processed in small, careful batches to preserve their
                natural oils, fragrance, and full-bodied flavor.
              </p>
              <p className="text-sm sm:text-body text-ivory-muted mb-4 sm:mb-6 leading-relaxed">
                Sun-dried, hand-processed, and rigorously inspected, so the cinnamon that reaches
                your kitchen or your business is the purest essence of the island: vibrant, aromatic,
                and ready to elevate every dish.
              </p>
              <p className="text-sm sm:text-body text-ivory-muted mb-4 sm:mb-6 leading-relaxed">
                We work directly with farmers, ensuring every batch is fully traceable, ethically
                sourced, and handled with care. From the grove to the rack, from the bark to the
                quill, nothing is rushed because true quality cannot be hurried.
              </p>
              <p className="text-sm sm:text-body text-ivory-muted mb-6 sm:mb-8 leading-relaxed">
                The same level of care and inspection is to be expected of the other spices
                that we have to offer, as well.
              </p>
              <a
                href="/origins"
                className="btn-gold inline-flex items-center gap-2 sm:gap-3 text-sm"
              >
                Discover Our Origins
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Certifications Section */}
      <section id="certifications" className="relative py-16 sm:py-24 lg:py-32 bg-charcoal border-t border-white/5">
        <div className="absolute inset-0 vignette pointer-events-none" />

        <div className="relative px-4 sm:px-6 lg:px-[7vw]">
          <div className="text-center mb-10 sm:mb-14 flex flex-col items-center gap-3 sm:gap-4">
            <span className="font-mono text-[10px] sm:text-label text-gold uppercase tracking-[0.15em] sm:tracking-[0.2em] block">
              Certifications
            </span>
            <h2 className="font-display text-[clamp(28px,4vw,40px)] text-ivory leading-tight">
              The Proof Behind the Purity
            </h2>
            <p className="text-sm sm:text-body text-ivory-muted max-w-xl px-4">
              Every Ceylon quill carries a legend. Every certificate tells it true.
            </p>
          </div>

          <CertGroupHeading>Silonka Growers' Standards</CertGroupHeading>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-12 sm:mb-14">
            {growerStandards.map((cert) => (
              <CertCard key={cert.id} cert={cert} />
            ))}
          </div>

          <CertGroupHeading>Tested by Silonka</CertGroupHeading>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {labTests.map((cert) => (
              <CertCard key={cert.id} cert={cert} />
            ))}
          </div>

          <div className="text-center mt-10 sm:mt-12">
            <Link
              to="/certifications"
              className="inline-flex items-center gap-2 sm:gap-3 min-h-[44px] text-gold hover:text-gold-light transition-colors font-mono text-label uppercase tracking-widest group text-xs sm:text-sm"
            >
              View All Certificates &amp; Reports
              <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Preview */}
      <section className="relative py-16 sm:py-24 lg:py-32 bg-charcoal-light">
        <div className="absolute inset-0 vignette pointer-events-none" />

        <div className="relative px-4 sm:px-6 lg:px-[7vw]">
          <div className="text-center mb-10 sm:mb-16">
            <span className="font-mono text-[10px] sm:text-label text-gold uppercase tracking-[0.15em] sm:tracking-[0.2em] mb-3 sm:mb-4 block">
              Testimonials
            </span>
            <h2 className="font-display text-[clamp(24px,4vw,40px)] text-ivory">
              What Our Customers Say
            </h2>
          </div>

          <TestimonialSlider />
        </div>
      </section>
    </div>
  );
}

function CertGroupHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-3 sm:gap-4 mb-5 sm:mb-6">
      <span aria-hidden="true" className="w-8 sm:w-10 h-px bg-gold/40" />
      <h3 className="font-mono text-xs sm:text-base uppercase tracking-[0.15em] text-ivory-muted text-center">{children}</h3>
      <span aria-hidden="true" className="w-8 sm:w-10 h-px bg-gold/40" />
    </div>
  );
}

function CertCard({ cert }: { cert: Certification }) {
  return (
    <div className="text-center p-6 sm:p-8 rounded-card border border-white/5 hover:border-gold/30 transition-colors duration-300 flex flex-col items-center gap-3">
      <div className="mb-2 flex items-center justify-center h-[52px]">
        <CertificationBadge badge={cert.badge} size={cert.badge === 'usda' || cert.badge === 'haccp' || cert.badge === 'gmp' ? 44 : 52} />
      </div>
      <h4 className="font-display text-lg sm:text-xl text-ivory">{cert.title}</h4>
      <p className="font-mono text-xs sm:text-sm leading-relaxed text-ivory-muted">
        {cert.standard}
        <br />
        {cert.detail}
      </p>
    </div>
  );
}

// Customer comments (supplied by Silonka)
const testimonials = [
  'Without a doubt, this is true Ceylon cinnamon.',
  'I looked everywhere, and finally found the perfect place to buy Ceylon cinnamon.',
  'Cassia fooled us, but Silonka gave us the real Ceylon cinnamon.',
  'Lowest coumarin - safe for daily use. It extends our lives. I love Ceylon cinnamon.',
  'My dog goes crazy for this cinnamon dog chew :)',
];

// Horizontal comment slider: swipe/drag by hand on touch devices and
// trackpads, or use the arrow buttons. Native scroll-snap keeps it light.
function TestimonialSlider() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateArrows = () => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  };

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, []);

  // Mouse drag (touch devices already swipe natively).
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !trackRef.current) return;
    drag.current = { x: e.clientX, left: trackRef.current.scrollLeft, moved: false };
    trackRef.current.style.scrollSnapType = 'none';
    trackRef.current.style.scrollBehavior = 'auto';
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !trackRef.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 3) drag.current.moved = true;
    trackRef.current.scrollLeft = drag.current.left - dx;
  };
  const endDrag = () => {
    if (!drag.current || !trackRef.current) return;
    drag.current = null;
    trackRef.current.style.scrollSnapType = '';
    trackRef.current.style.scrollBehavior = '';
  };

  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>('[data-slide]');
    if (!track || !card) return;
    track.scrollBy({ left: direction * (card.offsetWidth + 24), behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={updateArrows}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        data-lenis-prevent
        role="region"
        aria-roledescription="carousel"
        aria-label="Customer comments"
        tabIndex={0}
        className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus:outline-none cursor-grab active:cursor-grabbing select-none"
      >
        {testimonials.map((quote, index) => (
          <figure
            key={index}
            data-slide
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${testimonials.length}`}
            className="snap-start shrink-0 basis-[85%] sm:basis-[calc(50%-12px)] lg:basis-[calc(33.333%-16px)] p-6 sm:p-8 rounded-card bg-charcoal border border-white/5 hover:border-gold/20 transition-colors flex flex-col"
          >
            <div className="flex gap-1 mb-4 sm:mb-6">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3 h-3 sm:w-4 sm:h-4 text-gold fill-gold" />
              ))}
            </div>
            <blockquote className="text-ivory/90 text-base sm:text-lg leading-relaxed font-display">
              "{quote}"
            </blockquote>
          </figure>
        ))}
      </div>

      <div className="flex justify-center gap-3 mt-6 sm:mt-8">
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          disabled={!canPrev}
          aria-label="Previous comment"
          className="w-11 h-11 rounded-full border border-gold/40 text-gold flex items-center justify-center hover:bg-gold hover:text-charcoal transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gold"
        >
          <ArrowRight className="w-4 h-4 rotate-180" />
        </button>
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          disabled={!canNext}
          aria-label="Next comment"
          className="w-11 h-11 rounded-full border border-gold/40 text-gold flex items-center justify-center hover:bg-gold hover:text-charcoal transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gold"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// Product Card Component
function ProductCard({ product, index }: { product: Product; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { addItem } = useCart();
  const { format } = useCurrency();

  const badges = ['Bestseller', 'Premium', 'Signature', 'Popular', 'New', 'Craft'];
  const badge = badges[index % badges.length];

  const imageSrc = product.image?.startsWith('/uploads')
    ? `${BASE_URL}${product.image}`
    : product.image;

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(card,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          delay: index * 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            toggleActions: 'play none none none',
          }
        }
      );
    }, card);

    return () => ctx.revert();
  }, [index]);

  const handleAddToCart = () => {
    if (product.inStock === false) return;
    const option = product.variations?.find(v => v.inStock !== false);
    if (product.variations?.length && !option) return;
    addItem({
      id: product._id,
      name: product.name,
      price: option?.price ?? product.price,
      variationId: option?._id,
      variant: option?.label || product.weight,
      image: option?.image || imageSrc,
      weightKg: parseWeightKg(product.weight) ?? 0.3,
      shippingWeightKg: option?.shippingWeightKg ?? product.shippingWeightKg ?? 1.2,
    });
  };

  return (
    <div
      ref={cardRef}
      className="group relative rounded-card overflow-hidden bg-charcoal-card border border-white/5 hover:border-gold/30 transition-all duration-500"
    >
      {/* Image */}
      <div className="aspect-square overflow-hidden relative">
        <picture>
          <source
            srcSet={imageSrc?.replace(/\.(jpg|jpeg|png)$/i, '.webp')}
            type="image/webp"
          />
          <img
            src={imageSrc}
            alt={product.name}
            width={600}
            height={600}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            onError={(e) => { (e.target as HTMLImageElement).src = '/collection_set.webp'; }}
          />
        </picture>
        {/* Badge */}
        <div className="absolute top-3 sm:top-4 left-3 sm:left-4">
          <span className="px-2 sm:px-3 py-1 rounded-full bg-gold text-charcoal font-mono text-[10px] sm:text-xs uppercase tracking-wider">
            {badge}
          </span>
        </div>
        {/* Quick Add Overlay */}
        <div className="absolute inset-0 bg-charcoal/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button
            disabled={product.inStock === false} onClick={handleAddToCart}
            className="px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-gold text-charcoal font-mono text-label uppercase tracking-wider hover:bg-gold-light transition-colors transform translate-y-4 group-hover:translate-y-0 duration-300 text-xs sm:text-sm"
          >
            {product.inStock === false ? 'Sold out' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6">
        <h3 className="font-display text-lg sm:text-xl text-ivory mb-1 sm:mb-2">{product.name}</h3>
        <p className="text-ivory-muted text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">{product.description}</p>
        <div className="flex items-center justify-between">
          <span className="font-display text-xl sm:text-2xl text-gold">{format(product.price)}{product.priceIsSample && <span className="block text-xs font-sans text-ivory-muted">Sample price</span>}</span>
          <button
            disabled={product.inStock === false} onClick={handleAddToCart}
            className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border border-gold/50 text-gold font-mono text-[10px] sm:text-xs uppercase tracking-wider hover:bg-gold hover:text-charcoal transition-all duration-300"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
