import { SEARCH_CATALOG } from './searchCatalog';
import type { SearchCatalogItem } from './searchCatalog';

export type CategoryId =
  | 'know_your_rights'
  | 'evidence_preservation'
  | 'platform_reporting'
  | 'safety_tips'
  | 'real_examples';

export interface SafeTraceCategory {
  id: CategoryId;
  title: string;
  shortTitle: string;
  description: string;
  icon:
    | 'scale-outline'
    | 'folder-open-outline'
    | 'flag-outline'
    | 'shield-checkmark-outline'
    | 'documents-outline';
  tone: 'info' | 'primary' | 'warning' | 'safe' | 'danger';
  itemIds: string[];
}

export const SAFETRACE_CATEGORIES: SafeTraceCategory[] = [
  {
    id: 'know_your_rights',
    title: 'Know Your Rights',
    shortTitle: 'Rights',
    description:
      'Understand online harassment, workplace boundaries, threats, and official reporting options.',
    icon: 'scale-outline',
    tone: 'info',
    itemIds: [
      'topic_cyberstalking',
      'topic_threats',
      'topic_workplace',
      'res_cyber_portal',
      'res_emergency',
    ],
  },
  {
    id: 'evidence_preservation',
    title: 'Evidence Preservation',
    shortTitle: 'Evidence',
    description:
      'Checklists for capturing unedited timestamps, handles, URLs, and calm chronological logs.',
    icon: 'folder-open-outline',
    tone: 'primary',
    itemIds: [
      'guide_screenshots',
      'topic_dms',
      'topic_timeline',
      'topic_doxxing',
    ],
  },
  {
    id: 'platform_reporting',
    title: 'Platform Reporting',
    shortTitle: 'Reporting',
    description:
      'Step-by-step guidance for fake profiles, brigading, takedown requests, and safety tools.',
    icon: 'flag-outline',
    tone: 'warning',
    itemIds: [
      'topic_impersonation',
      'topic_brigading',
      'res_platform_tools',
      'topic_support',
    ],
  },
  {
    id: 'safety_tips',
    title: 'Safety Tips',
    shortTitle: 'Safety Tips',
    description:
      'Practical privacy tune-ups, offline storage control, and trusted circle support practices.',
    icon: 'shield-checkmark-outline',
    tone: 'safe',
    itemIds: [
      'guide_digital_hygiene',
      'topic_privacy',
      'res_support_circle',
    ],
  },
  {
    id: 'real_examples',
    title: 'Real Examples',
    shortTitle: 'Examples',
    description:
      'Clear, objective sample entries and copy-ready templates you can load straight into your log.',
    icon: 'documents-outline',
    tone: 'danger',
    itemIds: [
      'ex_dm_log',
      'ex_impersonation_log',
      'ex_doxxing_log',
    ],
  },
];

export function getCategoryById(id: CategoryId): SafeTraceCategory | undefined {
  return SAFETRACE_CATEGORIES.find((cat) => cat.id === id);
}

export function getItemsForCategory(categoryId: CategoryId): SearchCatalogItem[] {
  const category = getCategoryById(categoryId);
  if (!category) return [];
  const byId = new Map(SEARCH_CATALOG.map((item) => [item.id, item]));
  return category.itemIds
    .map((itemId) => byId.get(itemId))
    .filter((item): item is SearchCatalogItem => item !== undefined);
}
