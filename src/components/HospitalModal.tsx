import { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Building2,
  Navigation,
  PhoneCall,
  Search,
  Locate,
  AlertCircle,
  ExternalLink,
  ShieldAlert,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Hospital, Language } from '../types';
import { translations } from '../i18n/translations';
import { getUserCoordinates, fetchNearbyHospitals } from '../services/hospitalService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onAskAboutHospital?: (hospitalName: string) => void;
}

export default function HospitalModal({ isOpen, onClose, language, onAskAboutHospital }: Props) {
  const t = translations[language];

  const [loading, setLoading] = useState(false);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [filter, setFilter] = useState<'all' | 'emergency' | 'govt' | 'private'>('all');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchCity, setSearchCity] = useState('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lon: number } | null>(null);

  useEffect(() => {
    if (isOpen && hospitals.length === 0) {
      handleDetectLocation();
    }
  }, [isOpen]);

  async function handleDetectLocation() {
    setLoading(true);
    setErrorMessage(null);
    setStatusMessage(t.detectingLocation);

    try {
      const coords = await getUserCoordinates();
      setUserCoords(coords);
      setStatusMessage(`Coordinates: ${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}`);
      const result = await fetchNearbyHospitals({ lat: coords.lat, lon: coords.lon });
      setUserCoords(result.coords);
      setHospitals(result.hospitals);
      setStatusMessage(
        `Showing ${result.hospitals.length} facilities near ${result.resolvedLocation || `${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}`}`
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t.locationPermissionDenied;
      setErrorMessage(message);
      const defaultCoords = { lat: 28.6139, lon: 77.2090 };
      setUserCoords(defaultCoords);
      try {
        const fallbackResult = await fetchNearbyHospitals({ lat: defaultCoords.lat, lon: defaultCoords.lon });
        setHospitals(fallbackResult.hospitals);
      } catch {
        setHospitals([]);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCitySearch(e: React.FormEvent) {
    e.preventDefault();
    const query = searchCity.trim();
    if (!query) return;

    setLoading(true);
    setErrorMessage(null);
    setStatusMessage(`Locating "${query}" and nearby hospitals...`);

    try {
      const result = await fetchNearbyHospitals({ query });
      setUserCoords(result.coords);
      setHospitals(result.hospitals);
      setStatusMessage(`Showing ${result.hospitals.length} facilities near ${result.resolvedLocation}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Could not fetch hospitals for this area or pincode.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  const filteredHospitals = hospitals.filter(h => {
    if (filter === 'emergency') return h.hasEmergency || h.open24x7;
    if (filter === 'govt') return h.type.toLowerCase().includes('government');
    if (filter === 'private') return h.type.toLowerCase().includes('private');
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-100 w-full max-w-3xl max-h-[92dvh] sm:max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-emerald-800 text-white px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-teal-100">
              <Building2 size={22} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold leading-tight flex items-center gap-2">
                {t.hospitalModalTitle}
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] uppercase font-semibold bg-emerald-400/20 text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-400/30">
                  <Sparkles size={10} /> Live GPS
                </span>
              </h2>
              <p className="text-xs text-teal-200 mt-0.5">{t.hospitalModalSubtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Emergency quick bar */}
        <div className="bg-rose-50 border-b border-rose-100 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2 text-rose-800 font-semibold">
            <ShieldAlert size={16} className="text-rose-600 shrink-0" />
            <span>{t.emergencyHelplines}:</span>
          </div>
          <div className="flex items-center gap-3 font-medium">
            <a
              href="tel:112"
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors shadow-sm font-bold"
            >
              <PhoneCall size={12} /> 112 (National)
            </a>
            <a
              href="tel:108"
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors shadow-sm font-bold"
            >
              <PhoneCall size={12} /> 108 (Ambulance)
            </a>
            <a
              href="tel:14416"
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors shadow-sm font-bold"
            >
              <PhoneCall size={12} /> 14416 (Tele-MANAS)
            </a>
          </div>
        </div>

        {/* Location & Search Controls */}
        <div className="p-4 bg-slate-50 border-b border-slate-200/80 space-y-3 shrink-0">
          <div className="flex flex-col sm:flex-row items-stretch gap-2">
            <button
              onClick={handleDetectLocation}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white text-xs font-semibold rounded-xl transition-all shadow-sm active:scale-95 shrink-0"
            >
              <Locate size={15} className={loading ? 'animate-spin' : ''} />
              {t.detectLocationBtn}
            </button>

            <form onSubmit={handleCitySearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchCity}
                  onChange={e => setSearchCity(e.target.value)}
                  placeholder={t.searchCityPlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-base sm:text-xs bg-white border border-slate-200 rounded-xl focus:border-teal-500 focus:outline-none transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !searchCity.trim()}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 disabled:bg-slate-200 text-white text-xs font-medium rounded-xl transition-colors shrink-0"
              >
                {t.searchBtn}
              </button>
            </form>
          </div>

          {/* Status / Error feedback */}
          {errorMessage && (
            <div className="flex items-start gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
              <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && !errorMessage && (
            <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {statusMessage}
            </p>
          )}

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === 'all'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t.filterAll}
            </button>
            <button
              onClick={() => setFilter('emergency')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === 'emergency'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t.filterEmergency}
            </button>
            <button
              onClick={() => setFilter('govt')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === 'govt'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t.filterGovernment}
            </button>
            <button
              onClick={() => setFilter('private')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === 'private'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t.filterPrivate}
            </button>

            {userCoords && (
              <a
                href={`https://www.google.com/maps/search/hospitals+near+me/@${userCoords.lat},${userCoords.lon},14z`}
                target="_blank"
                rel="noreferrer"
                className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200 hover:bg-teal-100 transition-colors shrink-0"
              >
                <ExternalLink size={11} /> {t.openGoogleMaps}
              </a>
            )}
          </div>
        </div>

        {/* Hospital Cards List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-3">
              <div className="w-9 h-9 border-3 border-teal-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-medium text-slate-600">{t.detectingLocation}</p>
            </div>
          ) : filteredHospitals.length === 0 ? (
            <div className="py-10 text-center text-slate-400 text-xs">
              <Building2 size={32} className="mx-auto text-slate-300 mb-2" />
              <p>{t.noHospitalsFound}</p>
            </div>
          ) : (
            filteredHospitals.map(h => {
              const googleMapsDirectionsUrl =
                typeof h.lat === 'number' && typeof h.lon === 'number'
                  ? `https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lon}`
                  : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${h.name}, ${h.address}`)}`;

              return (
                <div
                  key={h.id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-4 hover:border-teal-300 hover:shadow-md transition-all group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                          {h.name}
                        </h3>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            h.type.toLowerCase().includes('government')
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {h.type}
                        </span>
                        {h.open24x7 && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-full">
                            <Clock size={10} /> {t.open24x7Badge}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 leading-relaxed flex items-start gap-1.5 mt-1">
                        <MapPin size={13} className="text-slate-400 shrink-0 mt-0.5" />
                        <span>{h.address}</span>
                      </p>
                    </div>

                    {typeof h.distanceKm === 'number' && (
                      <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-xl border border-teal-100">
                          <Navigation size={11} className="text-teal-600" />
                          {h.distanceKm} km {t.distanceAway}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {h.emergencyPhone && (
                        <a
                          href={`tel:${h.emergencyPhone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-xl text-xs font-semibold transition-colors"
                        >
                          <PhoneCall size={12} />
                          {h.emergencyPhone}
                        </a>
                      )}
                      {onAskAboutHospital && (
                        <button
                          onClick={() => {
                            onAskAboutHospital(`${t.askingAIAboutHospital} ${h.name}`);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium transition-colors"
                        >
                          <Sparkles size={11} className="text-teal-600" />
                          Ask AI
                        </button>
                      )}
                    </div>

                    <a
                      href={googleMapsDirectionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold transition-colors shadow-sm ml-auto"
                    >
                      <Navigation size={12} />
                      {t.getDirections}
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <p className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
            Showing accurate facilities & emergency contacts
          </p>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
