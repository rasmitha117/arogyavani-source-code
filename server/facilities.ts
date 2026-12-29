import { DEFAULT_CENTER, VERIFIED_FACILITIES } from '../src/data/facilities.js';
import type { FacilitiesApiResponse, Facility } from '../src/types/index.js';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

function classifyOsmType(tags: Record<string, string>): Facility['type'] {
  const name = (tags.name || '').toLowerCase();
  if (name.includes('jan aushadhi') || tags.amenity === 'pharmacy') {
    return 'Jan Aushadhi';
  }
  if (name.includes('community health') || name.includes('chc')) {
    return 'CHC';
  }
  if (name.includes('urban primary') || name.includes('uphc')) {
    return 'UPHC';
  }
  if (name.includes('primary health') || name.includes('phc') || tags.amenity === 'clinic') {
    return 'PHC';
  }
  return 'Govt Hospital';
}

export async function getNearbyFacilities(
  lat?: number,
  lon?: number,
  radius = 15000
): Promise<FacilitiesApiResponse> {
  if (
    lat === undefined ||
    lon === undefined ||
    Number.isNaN(lat) ||
    Number.isNaN(lon)
  ) {
    return {
      facilities: VERIFIED_FACILITIES,
      source: 'Verified AP/IN Directory (Share location for live nearby OpenStreetMap hospitals)',
      usingLiveLocation: false,
      center: DEFAULT_CENTER,
    };
  }

  const overpassUrl =
    process.env.OVERPASS_API_URL || 'https://overpass-api.de/api/interpreter';

  const query = `
    [out:json][timeout:12];
    (
      node["amenity"="hospital"](around:${radius},${lat},${lon});
      way["amenity"="hospital"](around:${radius},${lat},${lon});
      node["amenity"="clinic"](around:${radius},${lat},${lon});
      node["amenity"="pharmacy"]["name"~"Jan Aushadhi",i](around:${radius},${lat},${lon});
    );
    out center 20;
  `;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(overpassUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`Overpass status ${res.status}`);
    }

    const json = (await res.json()) as {
      elements?: Array<{
        id: number;
        lat?: number;
        lon?: number;
        center?: { lat: number; lon: number };
        tags?: Record<string, string>;
      }>;
    };

    const mapped: Facility[] = (json.elements || [])
      .map((el) => {
        const fLat = el.lat ?? el.center?.lat;
        const fLon = el.lon ?? el.center?.lon;
        const tags = el.tags || {};
        if (!fLat || !fLon || !tags.name) return null;

        const addressParts = [
          tags['addr:street'],
          tags['addr:suburb'],
          tags['addr:city'],
          tags['addr:district'],
          tags['addr:state'],
        ].filter(Boolean);

        return {
          id: `osm-${el.id}`,
          name: tags.name,
          nameTe: tags['name:te'],
          type: classifyOsmType(tags),
          distanceKm: haversineKm(lat, lon, fLat, fLon),
          lat: fLat,
          lon: fLon,
          address: addressParts.length
            ? addressParts.join(', ')
            : 'OpenStreetMap verified healthcare location',
          timings: tags.opening_hours || 'Call 104 or facility to confirm OPD timings',
          phone: tags.phone || tags['contact:phone'] || '104',
          services:
            tags.emergency === 'yes'
              ? ['Emergency Care', 'OPD Consultation']
              : ['OPD Consultation', 'Primary Care'],
          source: 'Live OpenStreetMap',
        } satisfies Facility;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 12);

    if (mapped.length === 0) {
      return {
        facilities: VERIFIED_FACILITIES.map((f) => ({
          ...f,
          distanceKm: haversineKm(lat, lon, f.lat, f.lon),
        })).sort((a, b) => a.distanceKm - b.distanceKm),
        source: 'OpenStreetMap returned no tagged matches — showing cached verified locations',
        usingLiveLocation: true,
        center: { lat, lon },
      };
    }

    return {
      facilities: mapped,
      source: 'Live OpenStreetMap nearby healthcare directory',
      usingLiveLocation: true,
      center: { lat, lon },
    };
  } catch {
    return {
      facilities: VERIFIED_FACILITIES.map((f) => ({
        ...f,
        distanceKm: haversineKm(lat, lon, f.lat, f.lon),
      })).sort((a, b) => a.distanceKm - b.distanceKm),
      source: 'OpenStreetMap busy — showing cached verified locations',
      usingLiveLocation: true,
      center: { lat, lon },
    };
  }
}
