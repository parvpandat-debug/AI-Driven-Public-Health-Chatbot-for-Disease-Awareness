const OSM_HEADERS = {
  'User-Agent': 'PublicHealthShield/2.0 (public-health-disease-awareness)',
  'Accept': 'application/json',
  'Accept-Language': 'en',
};

const OVERPASS_ENDPOINTS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

const CURATED_HOSPITALS = [
  {
    id: 'h-del-1',
    name: 'All India Institute of Medical Sciences (AIIMS)',
    type: 'Government',
    address: 'Sri Aurobindo Marg, Ansari Nagar, New Delhi, Delhi 110029',
    emergencyPhone: '011-26588500',
    hasEmergency: true,
    lat: 28.5672,
    lon: 77.2100,
    open24x7: true,
  },
  {
    id: 'h-del-2',
    name: 'Dr. Ram Manohar Lohia (RML) Hospital',
    type: 'Government',
    address: 'Baba Kharak Singh Rd, Connaught Place, New Delhi 110001',
    emergencyPhone: '011-23404040',
    hasEmergency: true,
    lat: 28.6256,
    lon: 77.2066,
    open24x7: true,
  },
  {
    id: 'h-del-3',
    name: 'Sir Ganga Ram Hospital',
    type: 'Private',
    address: 'Rajinder Nagar, New Delhi 110060',
    emergencyPhone: '011-25750000',
    hasEmergency: true,
    lat: 28.6377,
    lon: 77.1793,
    open24x7: true,
  },
  {
    id: 'h-del-4',
    name: 'Safdarjung Hospital',
    type: 'Government',
    address: 'Ansari Nagar East, Ring Road, New Delhi 110029',
    emergencyPhone: '011-26165060',
    hasEmergency: true,
    lat: 28.5683,
    lon: 77.2095,
    open24x7: true,
  },
  {
    id: 'h-mum-1',
    name: 'KEM Hospital (King Edward Memorial)',
    type: 'Government',
    address: 'Acharya Donde Marg, Parel, Mumbai, Maharashtra 400012',
    emergencyPhone: '022-24107000',
    hasEmergency: true,
    lat: 19.0028,
    lon: 72.8427,
    open24x7: true,
  },
  {
    id: 'h-mum-2',
    name: 'Lilavati Hospital & Research Centre',
    type: 'Private',
    address: 'A-791, Bandra Reclamation, Bandra West, Mumbai 400050',
    emergencyPhone: '022-26751000',
    hasEmergency: true,
    lat: 19.0515,
    lon: 72.8291,
    open24x7: true,
  },
  {
    id: 'h-chn-1',
    name: 'Rajiv Gandhi Government General Hospital',
    type: 'Government',
    address: 'EVR Periyar Salai, Park Town, Chennai, Tamil Nadu 600003',
    emergencyPhone: '044-25305000',
    hasEmergency: true,
    lat: 13.0817,
    lon: 80.2778,
    open24x7: true,
  },
  {
    id: 'h-chn-2',
    name: 'Apollo Hospitals Greams Road',
    type: 'Private',
    address: '21 Greams Lane, Thousand Lights, Chennai 600006',
    emergencyPhone: '044-28290200',
    hasEmergency: true,
    lat: 13.0569,
    lon: 80.2505,
    open24x7: true,
  },
  {
    id: 'h-hyd-1',
    name: 'Osmania General Hospital',
    type: 'Government',
    address: 'Afzal Gunj, Hyderabad, Telangana 500012',
    emergencyPhone: '040-24600121',
    hasEmergency: true,
    lat: 17.3770,
    lon: 78.4754,
    open24x7: true,
  },
  {
    id: 'h-hyd-2',
    name: 'Yashoda Hospitals Somajiguda',
    type: 'Private',
    address: 'Raj Bhavan Rd, Somajiguda, Hyderabad 500082',
    emergencyPhone: '040-45674567',
    hasEmergency: true,
    lat: 17.4243,
    lon: 78.4552,
    open24x7: true,
  },
  {
    id: 'h-blr-1',
    name: 'Victoria Hospital (Bangalore Medical College)',
    type: 'Government',
    address: 'Fort Road, Near City Market, Bengaluru, Karnataka 560002',
    emergencyPhone: '080-26701150',
    hasEmergency: true,
    lat: 12.9634,
    lon: 77.5756,
    open24x7: true,
  },
  {
    id: 'h-blr-2',
    name: 'Manipal Hospital Old Airport Road',
    type: 'Private',
    address: '98 HAL Old Airport Rd, Kodihalli, Bengaluru 560017',
    emergencyPhone: '080-25024444',
    hasEmergency: true,
    lat: 12.9582,
    lon: 77.6493,
    open24x7: true,
  },
];

export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 6500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('json') && !contentType.includes('javascript')) {
      const text = await res.text();
      if (!text.trim().startsWith('{') && !text.trim().startsWith('[')) {
        return null;
      }
      return JSON.parse(text);
    }
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function formatShortLocation(displayName) {
  if (!displayName || typeof displayName !== 'string') return '';
  const parts = displayName
    .split(',')
    .map(p => p.trim())
    .filter(Boolean);
  return parts.slice(0, 4).join(', ');
}

async function nominatimSearch(params) {
  const search = new URLSearchParams({
    format: 'jsonv2',
    limit: '1',
    addressdetails: '1',
    ...params,
  });
  const data = await fetchJsonWithTimeout(
    `https://nominatim.openstreetmap.org/search?${search.toString()}`,
    { headers: OSM_HEADERS },
    6000
  );
  if (!Array.isArray(data) || data.length === 0) return null;
  const first = data[0];
  const lat = Number(first.lat);
  const lon = Number(first.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return {
    lat,
    lon,
    displayName: formatShortLocation(first.display_name),
  };
}

async function resolveIndianPincodeViaPostalApi(pincode) {
  const data = await fetchJsonWithTimeout(
    `https://api.postalpincode.in/pincode/${encodeURIComponent(pincode)}`,
    { headers: { Accept: 'application/json' } },
    5000
  );
  const entry = Array.isArray(data) ? data[0] : null;
  const office = entry?.Status === 'Success' && Array.isArray(entry.PostOffice) ? entry.PostOffice[0] : null;
  if (!office) return null;

  const locality = office.Block && office.Block !== 'NA' ? office.Block : office.Name;
  const queries = [
    `${locality}, ${office.District}, ${office.State}, India`,
    `${office.District}, ${office.State}, India`,
  ];

  for (const q of queries) {
    const geo = await nominatimSearch({ q });
    if (geo) {
      return {
        ...geo,
        displayName: `${pincode}, ${locality}, ${office.District}, ${office.State}`,
      };
    }
  }
  return null;
}

export async function geocodeAreaOrPincode(rawQuery) {
  const query = String(rawQuery || '').trim();
  if (!query) return null;

  const pureIndianPincode = /^\d{6}$/.test(query);
  if (pureIndianPincode) {
    const byPostal = await nominatimSearch({ postalcode: query, countrycodes: 'in' });
    if (byPostal) return byPostal;

    const byIndiaQuery = await nominatimSearch({ q: `${query}, India` });
    if (byIndiaQuery) return byIndiaQuery;

    const byPostalApi = await resolveIndianPincodeViaPostalApi(query);
    if (byPostalApi) return byPostalApi;
  }

  // Try general area/city/pincode query (prefer India if pincode or common query, fallback global)
  const direct = await nominatimSearch({ q: query });
  if (direct) return direct;

  const pinMatch = query.match(/\b(\d{6})\b/);
  if (pinMatch) {
    const byPin = await nominatimSearch({ postalcode: pinMatch[1], countrycodes: 'in' });
    if (byPin) return byPin;
    const byPostalApi = await resolveIndianPincodeViaPostalApi(pinMatch[1]);
    if (byPostalApi) return byPostalApi;
  }

  return null;
}

export async function reverseGeocodeArea(lat, lon) {
  const data = await fetchJsonWithTimeout(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&zoom=14`,
    { headers: OSM_HEADERS },
    3500
  );
  if (!data || typeof data !== 'object') return null;
  const addr = data.address || {};
  const parts = [
    addr.suburb || addr.neighbourhood || addr.city_district || addr.town || addr.village,
    addr.city || addr.state_district || addr.county,
    addr.postcode,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : formatShortLocation(data.display_name);
}

function classifyHospitalType(name, tags = {}) {
  const lower = `${name} ${tags['operator:type'] || ''} ${tags.operator || ''}`.toLowerCase();
  if (
    tags['operator:type'] === 'government' ||
    tags['operator:type'] === 'public' ||
    /\b(govt|government|civil hospital|district hospital|medical college|aiims|phc|chc|esi|esic|municipal|corporation|general hospital|sarkari|taluka)\b/.test(
      lower
    )
  ) {
    return 'Government';
  }
  if (tags.amenity === 'clinic' && !/\bhospital\b/.test(lower)) {
    return 'Clinic';
  }
  if (/\b(multispecialty|multi-specialty|multispeciality|super\s?specialty|institute|medical centre|medical center)\b/.test(lower)) {
    return 'Multispecialty';
  }
  return 'Private';
}

function buildOsmAddress(tags = {}, fallbackArea = '') {
  if (tags['addr:full']) {
    return tags['addr:full'];
  }
  const parts = [
    [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' '),
    tags['addr:suburb'] || tags['addr:neighbourhood'] || tags['addr:locality'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:district'],
    tags['addr:state'],
    tags['addr:postcode'],
  ]
    .map(p => (typeof p === 'string' ? p.trim() : ''))
    .filter(Boolean);

  if (parts.length > 0) {
    return parts.join(', ');
  }
  return fallbackArea || 'Verified OpenStreetMap location';
}

function normalizePhone(tags = {}) {
  const raw = tags['contact:phone'] || tags.phone || tags['emergency:phone'] || tags['contact:mobile'] || '';
  if (!raw) return undefined;
  return String(raw).split(';')[0].trim();
}

function deduplicateAndSortHospitals(items, originLat, originLon) {
  const seen = [];
  const sorted = [...items].sort((a, b) => {
    const aClinic = a.type === 'Clinic' ? 1 : 0;
    const bClinic = b.type === 'Clinic' ? 1 : 0;
    if (aClinic !== bClinic && (a.distanceKm ?? 99) <= 8 && (b.distanceKm ?? 99) <= 8) {
      return aClinic - bClinic;
    }
    return (a.distanceKm ?? 0) - (b.distanceKm ?? 0);
  });

  for (const item of sorted) {
    const normName = item.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const duplicate = seen.some(existing => {
      const existingNorm = existing.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const sameName = normName === existingNorm || (normName.length > 8 && existingNorm.includes(normName));
      if (!sameName) return false;
      if (existing.lat && existing.lon && item.lat && item.lon) {
        return calculateDistanceKm(existing.lat, existing.lon, item.lat, item.lon) < 0.8;
      }
      return true;
    });
    if (!duplicate) {
      seen.push({
        ...item,
        distanceKm:
          typeof item.lat === 'number' && typeof item.lon === 'number'
            ? calculateDistanceKm(originLat, originLon, item.lat, item.lon)
            : item.distanceKm,
      });
    }
  }

  return seen.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0)).slice(0, 15);
}

async function queryOverpass(lat, lon, radiusMeters, fallbackArea) {
  const query = `[out:json][timeout:8];(nwr["amenity"="hospital"](around:${radiusMeters},${lat},${lon});nwr["healthcare"="hospital"](around:${radiusMeters},${lat},${lon});nwr["amenity"="clinic"](around:${radiusMeters},${lat},${lon}););out center 30;`;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const data = await fetchJsonWithTimeout(
      endpoint,
      {
        method: 'POST',
        headers: {
          ...OSM_HEADERS,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `data=${encodeURIComponent(query)}`,
      },
      7000
    );

    if (!data || !Array.isArray(data.elements)) {
      continue;
    }

    const mapped = [];
    for (const el of data.elements) {
      const tags = el.tags || {};
      const name = (tags.name || tags['name:en'] || tags.operator || '').trim();
      const hLat = typeof el.lat === 'number' ? el.lat : el.center?.lat;
      const hLon = typeof el.lon === 'number' ? el.lon : el.center?.lon;
      if (!name || typeof hLat !== 'number' || typeof hLon !== 'number') {
        continue;
      }

      const type = classifyHospitalType(name, tags);
      const is24x7 =
        tags.opening_hours === '24/7' ||
        tags.emergency === 'yes' ||
        type === 'Government' ||
        type === 'Multispecialty';

      mapped.push({
        id: `osm-${el.type}-${el.id}`,
        name,
        type,
        address: buildOsmAddress(tags, fallbackArea),
        emergencyPhone: normalizePhone(tags),
        hasEmergency: tags.emergency !== 'no',
        lat: hLat,
        lon: hLon,
        distanceKm: calculateDistanceKm(lat, lon, hLat, hLon),
        open24x7: is24x7,
      });
    }

    if (mapped.length > 0) {
      return mapped;
    }
  }

  return [];
}

async function queryNominatimHospitals(lat, lon, fallbackArea) {
  const deltaLat = 0.065; // ~7.2 km
  const deltaLon = 0.065;
  const viewbox = `${lon - deltaLon},${lat + deltaLat},${lon + deltaLon},${lat - deltaLat}`;
  const search = new URLSearchParams({
    format: 'jsonv2',
    q: 'hospital',
    viewbox,
    bounded: '1',
    limit: '15',
    addressdetails: '1',
    extratags: '1',
  });

  const data = await fetchJsonWithTimeout(
    `https://nominatim.openstreetmap.org/search?${search.toString()}`,
    { headers: OSM_HEADERS },
    6000
  );

  if (!Array.isArray(data)) return [];

  const mapped = [];
  for (const item of data) {
    const hLat = Number(item.lat);
    const hLon = Number(item.lon);
    if (!Number.isFinite(hLat) || !Number.isFinite(hLon)) continue;

    const name = (item.name || item.display_name?.split(',')[0] || '').trim();
    if (!name) continue;

    const tags = {
      ...(item.extratags || {}),
      amenity: item.type === 'clinic' ? 'clinic' : 'hospital',
    };
    const type = classifyHospitalType(name, tags);
    const addr = item.display_name ? formatShortLocation(item.display_name) : fallbackArea;

    mapped.push({
      id: `nom-${item.place_id}`,
      name,
      type,
      address: addr || fallbackArea || 'Verified OpenStreetMap location',
      emergencyPhone: normalizePhone(tags),
      hasEmergency: tags.emergency !== 'no',
      lat: hLat,
      lon: hLon,
      distanceKm: calculateDistanceKm(lat, lon, hLat, hLon),
      open24x7: tags.opening_hours === '24/7' || type !== 'Clinic',
    });
  }

  return mapped;
}

async function queryGeminiHospitals(lat, lon, locationLabel, geminiConfig) {
  if (!geminiConfig?.configured || !geminiConfig?.apiKey) return [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  const model = geminiConfig.model || 'gemini-2.5-flash';
  try {
    const generationConfig = {
      temperature: 0.1,
      maxOutputTokens: 1000,
    };
    if (model.includes('2.5')) {
      generationConfig.thinkingConfig = { thinkingBudget: 0 };
    }
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': geminiConfig.apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: 'You are a healthcare facility locator. Return ONLY a valid JSON array (no markdown) of 6 real hospitals closest to the given area/coordinates. Schema: [{"name":"string","type":"Government"|"Private"|"Multispecialty","address":"string","emergencyPhone":"string","hasEmergency":true,"lat":number,"lon":number,"open24x7":true}].',
              },
            ],
          },
          contents: [{ role: 'user', parts: [{ text: `Area: ${locationLabel || 'Nearby'} (Coordinates: ${lat}, ${lon})` }] }],
          generationConfig,
        }),
        signal: controller.signal,
      }
    );
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts;
    const content = Array.isArray(parts)
      ? parts.map(p => (typeof p?.text === 'string' ? p.text : '')).join('').trim()
      : '';
    const cleanJson = content.replace(/^```json/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleanJson);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(item => item && typeof item.name === 'string')
      .map((item, idx) => {
        const hLat = typeof item.lat === 'number' ? item.lat : lat;
        const hLon = typeof item.lon === 'number' ? item.lon : lon;
        return {
          id: `gemini-h-${idx}-${Date.now()}`,
          name: item.name,
          type: item.type || 'Multispecialty',
          address: item.address || locationLabel || 'Address available on map',
          emergencyPhone: item.emergencyPhone || '108 / 112',
          hasEmergency: item.hasEmergency !== false,
          lat: hLat,
          lon: hLon,
          distanceKm: calculateDistanceKm(lat, lon, hLat, hLon),
          open24x7: item.open24x7 !== false,
        };
      });
  } catch {
    clearTimeout(timer);
    return [];
  }
}

export async function findAccurateNearbyHospitals({ lat, lon, query, geminiConfig }) {
  let targetLat = typeof lat === 'number' && Number.isFinite(lat) ? lat : null;
  let targetLon = typeof lon === 'number' && Number.isFinite(lon) ? lon : null;
  let resolvedLocation = '';

  if (query && typeof query === 'string' && query.trim()) {
    const geocoded = await geocodeAreaOrPincode(query);
    if (!geocoded) {
      return {
        ok: false,
        notFound: true,
        error: `Could not locate "${query.trim()}". Try entering a clearer area name, city, or 6-digit pincode.`,
      };
    }
    targetLat = geocoded.lat;
    targetLon = geocoded.lon;
    resolvedLocation = geocoded.displayName || query.trim();
  }

  if (targetLat === null || targetLon === null) {
    return {
      ok: false,
      error: 'Please provide GPS coordinates or an area/pincode to search.',
    };
  }

  if (!resolvedLocation) {
    resolvedLocation = (await reverseGeocodeArea(targetLat, targetLon)) || `${targetLat.toFixed(4)}, ${targetLon.toFixed(4)}`;
  }

  // Run Overpass (5km) and Nominatim viewbox in parallel for speed & accuracy
  let [overpassHospitals, nominatimHospitals] = await Promise.all([
    queryOverpass(targetLat, targetLon, 5500, resolvedLocation),
    queryNominatimHospitals(targetLat, targetLon, resolvedLocation),
  ]);

  if (overpassHospitals.length < 3) {
    const widerOverpass = await queryOverpass(targetLat, targetLon, 14000, resolvedLocation);
    overpassHospitals = [...overpassHospitals, ...widerOverpass];
  }

  const combinedOsm = deduplicateAndSortHospitals(
    [...overpassHospitals, ...nominatimHospitals],
    targetLat,
    targetLon
  );

  if (combinedOsm.length > 0) {
    return {
      ok: true,
      coords: { lat: targetLat, lon: targetLon },
      resolvedLocation,
      source: 'openstreetmap',
      hospitals: combinedOsm,
    };
  }

  // Fallback to Gemini anchored at exact geocoded coordinates
  const geminiHospitals = await queryGeminiHospitals(targetLat, targetLon, resolvedLocation, geminiConfig);
  if (geminiHospitals.length > 0) {
    return {
      ok: true,
      coords: { lat: targetLat, lon: targetLon },
      resolvedLocation,
      source: 'gemini',
      hospitals: deduplicateAndSortHospitals(geminiHospitals, targetLat, targetLon),
    };
  }

  // Final curated fallback sorted by distance from the resolved coordinates
  const curated = CURATED_HOSPITALS.map(h => ({
    ...h,
    distanceKm: calculateDistanceKm(targetLat, targetLon, h.lat, h.lon),
  }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 6);

  return {
    ok: true,
    coords: { lat: targetLat, lon: targetLon },
    resolvedLocation,
    source: 'curated',
    hospitals: curated,
  };
}
