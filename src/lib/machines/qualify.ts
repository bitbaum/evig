/**
 * Decide whether a listing may appear in the public Machines catalogue,
 * and what the page may honestly say about it.
 */

import {
  MACHINE_LAPTOP_CATEGORY,
  MACHINE_MIN_RAM_GB,
  MACHINE_MIN_YEAR,
  MACHINE_SPEC_KEYS,
  TLONIX_NEXT_MODELS,
  TLONIX_TESTED_MODELS,
  type TlonixOffer,
} from '@/config/machines';
import { normalizeSpecValue } from '@/lib/marketplace/spec-utils';

export interface MachineSpec {
  key: string;
  value: string;
  unit?: string | null;
}

export interface MachineCandidate {
  category: string;
  is_revampit: boolean;
  status: string;
  brand?: string | null;
  model?: string | null;
  title?: string | null;
  specs?: MachineSpec[] | null;
}

function specMap(specs: MachineSpec[] | null | undefined): Map<string, string> {
  const map = new Map<string, string>();
  for (const spec of specs ?? []) {
    map.set(spec.key.trim().toLowerCase(), `${spec.value} ${spec.unit ?? ''}`.trim());
  }
  return map;
}

function firstSpec(map: Map<string, string>, keys: readonly string[]): string | null {
  for (const key of keys) {
    const value = map.get(key);
    if (value) return value;
  }
  return null;
}

export function readRamGb(specs: MachineSpec[] | null | undefined): number | null {
  const raw = firstSpec(specMap(specs), MACHINE_SPEC_KEYS.ram);
  if (!raw) return null;
  return normalizeSpecValue('ram', raw);
}

export function readYear(
  specs: MachineSpec[] | null | undefined,
  title?: string | null,
  model?: string | null,
): number | null {
  const raw = firstSpec(specMap(specs), MACHINE_SPEC_KEYS.year);
  if (raw) {
    const year = normalizeSpecValue('year', raw);
    if (year && year >= 1990 && year <= 2100) return year;
  }
  const haystack = `${title ?? ''} ${model ?? ''}`;
  const match = haystack.match(/\b(20[0-3]\d)\b/);
  return match ? Number(match[1]) : null;
}

export function hasSsd(specs: MachineSpec[] | null | undefined): boolean {
  const map = specMap(specs);
  const raw = firstSpec(map, MACHINE_SPEC_KEYS.storage);
  if (!raw) return false;
  return /\bssd\b|\bnvme\b/i.test(raw);
}

function haystack(candidate: MachineCandidate): string {
  return `${candidate.brand ?? ''} ${candidate.model ?? ''} ${candidate.title ?? ''}`.toLowerCase();
}

export function tlonixOfferFor(candidate: MachineCandidate): TlonixOffer {
  const text = haystack(candidate);
  if (TLONIX_TESTED_MODELS.some((model) => text.includes(model))) return 'tested';
  if (TLONIX_NEXT_MODELS.some((model) => text.includes(model))) return 'next';
  return 'none';
}

/**
 * Public catalogue rule. Community P2P listings, printers, and machines that
 * do not meet the pilot spec stay out. Missing RAM, year or SSD data means
 * the machine is not shown — we do not guess.
 */
export function qualifiesAsMachine(candidate: MachineCandidate): boolean {
  if (candidate.status !== 'active') return false;
  if (!candidate.is_revampit) return false;
  if (candidate.category !== MACHINE_LAPTOP_CATEGORY) return false;

  const ram = readRamGb(candidate.specs);
  const year = readYear(candidate.specs, candidate.title, candidate.model);
  if (ram === null || ram < MACHINE_MIN_RAM_GB) return false;
  if (year === null || year < MACHINE_MIN_YEAR) return false;
  if (!hasSsd(candidate.specs)) return false;
  return true;
}
