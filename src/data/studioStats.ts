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
