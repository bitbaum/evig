/**
 * Machines shop — SINGLE SOURCE OF TRUTH for what the public catalogue may show.
 *
 * Pilot stock: tested used business laptops from 2016 on, 16 GB RAM or more,
 * SSD. Fedora is the default install. Tlonix is an optional early preview and
 * is named only on models it has actually been tested on.
 *
 * Structure lives here. Human strings live in messages under `machines`.
 */

export const MACHINE_LAPTOP_CATEGORY = '10';

export const MACHINE_MIN_YEAR = 2016;
export const MACHINE_MIN_RAM_GB = 16;

/** Default OS named on every machine page. Not a Tlonix claim. */
export const MACHINE_DEFAULT_OS = 'Fedora';

/**
 * Models Tlonix 0.2 has actually been tested on. Today: one Latitude 5420.
 * The E7470 is next and is named as upcoming, never as tested.
 */
export const TLONIX_TESTED_MODELS = ['latitude 5420', '5420'] as const;
export const TLONIX_NEXT_MODELS = ['latitude e7470', 'e7470'] as const;

export const TLONIX_PREVIEW = {
  name: 'Tlonix',
  versionLabel: '0.2',
  status: 'early-preview',
} as const;

/** Spec keys we recognise when reading listing_specs. Lowercased. */
export const MACHINE_SPEC_KEYS = {
  ram: ['ram', 'arbeitsspeicher', 'memory', 'ram_gb'],
  year: ['year', 'jahr', 'jahrgang', 'release_year', 'baujahr'],
  storage: ['storage', 'speicher', 'ssd', 'disk', 'festplatte', 'laufwerk'],
} as const;

export type TlonixOffer = 'tested' | 'next' | 'none';
