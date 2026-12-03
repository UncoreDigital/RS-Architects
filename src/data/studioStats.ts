/**
 * Central editable studio statistics configuration.
 *
 * NOTE: Verified final metrics for RS Architects are not yet supplied in project records.
 * The values below are TEMPORARY PREVIEW PLACEHOLDERS for local demonstration only.
 * Replace `value`, `suffix`, and set `isTemporaryPreview: false` once verified metrics are confirmed.
 */

export interface StudioStatItem {
  id: string;
  value: number;
  suffix: string;
  label: string;
  detail: string;
}

export const STUDIO_STATS_CONFIG = {
  isTemporaryPreview: true,
  previewCaption: 'Studio preview baseline — provisional figures pending verified practice records',
  metrics: [
    {
      id: 'landmark-projects',
      value: 120,
      suffix: '+',
      label: 'Landmark Projects',
      detail: 'Completed & in-progress works across scales',
    },
    {
      id: 'clients-served',
      value: 85,
      suffix: '+',
      label: 'Clients Served',
      detail: 'Private patrons, institutions & civic partners',
    },
    {
      id: 'global-footprint',
      value: 14,
      suffix: '',
      label: 'Global Footprint',
      detail: 'Dubai, the Middle East & international regions',
    },
    {
      id: 'architects-engineers',
      value: 42,
      suffix: '+',
      label: 'Architects & Engineers',
      detail: 'Multidisciplinary studio & technical collaborators',
    },
  ] satisfies StudioStatItem[],
} as const;

export interface FounderStatItem {
  id: string;
  value: string;
  label: string;
}

export const FOUNDER_STATS_CONFIG = {
  isTemporaryPreview: true,
  previewNotice: 'Provisional founder baseline figures — replace with verified records before publication',
  items: [
    {
      id: 'projects-delivered',
      value: '45+',
      label: 'Projects Delivered',
    },
    {
      id: 'years-experience',
      value: '12+',
      label: 'Years of Experience',
    },
  ] satisfies FounderStatItem[],
} as const;
