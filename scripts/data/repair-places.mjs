#!/usr/bin/env node
/**
 * Writes src/data/repair-places.json: every named place in Switzerland that
 * OpenStreetMap lists for computers or electronics repair, and the repair cafés.
 *
 *   node scripts/data/repair-places.mjs
 *
 * Data © OpenStreetMap contributors, ODbL. The page that shows it says so.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../../src/data/repair-places.json', import.meta.url));
const API = 'https://overpass-api.de/api/interpreter';

const AREA = 'area["ISO3166-1"="CH"][admin_level=2]->.ch;';
const PLACES = `[out:json][timeout:50];${AREA}(
  nwr["shop"="computer"](area.ch);
  nwr["craft"~"electronics_repair|computer"](area.ch);
  nwr["shop"="electronics_repair"](area.ch);
  nwr["repair"="assisted_self_service"](area.ch);
  nwr["computer:repair"="yes"](area.ch);
  nwr["electronics:repair"="yes"](area.ch);
  nwr["mobile_phone:repair"="yes"](area.ch);
);out center tags;`;
const TOWNS = `[out:json][timeout:50];${AREA}node["place"~"^(city|town|village)$"](area.ch);out;`;

/** evig stands on its own: its origin is told on the history page, nowhere else. */
const LEFT_OUT = /revamp-?it/i;

async function ask(query) {
  const response = await fetch(API, {
    method: 'POST',
    headers: { 'User-Agent': 'repair-map-build' },
    body: new URLSearchParams({ data: query }),
  });
  if (!response.ok) throw new Error(`Overpass answered ${response.status}`);
  return (await response.json()).elements;
}

function kindOf(tags) {
  if (tags.repair === 'assisted_self_service') return 'cafe';
  const repairs =
    /electronics_repair/.test(`${tags.craft} ${tags.shop}`) ||
    ['computer:repair', 'electronics:repair', 'mobile_phone:repair'].some((k) => tags[k] === 'yes');
  return repairs ? 'repair' : 'shop';
}

/** Squared distance in km, good enough at the size of a village. */
function apart(a, b) {
  const north = (a.lat - b.lat) * 111;
  const east = (a.lon - b.lon) * 111 * Math.cos((a.lat * Math.PI) / 180);
  return north * north + east * east;
}

function webAddress(tags) {
  const raw = tags.website ?? tags['contact:website'] ?? tags.url;
  if (!raw) return undefined;
  try {
    const url = new URL(/^https?:/i.test(raw) ? raw : `https://${raw}`);
    return /^https?:$/.test(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

const [found, towns] = await Promise.all([ask(PLACES), ask(TOWNS)]);
const places = found
  .filter(({ tags }) => tags.name && !LEFT_OUT.test(tags.name))
  .map((element) => {
    const { tags } = element;
    const at = element.center ?? element;
    const nearest = towns.reduce((best, town) => (apart(at, town) < apart(at, best) ? town : best));
    const street = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(' ');
    return {
      id: `${element.type[0]}${element.id}`,
      name: tags.name.trim(),
      kind: kindOf(tags),
      lat: Number(at.lat.toFixed(5)),
      lng: Number(at.lon.toFixed(5)),
      street: street || undefined,
      zip: tags['addr:postcode'],
      city: tags['addr:city'] ?? nearest.tags.name,
      phone: tags.phone ?? tags['contact:phone'],
      web: webAddress(tags),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'de') || a.id.localeCompare(b.id));

const rows = places.map((place) => `    ${JSON.stringify(place)}`).join(',\n');
writeFileSync(
  OUT,
  `{\n  "asOf": "${new Date().toISOString().slice(0, 10)}",\n  "places": [\n${rows}\n  ]\n}\n`,
);
console.log(`${places.length} places written`);
