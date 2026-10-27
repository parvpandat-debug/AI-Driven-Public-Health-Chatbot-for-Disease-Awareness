import { Hospital } from '../types';
import { isGeminiConfigured } from './aiService';

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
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

export async function getUserCoordinates(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      error => {
        let msg = 'Failed to retrieve location.';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'Location permission was denied. Please allow location access or search by city name.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          msg = 'Location information is unavailable.';
        } else if (error.code === error.TIMEOUT) {
          msg = 'Location request timed out.';
        }
        reject(new Error(msg));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  });
}

const CURATED_HOSPITALS: Hospital[] = [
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

export async function fetchNearbyHospitals(
  lat: number,
  lon: number,
  locationLabel?: string
): Promise<Hospital[]> {
  // If Gemini API is configured, use it for real-time facility intelligence
  if (isGeminiConfigured()) {
    try {
      const apiKey =
        import.meta.env.VITE_GEMINI_API_KEY ||
        import.meta.env.VITE_XAI_API_KEY ||
        '';
      const isLocal = import.meta.env.DEV;
      const API_URL = isLocal
        ? '/api/gemini/v1beta/openai/chat/completions'
        : 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';

      const queryText = locationLabel
        ? `Location: ${locationLabel} (Coordinates: ${lat}, ${lon})`
        : `Coordinates: ${lat}, ${lon}`;

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gemini-2.5-flash',
          messages: [
            {
              role: 'system',
              content:
                'You are a certified healthcare facility locator. Given coordinates or location, return a JSON array of 5 to 7 real nearby multi-specialty, government, and private hospitals with 24/7 emergency care. Schema: [{"name":"string", "type":"Government"|"Private"|"Multispecialty", "address":"string", "emergencyPhone":"string", "hasEmergency":true, "lat":number, "lon":number, "open24x7":true}]. Return ONLY valid JSON array without markdown formatting.',
            },
            {
              role: 'user',
              content: queryText,
            },
          ],
          temperature: 0.1,
          max_tokens: 1000,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content?.trim() || '';
        const cleanJson = content.replace(/^```json/i, '').replace(/```$/i, '').trim();
        const parsed: any[] = JSON.parse(cleanJson);

        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item, idx) => {
            const hLat = typeof item.lat === 'number' ? item.lat : lat + (Math.random() - 0.5) * 0.05;
            const hLon = typeof item.lon === 'number' ? item.lon : lon + (Math.random() - 0.5) * 0.05;
            const dist = calculateDistanceKm(lat, lon, hLat, hLon);

            return {
              id: `gemini-h-${idx}-${Date.now()}`,
              name: item.name || 'Healthcare Facility',
              type: item.type || 'Multispecialty',
              address: item.address || 'Address provided upon contact',
              emergencyPhone: item.emergencyPhone || '108 / 112',
              hasEmergency: item.hasEmergency !== false,
              lat: hLat,
              lon: hLon,
              distanceKm: dist,
              open24x7: item.open24x7 !== false,
            };
          }).sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
        }
      }
    } catch (err) {
      console.warn('[HospitalService] Gemini locator query fallback:', err);
    }
  }

  // Fallback: Calculate distance from curated hospitals and return closest ones
  return CURATED_HOSPITALS.map(h => {
    const dist = (h.lat && h.lon) ? calculateDistanceKm(lat, lon, h.lat, h.lon) : 5.0;
    return {
      ...h,
      distanceKm: dist,
    };
  }).sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0)).slice(0, 6);
}
