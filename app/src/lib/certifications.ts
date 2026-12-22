// Certifications and lab tests shown on the homepage and on /certifications.
// To publish a document, put the PDF in app/public/certifications/ and set
// `documentUrl` (e.g. '/certifications/usda-organic.pdf'). Items without a
// document show a "Request a copy" link instead.

export type CertBadge = 'usda' | 'gmp' | 'haccp' | 'lab' | 'micro' | 'coumarin';

export interface Certification {
  id: string;
  title: string;
  standard: string;
  detail: string;
  badge: CertBadge;
  documentUrl?: string;
}

export const OFFICIAL_GROWER = 'SIECO Agriculture Development (Pvt) Ltd';

export const growerStandards: Certification[] = [
  { id: 'organic', title: 'Organic', standard: 'USDA Organic Standard', detail: 'Certified by Control Union', badge: 'usda' },
  { id: 'gmp', title: 'GMP', standard: 'Good Manufacturing Practices', detail: 'Certified by Control Union', badge: 'gmp' },
  { id: 'haccp', title: 'HACCP', standard: 'SLS 1266:2011', detail: 'Certified by Control Union', badge: 'haccp' },
];

export const labTests: Certification[] = [
  { id: 'heavy-metals', title: 'Heavy Metal Testing', standard: 'Lead, cadmium, arsenic, mercury: all clear.', detail: 'Verified by SGS.', badge: 'lab' },
  { id: 'microbiological', title: 'Microbiological Testing', standard: 'Free from harmful microbes.', detail: 'Verified by SGS.', badge: 'micro' },
  { id: 'coumarin', title: 'Coumarin Testing', standard: 'Naturally ultra-low coumarin.', detail: 'Proof of true Ceylon.', badge: 'coumarin' },
];
