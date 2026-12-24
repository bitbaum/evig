'use client';

/**
 * LeafletMap Inner Component
 *
 * The actual Leaflet map implementation. Must be loaded with ssr: false
 * because Leaflet requires the `window` object.
 *
 * Use LeafletMap.tsx (the dynamic wrapper) in your pages.
 */

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MAP_MARKER_ICONS, MAP_TILES, MAP_DEFAULTS } from '@/config/map';

// =============================================================================
// TYPES
// =============================================================================

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label: string;
  description?: string;
  /** `place` is a dot in the site's own colour, for a map with hundreds of them. */
  type: 'store' | 'helper' | 'place';
}

interface LeafletMapInnerProps {
  markers: MapMarker[];
  center?: [number, number];
  zoom?: number;
  highlightedMarkerId?: string | null;
  onSelect?: (id: string) => void;
  className?: string;
}

// =============================================================================
// CUSTOM ICONS — derived from MAP_MARKER_ICONS config
// =============================================================================

const storeIcon = new L.Icon(MAP_MARKER_ICONS.store);
const helperIcon = new L.Icon(MAP_MARKER_ICONS.helper);
const helperHighlightIcon = new L.Icon(MAP_MARKER_ICONS.helperHighlight);

/** Text, never markup: names and addresses come from people and open data. */
function popupFor(marker: MapMarker): HTMLElement {
  const box = document.createElement('div');
  const name = box.appendChild(document.createElement('p'));
  name.className = 'text-sm font-semibold';
  name.textContent = marker.label;
  if (marker.description) {
    const more = box.appendChild(document.createElement('p'));
    more.className = 'mt-1 text-sm';
    more.textContent = marker.description;
  }
  return box;
}

// =============================================================================
// COMPONENT — uses vanilla Leaflet API to avoid react-leaflet StrictMode issues
// =============================================================================

export default function LeafletMapInner({
  markers,
  center,
  zoom = 10,
  highlightedMarkerId,
  onSelect,
  className = '',
}: LeafletMapInnerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<(L.Marker | L.CircleMarker)[]>([]);
  const [ready, setReady] = useState(false);

  const mapCenter: [number, number] = center || MAP_DEFAULTS.center;

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current).setView(mapCenter, zoom);

    L.tileLayer(MAP_TILES.osm.url, {
      attribution: MAP_TILES.osm.attribution,
    }).addTo(map);

    mapRef.current = map;
    setReady(true);

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update markers when data changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    // Clear old markers
    for (const m of markersRef.current) {
      m.remove();
    }
    markersRef.current = [];

    if (markers.length === 0) return;

    // Add new markers
    for (const marker of markers) {
      let icon = marker.type === 'store' ? storeIcon : helperIcon;
      if (marker.type === 'helper' && highlightedMarkerId === marker.id) {
        icon = helperHighlightIcon;
      }

      const leafletMarker = (
        marker.type === 'place'
          ? L.circleMarker([marker.lat, marker.lng], { radius: 7, className: 'map-place' })
          : L.marker([marker.lat, marker.lng], { icon })
      ).addTo(map);
      leafletMarker.bindPopup(popupFor(marker));
      if (onSelect) leafletMarker.on('click', () => onSelect(marker.id));

      markersRef.current.push(leafletMarker);
    }

    // Fit bounds
    if (markers.length === 1) {
      map.setView([markers[0].lat, markers[0].lng], 13);
    } else {
      const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng]));
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [markers, highlightedMarkerId, onSelect, ready]);

  return (
    <div
      ref={containerRef}
      className={`w-full min-h-[400px] rounded-lg ${className}`}
      style={{ height: '100%' }}
    />
  );
}
