import { Hospital } from '../types';
import { authorizedFetch } from './authService';

export interface HospitalSearchResult {
  hospitals: Hospital[];
  coords: { lat: number; lon: number };
  resolvedLocation: string;
  source: string;
}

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
          msg = 'Location permission was denied. Please allow location access or search by area, city, or pincode.';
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
];

export async function fetchNearbyHospitals(params: {
  lat?: number;
  lon?: number;
  query?: string;
}): Promise<HospitalSearchResult> {
  const response = await authorizedFetch('/api/hospitals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = (await response.json().catch(() => null)) as
    | (HospitalSearchResult & { ok?: boolean; error?: string; notFound?: boolean })
    | null;

  if (!response.ok || !data?.ok) {
    if (response.status === 404 && data?.error) {
      throw new Error(data.error);
    }
    if (typeof params.lat === 'number' && typeof params.lon === 'number') {
      const lat = params.lat;
      const lon = params.lon;
      return {
        coords: { lat, lon },
        resolvedLocation: params.query || `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
        source: 'curated',
        hospitals: CURATED_HOSPITALS.map(h => ({
          ...h,
          distanceKm: h.lat && h.lon ? calculateDistanceKm(lat, lon, h.lat, h.lon) : 5.0,
        })).sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0)),
      };
    }
    throw new Error(data?.error || 'Could not search hospitals for this area or pincode.');
  }

  return {
    hospitals: data.hospitals || [],
    coords: data.coords,
    resolvedLocation: data.resolvedLocation || params.query || '',
    source: data.source || 'openstreetmap',
  };
}
