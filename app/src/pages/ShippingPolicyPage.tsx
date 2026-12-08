import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Globe, Package, Ban, Clock, CreditCard, Landmark, Undo2, MapPin, AlertCircle, Mail, type LucideIcon } from 'lucide-react';
import SEOHead from '@/components/SEOHead';

const linkClass = 'text-gold underline hover:text-gold/80';

type Subsection = { title: string; paragraphs: ReactNode[]; options?: { label: string; text: string }[]; note?: string };
type Section = {
  icon: LucideIcon;
  title: string;
  paragraphs?: ReactNode[];
  table?: { stage: string; time: string; total?: boolean }[];
  after?: ReactNode[];
  subsections?: Subsection[];
};

const sections: Section[] = [
  {
    icon: Globe,
    title: 'Shipping Destinations',
    paragraphs: [
      <>We ship worldwide from Sri Lanka via DHL Express, which delivers to more than 220 countries and territories. If you are unsure whether we can deliver to your address, please contact our customer support team at <a href="mailto:hello@silonka.co" className={linkClass}>hello@silonka.co</a> before placing your order.</>,
      <>Bulk and wholesale orders are shipped by a separate method and are quoted individually. Please contact us for a <Link to="/bulk-order" className={linkClass}>bulk order quote</Link>.</>,
    ],
  },
  {
    icon: Package,
    title: 'Order Processing',
    paragraphs: [
      'All orders are processed and dispatched within 24 to 48 hours on business days (Monday to Friday, excluding Sri Lankan public holidays). Orders placed on weekends or public holidays will be processed on the next business day. You will receive an email confirmation once your order has been successfully placed, followed by a second email containing your DHL Air Waybill (AWB) number once your order has been dispatched.',
    ],
  },
  {
    icon: Ban,
    title: 'Order Changes and Cancellations',
    paragraphs: [
      'Please note that once an order has been placed, we are unable to change the shipping address or cancel the order. We kindly ask that you review your order and delivery details carefully before completing your payment.',
    ],
  },
  {
    icon: Clock,
    title: 'Delivery Times',
    paragraphs: ['Your total delivery time is made up of our order processing time and the DHL Express transit time.'],
    table: [
      { stage: 'Order processing at Silonka', time: '1–2 business days' },
      { stage: 'DHL Express transit', time: '2–5 business days' },
      { stage: 'Total (typical)', time: '3–7 business days', total: true },
    ],
    after: [
      'Please note that delivery times are estimates and are not guaranteed. Delays may occur due to remote locations, customs clearance, public holidays, severe weather conditions or other events beyond our control.',
    ],
  },
  {
    icon: CreditCard,
    title: 'Shipping Costs',
    paragraphs: [
      'Shipping costs are calculated at checkout using live DHL Express rates, based on your delivery address and the weight of your order. The full shipping cost will be displayed before you complete your payment. You may also view a shipping estimate on each product page by allowing location access.',
      'Shipping costs are charged in US dollars (USD) and include all DHL charges, such as fuel and remote area surcharges. Apart from any import duties or taxes in your country, no additional shipping charges will apply after payment.',
    ],
  },
  {
    icon: Landmark,
    title: 'Customs Duties and Taxes',
    paragraphs: [
      'Our prices and shipping charges do not include import duties, taxes or customs fees in the destination country. These charges are determined by your local customs authority and are the responsibility of the customer. DHL may contact you to collect these charges prior to delivery.',
    ],
  },
  {
    icon: Undo2,
    title: 'Parcels Returned to Us',
    paragraphs: [
      'It is the customer’s responsibility to provide a correct delivery address, to be available to receive the parcel, and to pay any applicable duties or taxes in the destination country. If DHL returns your parcel to us for any of the reasons below, please note that the original shipping cost will not be refunded.',
      'Any refund will be processed only once the parcel has been returned to us and we have inspected the products to confirm that they are undamaged. Approved refunds will be made to your original method of payment. If you purchased a product at a discounted price, the refund will be based on the discounted price you paid.',
    ],
    subsections: [
      {
        title: 'Incorrect Address, Failed Delivery or Refused Parcels',
        paragraphs: [
          'This applies where the delivery address provided was incorrect or incomplete, where DHL was unable to deliver because no one was available or you could not be reached by phone, or where the parcel was refused. In such cases, you may choose one of the following options:',
        ],
        options: [
          { label: 'Partial refund', text: 'We will deduct the return shipping cost and any customs charges from the price paid for the products and refund the remaining amount.' },
          { label: 'Re-shipping', text: 'We will send the parcel to you again once the new shipping cost has been paid.' },
        ],
        note: 'For example, if you paid $40.00 for your products and the return costs $15.00 in shipping and $5.00 in customs charges, your refund will be $20.00.',
      },
      {
        title: 'Unpaid Duties or Taxes',
        paragraphs: [
          'If your parcel is returned because the duties or taxes in the destination country were not paid, we will deduct the return shipping cost, any storage fees charged by the local customs authority and any other charges related to the return from the price paid for the products. The remaining amount will then be refunded to you.',
        ],
      },
    ],
  },
  {
    icon: MapPin,
    title: 'Tracking Your Order',
    paragraphs: [
      <>Once your order has been dispatched, we will send you an email containing your DHL Air Waybill (AWB) number, which serves as your tracking number. You may use this number to track your order on our <Link to="/track" className={linkClass}>Track My Order</Link> page or on the <a href="https://www.dhl.com/global-en/home/tracking.html" target="_blank" rel="noopener noreferrer" className={linkClass}>DHL website</a>.</>,
    ],
  },
  {
    icon: AlertCircle,
    title: 'Damaged or Lost Parcels',
    paragraphs: [
      <><strong className="text-ivory font-medium">Damaged items:</strong> In the unfortunate event that your order arrives damaged, please contact us immediately at <a href="mailto:hello@silonka.co" className={linkClass}>hello@silonka.co</a> with a photo of the item and your order number. We will arrange for a replacement or issue a full refund, including the original shipping cost, depending on your preference. Reports of damaged items must be made within 48 hours of delivery.</>,
      <><strong className="text-ivory font-medium">Lost parcels:</strong> If your tracking has not updated for more than 7 business days past the estimated delivery date, please contact our customer support team at <a href="mailto:hello@silonka.co" className={linkClass}>hello@silonka.co</a> with your order number. We will initiate an official investigation with DHL Express. Once DHL confirms that the parcel has been lost in transit, we will gladly send you a free replacement or issue a full refund, including the original shipping cost, depending on your preference.</>,
      'If a replacement is not available because the product is out of stock, we will issue a full refund, including the original shipping cost.',
      <>Eligible items may be returned within 30 days from the date of delivery. For more information on returns, please refer to our <Link to="/refund-policy" className={linkClass}>Refund Policy</Link>.</>,
    ],
  },
  {
    icon: Mail,
    title: 'Contact Us',
    paragraphs: [
      <>If you have any questions or concerns regarding our Shipping Policy, please contact our customer support team at <a href="mailto:hello@silonka.co" className={linkClass}>hello@silonka.co</a>. Our Head office is located at 193/4 Main Street, Mattegoda, Sri Lanka. We are here to assist you and ensure that your Silonka order reaches you safely.</>,
    ],
  },
];

const paragraphClass = 'text-ivory-muted leading-relaxed text-sm sm:text-base';

export default function ShippingPolicyPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-charcoal pt-20">
      <SEOHead
        title="Shipping Policy — Silonka"
        description="Silonka ships worldwide with DHL Express. Orders are dispatched within 1–2 business days and typically arrive within 3–7 business days. Learn about shipping costs, duties, tracking and lost parcels."
        keywords="Silonka shipping policy, DHL Express shipping, worldwide shipping, Ceylon cinnamon delivery, order tracking, customs duties"
        canonicalPath="/shipping-policy"
      />
      {/* Hero */}
      <section className="relative py-16 sm:py-24 border-b border-white/5">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(212,175,55,0.06),transparent_60%)] pointer-events-none" />
        <div className="relative px-4 sm:px-6 lg:px-[7vw]">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-ivory-muted hover:text-gold transition-colors font-mono text-xs uppercase tracking-widest mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <div className="max-w-3xl">
            <span className="font-mono text-label text-gold uppercase tracking-[0.2em] mb-4 block">
              Legal
            </span>
            <h1 className="font-display text-[clamp(36px,5vw,64px)] text-ivory mb-4 leading-tight">
              Shipping Policy
            </h1>
            <p className="text-ivory-muted leading-relaxed text-base sm:text-lg">
              Thank you for shopping at Silonka. Every order is carefully packed by our team in Sri Lanka
              and shipped directly to your door with DHL Express. This Shipping Policy explains where we
              ship, how long delivery takes and how shipping costs are calculated.
            </p>
            <p className="text-ivory-muted/50 text-sm mt-4 font-mono">
              Last updated: April 27, 2026
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-[7vw]">
        <div className="max-w-3xl space-y-10">
          {sections.map((section) => (
            <div
              key={section.title}
              className="p-6 sm:p-8 rounded-2xl bg-charcoal-card border border-white/5 hover:border-gold/20 transition-colors duration-300"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center flex-shrink-0">
                  <section.icon className="w-5 h-5 text-gold" />
                </div>
                <h2 className="font-display text-xl text-ivory">{section.title}</h2>
              </div>

              <div className="space-y-4">
                {section.paragraphs?.map((p, j) => <p key={j} className={paragraphClass}>{p}</p>)}

                {section.table && (
                  <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-sm sm:text-base">
                      <thead className="bg-white/[0.03]">
                        <tr>
                          <th scope="col" className="px-4 py-3 font-mono text-[11px] uppercase tracking-widest text-gold">Stage</th>
                          <th scope="col" className="px-4 py-3 font-mono text-[11px] uppercase tracking-widest text-gold">Estimated time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.map((row) => (
                          <tr key={row.stage} className={`border-t border-white/10 ${row.total ? 'bg-gold/5' : ''}`}>
                            <th scope="row" className={`px-4 py-3 font-normal ${row.total ? 'text-ivory font-medium' : 'text-ivory-muted'}`}>{row.stage}</th>
                            <td className={`px-4 py-3 ${row.total ? 'text-gold font-medium' : 'text-ivory-muted'}`}>{row.time}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.after?.map((p, j) => <p key={j} className={paragraphClass}>{p}</p>)}

                {section.subsections?.map((sub) => (
                  <div key={sub.title} className="pt-4 mt-2 border-t border-white/5 space-y-3">
                    <h3 className="font-display text-lg text-ivory">{sub.title}</h3>
                    {sub.paragraphs.map((p, j) => <p key={j} className={paragraphClass}>{p}</p>)}
                    {sub.options && (
                      <ul className="space-y-2">
                        {sub.options.map((option) => (
                          <li key={option.label} className="flex items-start gap-3 text-ivory-muted text-sm sm:text-base leading-relaxed">
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-gold flex-shrink-0" />
                            <span><strong className="text-ivory font-medium">{option.label}:</strong> {option.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {sub.note && (
                      <p className="text-ivory-muted/80 text-sm italic p-4 rounded-xl border border-gold/20 bg-gold/5">{sub.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Policy links */}
        <div className="max-w-3xl mt-10 flex flex-wrap gap-4">
          <Link to="/track" className="text-gold hover:text-gold/80 font-mono text-xs uppercase tracking-widest transition-colors">
            Track My Order →
          </Link>
          <Link to="/refund-policy" className="text-gold hover:text-gold/80 font-mono text-xs uppercase tracking-widest transition-colors">
            Refund Policy →
          </Link>
          <Link to="/terms-and-conditions" className="text-gold hover:text-gold/80 font-mono text-xs uppercase tracking-widest transition-colors">
            Terms &amp; Conditions →
          </Link>
        </div>
      </section>
    </div>
  );
}
