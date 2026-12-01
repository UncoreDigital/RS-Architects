export type EnquiryCategoryValue =
  | 'Residential'
  | 'Luxury Residence'
  | 'Commercial'
  | 'Interior'
  | 'Renovation'
  | 'Conceptual';

export function normalizeEnquiryType(raw?: string | null): EnquiryCategoryValue | undefined {
  if (!raw) return undefined;
  const val = raw.trim().toLowerCase();
  if (val.includes('luxury')) return 'Luxury Residence';
  if (val.includes('residential') || val.includes('architectural design')) return 'Residential';
  if (val.includes('commercial')) return 'Commercial';
  if (val.includes('interior')) return 'Interior';
  if (val.includes('renovation')) return 'Renovation';
  if (val.includes('consult') || val.includes('plan') || val.includes('concept') || val.includes('faq')) {
    return 'Conceptual';
  }
  return undefined;
}

export function buildContactHref(options: {
  message?: string;
  projectType?: string;
  subject?: string;
}): string {
  const params = new URLSearchParams();
  const mappedType = normalizeEnquiryType(options.projectType);
  if (mappedType) {
    params.set('project_type', mappedType);
  }
  if (options.subject) {
    params.set('subject', options.subject.trim().slice(0, 120));
  }
  if (options.message) {
    params.set('message', options.message.trim().slice(0, 1000));
  }
  const qs = params.toString();
  return qs ? `/contact?${qs}` : '/contact';
}
