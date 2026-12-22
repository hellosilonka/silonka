import { sendContactMessage, errorMessage } from '@/lib/api';
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, MapPin, Send, Instagram, Facebook, Check } from 'lucide-react';
import SEOHead, { faqSchema, breadcrumbSchema } from '@/components/SEOHead';
import Turnstile, { type TurnstileHandle } from '@/components/Turnstile';
import { TURNSTILE_SITE_KEY } from '@/lib/turnstile';

gsap.registerPlugin(ScrollTrigger);

export default function ContactPage() {
  const heroRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileRef = useRef<TurnstileHandle>(null);
  const needsCheck = Boolean(TURNSTILE_SITE_KEY) && !turnstileToken;

  useEffect(() => {
    const hero = heroRef.current;
    const form = formRef.current;

    if (!hero || !form) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(hero.querySelector('.hero-content'),
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }
      );

      gsap.fromTo(form,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: form,
            start: 'top 85%',
          }
        }
      );
    });

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (needsCheck) { setSubmitError('Please complete the security check below.'); return; }
    setSending(true); setSubmitError('');
    try { await sendContactMessage({ ...formData, turnstileToken }); setIsSubmitted(true); setFormData({ name: '', email: '', subject: '', message: '' }); }
    catch (error) { setSubmitError(errorMessage(error, 'Message could not be sent. Please email hello@silonka.co.')); }
    finally { setSending(false); turnstileRef.current?.reset(); }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen bg-charcoal pt-20">
      <SEOHead
        title="Contact Silonka — Buy Ceylon Cinnamon Wholesale & Retail | Ships Worldwide"
        description="Have questions about Ceylon Cinnamon, worldwide shipping, or wholesale orders? Get in touch with Silonka — Sri Lanka's premium Ceylon Cinnamon supplier. We respond within 24 hours."
        keywords="buy Ceylon cinnamon wholesale, cinnamon supplier USA, spice supplier UK Europe, contact Ceylon cinnamon, bulk cinnamon order, Silonka wholesale"
        canonicalPath="/contact"
        jsonLd={[
          breadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Contact', url: '/contact' },
          ]),
          faqSchema([
            { question: 'How long does shipping take?', answer: 'Orders are dispatched within 1–2 business days, and DHL Express delivery takes 2–5 business days, so most orders arrive within 3–7 business days. Please see our Shipping Policy for full details.' },
            { question: 'What is your return policy?', answer: 'Unopened items in their original sealed packaging may be returned within 30 days from the date of delivery. Please see our Refund Policy for full details.' },
            { question: 'Are your spices organic?', answer: 'Yes, all our partner Ceylon cinnamon estates are certified organic.' },
            { question: 'Do you offer wholesale?', answer: 'Absolutely. Contact us for wholesale pricing and bulk orders.' },
          ]),
        ]}
      />
      {/* Hero Section */}
      <section ref={heroRef} className="relative py-8 sm:py-12 lg:py-16">
        <div className="absolute inset-0 vignette pointer-events-none" />

        <div className="relative px-4 sm:px-6 lg:px-[7vw]">
          <div className="hero-content text-center max-w-3xl mx-auto">
            <span className="font-mono text-[10px] sm:text-label text-gold uppercase tracking-[0.15em] sm:tracking-[0.2em] mb-2 block">
              Get in Touch
            </span>
            <h1 className="font-display text-[clamp(32px,6vw,56px)] text-ivory mb-3 leading-tight">
              Contact Us
            </h1>
            <p className="text-sm sm:text-body text-ivory-muted leading-snug px-4">
              Have questions about our spices, shipping, or wholesale orders?
              We'd love to hear from you.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="relative py-12 sm:py-16 lg:py-24">
        <div className="absolute inset-0 vignette pointer-events-none" />

        <div className="relative px-4 sm:px-6 lg:px-[7vw]">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 sm:gap-12">
            {/* Contact Info */}
            <div className="lg:col-span-1 space-y-6 sm:space-y-8">
              <div>
                <h2 className="font-display text-xl sm:text-h3 text-ivory mb-3 sm:mb-4">
                  Let's Talk
                </h2>
                <p className="text-ivory-muted text-sm sm:text-base leading-relaxed mb-6 sm:mb-8">
                  Our team is based in Mattegoda, Sri Lanka. We typically
                  respond within 24 hours.
                </p>
              </div>

              <div className="space-y-4 sm:space-y-6">
                {[
                  { icon: Mail, label: 'Email', value: 'hello@silonka.co' },
                  { icon: MapPin, label: 'Office', value: '193/4 Main Street, Mattegoda, Sri Lanka' },
                ].map((item, index) => (
                  <div key={index} className="flex items-start gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-4 h-4 sm:w-5 sm:h-5 text-gold" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] sm:text-label text-ivory-muted uppercase mb-0.5 sm:mb-1">{item.label}</p>
                      <p className="text-ivory text-sm sm:text-base">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Social */}
              <div>
                <p className="font-mono text-[10px] sm:text-label text-ivory-muted uppercase mb-3 sm:mb-4">Follow Us</p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <a
                    href="https://www.instagram.com/_silonka_/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 sm:gap-3 text-ivory hover:text-gold transition-colors text-sm sm:text-base"
                  >
                    <Instagram className="w-4 h-4 sm:w-5 sm:h-5" />
                    @_silonka_
                  </a>
                  <a
                    href="https://www.facebook.com/share/188EST6DJL/?mibextid=wwXIfr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 sm:gap-3 text-ivory hover:text-gold transition-colors text-sm sm:text-base"
                  >
                    <Facebook className="w-4 h-4 sm:w-5 sm:h-5" />
                    Silonka
                  </a>
                </div>
              </div>

              {/* Bulk Orders CTA */}
              <div className="pt-2">
                <p className="font-mono text-[10px] sm:text-label text-ivory-muted uppercase mb-3 sm:mb-4">Bulk Purchasing</p>
                <a
                  href="/bulk-order"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-gold text-charcoal rounded-xl font-mono text-xs uppercase tracking-widest hover:bg-gold/90 transition-all duration-300 font-semibold shadow-lg shadow-gold/10 hover:shadow-gold/20 hover:-translate-y-0.5"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                    <path d="M16 16h6"/><path d="M19 13v6"/><path d="M12 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v4"/>
                  </svg>
                  Place Bulk Order
                </a>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <form aria-busy={sending}
                ref={formRef}
                onSubmit={handleSubmit}
                className="p-5 sm:p-8 lg:p-12 rounded-card bg-charcoal-card border border-white/5"
              >
                {submitError && <p role="alert" className="text-red-300 mb-4">{submitError}</p>}
                {isSubmitted ? (
                  <div className="text-center py-10 sm:py-12">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-4 sm:mb-6">
                      <Check className="w-6 h-6 sm:w-8 sm:h-8 text-gold" />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl text-ivory mb-2">Message Sent!</h3>
                    <p className="text-ivory-muted text-sm sm:text-base">We'll get back to you within 24 hours.</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
                      <div>
                        <label className="block font-mono text-[10px] sm:text-label text-ivory-muted uppercase mb-2 sm:mb-3">
                          Your Name
                        </label>
                        <input
                          type="text"
                          id="contact-name" name="name" aria-label="Name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="w-full px-4 sm:px-5 py-3 sm:py-4 rounded-lg bg-charcoal border border-white/10 text-ivory placeholder:text-ivory-muted/50 focus:outline-none focus:border-gold/50 transition-colors text-sm"
                          placeholder="Enter your name"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] sm:text-label text-ivory-muted uppercase mb-2 sm:mb-3">
                          Email Address
                        </label>
                        <input
                          type="email"
                          id="contact-email" name="email" aria-label="Email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full px-4 sm:px-5 py-3 sm:py-4 rounded-lg bg-charcoal border border-white/10 text-ivory placeholder:text-ivory-muted/50 focus:outline-none focus:border-gold/50 transition-colors text-sm"
                          placeholder="Enter your email address"
                        />
                      </div>
                    </div>

                    <div className="mb-4 sm:mb-6">
                      <label className="block font-mono text-[10px] sm:text-label text-ivory-muted uppercase mb-2 sm:mb-3">
                        Subject
                      </label>
                      <select
                        id="contact-subject" name="subject" aria-label="Subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        className="w-full px-4 sm:px-5 py-3 sm:py-4 rounded-lg bg-charcoal border border-white/10 text-ivory focus:outline-none focus:border-gold/50 transition-colors appearance-none text-sm"
                      >
                        <option value="">Select a subject</option>
                        <option value="order">Order Inquiry</option>
                        <option value="wholesale">Wholesale</option>
                        <option value="shipping">Shipping Question</option>
                        <option value="product">Product Question</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="mb-6 sm:mb-8">
                      <label className="block font-mono text-[10px] sm:text-label text-ivory-muted uppercase mb-2 sm:mb-3">
                        Message
                      </label>
                      <textarea
                        id="contact-message" name="message" aria-label="Message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="w-full px-4 sm:px-5 py-3 sm:py-4 rounded-lg bg-charcoal border border-white/10 text-ivory placeholder:text-ivory-muted/50 focus:outline-none focus:border-gold/50 transition-colors resize-none text-sm"
                        placeholder="How can we help you?"
                      />
                    </div>

                    <Turnstile ref={turnstileRef} action="contact" onToken={setTurnstileToken} className="mb-6 sm:mb-8" />

                    <button
                      type="submit" disabled={sending || needsCheck}
                      className="btn-gold w-full flex items-center justify-center gap-2 sm:gap-3 text-sm"
                    >
                      {sending ? 'Sending…' : 'Send Message'}
                      <Send className="w-4 h-4" />
                    </button>
                  </>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="relative py-16 sm:py-24 bg-charcoal-light">
        <div className="absolute inset-0 vignette pointer-events-none" />

        <div className="relative px-4 sm:px-6 lg:px-[7vw]">
          <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-12">
            <span className="font-mono text-[10px] sm:text-label text-gold uppercase tracking-[0.15em] sm:tracking-[0.2em] mb-3 sm:mb-4 block">
              Common Questions
            </span>
            <h2 className="font-display text-[clamp(24px,4vw,40px)] text-ivory">
              Frequently Asked
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto">
            {[
              {
                q: 'How long does shipping take?',
                a: <>Orders are dispatched within 1–2 business days, and DHL Express delivery takes 2–5 business days, so most orders arrive within 3–7 business days. Please see our <Link to="/shipping-policy" className="text-gold underline hover:text-gold/80">Shipping Policy</Link> for full details.</>,
              },
              {
                q: 'What is your return policy?',
                a: <>Unopened items in their original sealed packaging may be returned within 30 days from the date of delivery. Please see our <Link to="/refund-policy" className="text-gold underline hover:text-gold/80">Refund Policy</Link> for full details.</>,
              },
              {
                q: 'Are your spices organic?',
                a: 'Yes, all our partner Ceylon cinnamon estates are certified organic.',
              },
              {
                q: 'Do you offer wholesale?',
                a: 'Absolutely. Contact us for wholesale pricing and bulk orders.',
              },
            ].map((faq, index) => (
              <div key={index} className="p-5 sm:p-6 rounded-card bg-charcoal border border-white/5">
                <h3 className="font-display text-base sm:text-lg text-ivory mb-2 sm:mb-3">{faq.q}</h3>
                <p className="text-ivory-muted text-xs sm:text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
