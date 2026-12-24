/**
 * What evig sells: used computers made faster for people who build things.
 *
 * Structure and numbers live here; the words live in `messages/*.json` under
 * `build.*`, paired by id. No prices: they depend on the machine, and a number
 * nobody has calculated would be a false promise.
 */

/** What evig fits. Screens and broken boards are not on this list on purpose. */
export const BUILD_PARTS = ['memory', 'storage', 'battery', 'cooling', 'graphics'] as const;

export const BUILD_CONFIGS = [
  { id: 'start', memoryGb: 16, storage: '512 GB', graphicsGb: null },
  { id: 'builder', memoryGb: 32, storage: '1 TB', graphicsGb: null },
  { id: 'local', memoryGb: 64, storage: '2 TB', graphicsGb: 16 },
] as const;

export type BuildConfigId = (typeof BUILD_CONFIGS)[number]['id'];

/** What people want to do, and the configuration that is enough for it. */
export const BUILD_USES = [
  { id: 'office', config: 'start' },
  { id: 'code', config: 'start' },
  { id: 'cloud', config: 'start' },
  { id: 'apps', config: 'builder' },
  { id: 'photo', config: 'builder' },
  { id: 'music', config: 'builder' },
  { id: 'models', config: 'local' },
  { id: 'threeD', config: 'local' },
] as const satisfies readonly { id: string; config: BuildConfigId }[];

export const BUILD_STEPS = ['tell', 'quote', 'fit', 'build'] as const;

/** Sections of the page that other pages link to. */
export const BUILD_ANCHORS = { configs: 'configurations', request: 'request' } as const;
