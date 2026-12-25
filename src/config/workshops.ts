/**
 * Workshop configuration
 *
 * Single Source of Truth for workshop categories, levels, and related config
 * Following dev guide: docs/development/DEV_GUIDE.md
 */

import {
  BookOpen,
  Code,
  HardDrive,
  Globe,
  Bitcoin,
  Bot,
  Brain,
  Shield,
  Leaf,
  Smartphone,
  RefreshCw,
  LucideIcon,
} from 'lucide-react';

/**
 * Workshop category configuration
 */
export interface WorkshopCategory {
  /** Unique identifier/slug */
  id: string;
  /** Display name */
  name: string;
  /** Description for the category */
  description: string;
  /** Icon component */
  icon: LucideIcon;
  /** Tailwind color classes for the icon background */
  color: string;
}

/**
 * Workshop level configuration
 */
export interface WorkshopLevel {
  id: string;
  name: string;
  /** Tailwind classes for badge styling */
  badgeClass: string;
}

/**
 * Workshop categories
 *
 * The order is the order of the programme: what AI and robots change comes
 * first, keeping hardware longer comes last.
 *
 * NOTE — the German `name` and `description` here are a SECOND COPY of
 * workshops.categories.<id> / workshops.categoryDescriptions.<id> in the
 * message files, which is what the public browse page actually renders (it
 * calls tCat(cat.id)). They cannot simply be deleted: `normalizeCategoryId`
 * matches legacy DB rows on the German name, and the admin filter uses it as
 * an option value. Until that is untangled, the copies are kept in step by
 * `workshops-config-matches-messages.test.ts` — divergence fails the build.
 */
export const WORKSHOP_CATEGORIES: WorkshopCategory[] = [
  {
    id: 'ai',
    name: 'KI & Machine Learning',
    description: 'Künstliche Intelligenz verstehen und nutzen. ChatGPT, Automatisierung, AI-Tools.',
    icon: Brain,
    color: 'bg-pink-500',
  },
  {
    id: 'retraining',
    name: 'Umschulung & Karriere',
    description:
      'Neue Fähigkeiten für die Arbeitswelt von morgen. Werde 10x produktiver mit AI-Tools und Automatisierung.',
    icon: RefreshCw,
    color: 'bg-orange-500',
  },
  {
    id: 'robotics',
    name: 'Robotik',
    description: 'Wie Roboter sehen, greifen und lernen, und wie man sie steuert.',
    icon: Bot,
    color: 'bg-indigo-500',
  },
  {
    id: 'development',
    name: 'Programmierung',
    description: 'Programmieren lernen: Python, JavaScript, Webentwicklung und mehr.',
    icon: Code,
    color: 'bg-purple-500',
  },
  {
    id: 'privacy',
    name: 'Datenschutz & Sicherheit',
    description: 'Online-Sicherheit, Verschlüsselung, Passwort-Management und Privatsphäre.',
    icon: Shield,
    color: 'bg-error-500',
  },
  {
    id: 'linux',
    name: 'Linux & Open Source',
    description: 'Betriebssysteme, Terminal, Server-Administration und Open-Source-Tools.',
    icon: BookOpen,
    color: 'bg-success-500',
  },
  {
    id: 'web',
    name: 'Webentwicklung',
    description: 'Websites erstellen mit modernen Tools: HTML, CSS, React, Next.js.',
    icon: Globe,
    color: 'bg-teal-500',
  },
  {
    id: 'digital-skills',
    name: 'Digital Skills',
    description: 'Grundlegende digitale Kompetenzen für Alltag und Beruf.',
    icon: Smartphone,
    color: 'bg-indigo-500',
  },
  {
    id: 'hardware',
    name: 'Hardware-Reparatur',
    description: 'Computer reparieren, aufrüsten und warten. Löten, Diagnose, Fehlersuche.',
    icon: HardDrive,
    color: 'bg-neutral-500',
  },
  {
    id: 'blockchain',
    name: 'Blockchain & Web3',
    description: 'Kryptowährungen, dezentrale Anwendungen und Blockchain-Technologie.',
    icon: Bitcoin,
    color: 'bg-warning-500',
  },
  {
    id: 'sustainability',
    name: 'Nachhaltigkeit',
    description: 'Nachhaltige IT: Reparieren statt wegwerfen, Energie sparen, E-Waste vermeiden.',
    icon: Leaf,
    color: 'bg-success-500',
  },
];

/**
 * Workshop difficulty levels
 */
export const WORKSHOP_LEVELS: WorkshopLevel[] = [
  {
    id: 'beginner',
    name: 'Anfänger',
    badgeClass: 'bg-success-100 dark:bg-success-900/30 text-success-800 dark:text-success-300',
  },
  {
    id: 'intermediate',
    name: 'Fortgeschrittene',
    badgeClass: 'bg-neutral-100 text-neutral-800',
  },
  {
    id: 'advanced',
    name: 'Experten',
    badgeClass: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300',
  },
  {
    id: 'all',
    name: 'Alle Stufen',
    badgeClass: 'bg-neutral-100 text-neutral-800',
  },
];

/**
 * Workshop instance statuses
 * CHECK (status IN ('scheduled', 'cancelled', 'completed'))
 */
export const WORKSHOP_INSTANCE_STATUS = {
  SCHEDULED: 'scheduled',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
} as const;

export type WorkshopInstanceStatus =
  (typeof WORKSHOP_INSTANCE_STATUS)[keyof typeof WORKSHOP_INSTANCE_STATUS];

export const WORKSHOP_INSTANCE_STATUS_LABELS: Record<WorkshopInstanceStatus, string> = {
  [WORKSHOP_INSTANCE_STATUS.SCHEDULED]: 'Geplant',
  [WORKSHOP_INSTANCE_STATUS.CANCELLED]: 'Abgesagt',
  [WORKSHOP_INSTANCE_STATUS.COMPLETED]: 'Abgeschlossen',
};

export const WORKSHOP_INSTANCE_STATUS_COLORS: Record<WorkshopInstanceStatus, string> = {
  [WORKSHOP_INSTANCE_STATUS.SCHEDULED]:
    'bg-success-100 dark:bg-success-900/30 text-success-800 dark:text-success-300',
  [WORKSHOP_INSTANCE_STATUS.CANCELLED]: 'bg-error-100 text-error-800',
  [WORKSHOP_INSTANCE_STATUS.COMPLETED]:
    'bg-success-100 dark:bg-success-900/30 text-success-800 dark:text-success-300',
};

/**
 * Workshop proposal statuses
 * Used in workshop_proposals table and admin UI
 */
export const PROPOSAL_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  REQUIRES_CHANGES: 'requires_changes',
} as const;

export type ProposalStatus = (typeof PROPOSAL_STATUS)[keyof typeof PROPOSAL_STATUS];

/**
 * Status labels for UI display
 */
export const PROPOSAL_STATUS_LABELS: Record<ProposalStatus, string> = {
  [PROPOSAL_STATUS.PENDING]: 'Ausstehend',
  [PROPOSAL_STATUS.APPROVED]: 'Genehmigt',
  [PROPOSAL_STATUS.REJECTED]: 'Abgelehnt',
  [PROPOSAL_STATUS.REQUIRES_CHANGES]: 'Änderungen erforderlich',
};

/**
 * Get category by ID
 */
export function getCategoryById(id: string): WorkshopCategory | undefined {
  return WORKSHOP_CATEGORIES.find(
    (cat) => cat.id === id || cat.name.toLowerCase() === id.toLowerCase(),
  );
}

/**
 * Get category icon by name (for backwards compatibility with existing data)
 */
export function getCategoryIcon(categoryName: string | null | undefined): LucideIcon {
  if (!categoryName) return BookOpen;
  const normalizedName = categoryName.toLowerCase();

  // Check by ID first
  const byId = WORKSHOP_CATEGORIES.find((cat) => cat.id === normalizedName);
  if (byId) return byId.icon;

  // Check by name (partial match for flexibility)
  const byName = WORKSHOP_CATEGORIES.find(
    (cat) => cat.name.toLowerCase().includes(normalizedName) || normalizedName.includes(cat.id),
  );
  if (byName) return byName.icon;

  // Legacy mappings for existing database entries
  const legacyMap: Record<string, LucideIcon> = {
    betriebssysteme: BookOpen,
    entwicklung: Code,
    web: Globe,
    blockchain: Bitcoin,
    'ki & ml': Brain,
  };

  return legacyMap[normalizedName] || BookOpen;
}

/**
 * Get level badge class by level name
 */
export function getLevelBadgeClass(levelName: string | null | undefined): string {
  if (!levelName) return 'bg-neutral-100 text-neutral-800';
  const normalizedName = levelName.toLowerCase();
  const level = WORKSHOP_LEVELS.find(
    (l) => l.id === normalizedName || l.name.toLowerCase() === normalizedName,
  );
  return level?.badgeClass || 'bg-neutral-100 text-neutral-800';
}

/**
 * Map a raw level value (canonical ID, German label, or legacy free-form
 * DB string) to a canonical level ID that matches an i18n key under
 * workshops.levels.* — so UI can do t(`levels.${normalizeLevelId(value)}`).
 *
 * Returns null when the value doesn't match any known level — caller
 * should display the raw value as fallback.
 */
export function normalizeLevelId(value: string | null | undefined): string | null {
  if (!value) return null;
  const v = value.trim().toLowerCase();

  // Direct ID match (beginner, intermediate, advanced, all)
  const byId = WORKSHOP_LEVELS.find((l) => l.id === v);
  if (byId) return byId.id;

  // German label match
  const byLabel = WORKSHOP_LEVELS.find((l) => l.name.toLowerCase() === v);
  if (byLabel) return byLabel.id;

  // Common DB free-form values (legacy) — match-strings against existing DB content, not UI labels
  // prettier-ignore
  if (v === 'anfänger bis fortgeschrittene' || v === 'anfänger bis experten') return 'beginner_to_advanced'; // i18n-ok
  if (v === 'fortgeschrittene bis experten') return 'advanced'; // i18n-ok

  return null;
}

/**
 * Map a raw category value (canonical ID or German label) to a canonical
 * category ID matching an i18n key under workshops.categories.*.
 *
 * Returns null when the value doesn't match — caller should display the
 * raw value as fallback.
 */
export function normalizeCategoryId(value: string | null | undefined): string | null {
  if (!value) return null;
  const v = value.trim().toLowerCase();

  // Direct ID match
  const byId = WORKSHOP_CATEGORIES.find((c) => c.id === v);
  if (byId) return byId.id;

  // German label match (e.g. "Linux & Open Source")
  const byLabel = WORKSHOP_CATEGORIES.find((c) => c.name.toLowerCase() === v);
  if (byLabel) return byLabel.id;

  // Legacy DB free-form values that don't match any canonical ID
  const legacyMap: Record<string, string> = {
    betriebssysteme: 'linux',
    entwicklung: 'development',
    web: 'web',
    blockchain: 'blockchain',
    'ki & ml': 'ai',
    kreativ: 'development',
  };
  return legacyMap[v] ?? null;
}

/**
 * Get category names as simple string array (for dropdowns)
 */
export function getCategoryNames(): string[] {
  return WORKSHOP_CATEGORIES.map((cat) => cat.name);
}

/** Valid max-participants options for workshop proposal form */
export const WORKSHOP_MAX_PARTICIPANTS_OPTIONS = [5, 8, 10, 12, 15, 20, 25, 30] as const;

/** Valid duration options (hours) for workshop proposal form */
export const WORKSHOP_DURATION_OPTIONS = [2, 3, 4, 5, 6, 8, 10] as const;

/**
 * The section "I'm interested" on a workshop's page: its anchor, and how the
 * messages it sends are told apart from other feedback.
 */
export const WORKSHOP_INTEREST = 'interest';
