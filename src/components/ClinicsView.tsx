import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Bookmark,
  ExternalLink,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Plus,
  Search,
  Trash2,
  WifiOff,
} from 'lucide-react';
import {TranslationBundle} from '../i18n/translations';
import {SavedClinic} from '../types';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

interface UgandaRegion {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

const UGANDA_REGIONS: UgandaRegion[] = [
  {id: 'kampala', name: 'Kampala', lat: 0.3476, lng: 32.5825},
  {id: 'mbarara', name: 'Mbarara', lat: -0.6072, lng: 30.6545},
  {id: 'gulu', name: 'Gulu', lat: 2.7724, lng: 32.2881},
  {id: 'mbale', name: 'Mbale', lat: 1.0821, lng: 34.175},
  {id: 'lira', name: 'Lira', lat: 2.2499, lng: 32.8998},
  {id: 'jinja', name: 'Jinja', lat: 0.4479, lng: 33.2026},
  {id: 'arua', name: 'Arua', lat: 3.0201, lng: 30.9111},
  {id: 'masaka', name: 'Masaka', lat: -0.3338, lng: 31.7341},
  {id: 'fort-portal', name: 'Fort Portal', lat: 0.671, lng: 30.275},
  {id: 'soroti', name: 'Soroti', lat: 1.7146, lng: 33.6111},
];

interface LivePlaceResult {
  placeId: string;
  name: string;
  address: string;
  phone?: string;
  googleMapsUri?: string;
  lat: number;
  lng: number;
  businessStatus?: string;
}

interface MarkerWithRefProps {
  place: LivePlaceResult;
  isSelected: boolean;
  onSelect: (place: LivePlaceResult, marker: google.maps.marker.AdvancedMarkerElement) => void;
}

const FacilityMarker: React.FC<MarkerWithRefProps> = ({place, isSelected, onSelect}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{lat: place.lat, lng: place.lng}}
      title={place.name}
      zIndex={isSelected ? 1000 : 1}
      onClick={() => {
        if (marker) {
          onSelect(place, marker);
        }
      }}
    >
      <Pin
        background={isSelected ? '#0F4637' : '#145C48'}
        borderColor="#FFFFFF"
        glyphColor="#FFFFFF"
      />
    </AdvancedMarker>
  );
};

interface ExplorerProps {
  t: TranslationBundle;
  savedClinics: SavedClinic[];
  onSaveClinic: (clinic: SavedClinic) => void;
}

const UgandaMapExplorer: React.FC<ExplorerProps> = ({t, savedClinics, onSaveClinic}) => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');

  const [activeRegion, setActiveRegion] = useState<UgandaRegion>(UGANDA_REGIONS[0]);
  const [query, setQuery] = useState('HIV care clinic hospital');
  const [results, setResults] = useState<LivePlaceResult[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<LivePlaceResult | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const lastSearchKeyRef = useRef<string | null>(null);

  const runPlaceSearch = useCallback(
    async (textQuery: string, center: {lat: number; lng: number}, force = false) => {
      if (!placesLib) return;
      const key = `${textQuery}::${center.lat.toFixed(3)},${center.lng.toFixed(3)}`;
      if (!force && lastSearchKeyRef.current === key) return;
      lastSearchKeyRef.current = key;

      setIsSearching(true);
      setSearchError(null);
      setSelectedPlace(null);
      setSelectedMarker(null);

      try {
        const {places} = await placesLib.Place.searchByText({
          textQuery,
          fields: [
            'displayName',
            'location',
            'formattedAddress',
            'businessStatus',
            'googleMapsURI',
            'nationalPhoneNumber',
          ],
          locationBias: center,
          maxResultCount: 10,
          language: 'en',
          region: 'ug',
        });

        const mapped: LivePlaceResult[] = places
          .filter((p) => p.location != null)
          .map((p) => {
            const loc = p.location!;
            return {
              placeId: p.id,
              name: p.displayName ?? 'Healthcare Facility',
              address: p.formattedAddress ?? 'Uganda',
              phone: p.nationalPhoneNumber ?? undefined,
              googleMapsUri: p.googleMapsURI ?? undefined,
              lat: loc.lat(),
              lng: loc.lng(),
              businessStatus: p.businessStatus ?? undefined,
            };
          });

        setResults(mapped);

        if (map && mapped.length > 0) {
          const {LatLngBounds} = (await google.maps.importLibrary('core')) as google.maps.CoreLibrary;
          const bounds = new LatLngBounds();
          mapped.forEach((m) => bounds.extend({lat: m.lat, lng: m.lng}));
          map.fitBounds(bounds, 56);
        } else if (map) {
          map.panTo(center);
          map.setZoom(12);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setSearchError('Could not load live clinic locations right now. You can still access your saved offline clinics below.');
      } finally {
        setIsSearching(false);
      }
    },
    [placesLib, map]
  );

  // Initial search when placesLib becomes ready for Kampala
  useEffect(() => {
    if (!placesLib) return;
    void runPlaceSearch('HIV care clinic hospital in Kampala Uganda', {
      lat: activeRegion.lat,
      lng: activeRegion.lng,
    });
  }, [placesLib, activeRegion.lat, activeRegion.lng, runPlaceSearch]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim() || 'health centre hospital';
    const ugandaQuery = cleaned.toLowerCase().includes('uganda')
      ? cleaned
      : `${cleaned} in ${activeRegion.name}, Uganda`;
    void runPlaceSearch(ugandaQuery, {lat: activeRegion.lat, lng: activeRegion.lng}, true);
  };

  const handleRegionSelect = (region: UgandaRegion) => {
    setActiveRegion(region);
    if (map) {
      map.panTo({lat: region.lat, lng: region.lng});
      map.setZoom(12);
    }
    const baseQuery = query.trim() || 'health clinic hospital';
    void runPlaceSearch(`${baseQuery} in ${region.name}, Uganda`, {lat: region.lat, lng: region.lng}, true);
  };

  const handleNearMe = () => {
    if (!navigator.geolocation || !placesLib) {
      setSearchError('Location access is unavailable on this device. Choose a Uganda town above instead.');
      return;
    }
    setIsSearching(true);
    setSearchError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const center = {lat: pos.coords.latitude, lng: pos.coords.longitude};
        if (map) {
          map.panTo(center);
          map.setZoom(13);
        }
        try {
          const {places} = await placesLib.Place.searchNearby({
            fields: [
              'displayName',
              'location',
              'formattedAddress',
              'businessStatus',
              'googleMapsURI',
              'nationalPhoneNumber',
            ],
            locationRestriction: {
              center,
              radius: 25000,
            },
            includedPrimaryTypes: ['hospital', 'doctor'],
            maxResultCount: 10,
            rankPreference: placesLib.SearchNearbyRankPreference.DISTANCE,
            language: 'en',
            region: 'ug',
          });

          const mapped: LivePlaceResult[] = places
            .filter((p) => p.location != null)
            .map((p) => ({
              placeId: p.id,
              name: p.displayName ?? 'Healthcare Facility',
              address: p.formattedAddress ?? 'Uganda',
              phone: p.nationalPhoneNumber ?? undefined,
              googleMapsUri: p.googleMapsURI ?? undefined,
              lat: p.location!.lat(),
              lng: p.location!.lng(),
              businessStatus: p.businessStatus ?? undefined,
            }));

          setResults(mapped);
          if (map && mapped.length > 0) {
            const {LatLngBounds} = (await google.maps.importLibrary('core')) as google.maps.CoreLibrary;
            const bounds = new LatLngBounds();
            mapped.forEach((m) => bounds.extend({lat: m.lat, lng: m.lng}));
            map.fitBounds(bounds, 56);
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          if (
            msg.includes('RESOURCE_EXHAUSTED') ||
            msg.includes('OVER_QUERY_LIMIT') ||
            msg.includes('429')
          ) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          setSearchError('Unable to fetch nearby facilities. Try searching by district name.');
        } finally {
          setIsSearching(false);
        }
      },
      () => {
        setIsSearching(false);
        setSearchError('Location permission was declined. Select a Ugandan district above to search.');
      },
      {timeout: 10000}
    );
  };

  const isSaved = (placeId: string) => savedClinics.some((c) => c.placeId === placeId);

  const handleSaveLivePlace = (place: LivePlaceResult) => {
    if (isSaved(place.placeId)) return;
    onSaveClinic({
      id: `clinic-${place.placeId}`,
      placeId: place.placeId,
      name: place.name,
      address: place.address,
      district: activeRegion.name,
      phone: place.phone,
      googleMapsUri: place.googleMapsUri,
      savedAt: new Date().toISOString(),
      lat: place.lat,
      lng: place.lng,
    });
  };

  return (
    <div className="space-y-5">
      {/* Search & Regional Filter Toolbar */}
      <div className="rounded-3xl bg-white border border-[#DCE3DE] p-5 space-y-4">
        <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchClinicPlaceholder}
              className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white pl-10 pr-4 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
            />
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="submit"
              disabled={isSearching}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#145C48] text-white text-sm font-medium hover:bg-[#0F4637] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSearching ? 'Searching...' : t.searchButton}
            </button>
            <button
              type="button"
              onClick={handleNearMe}
              disabled={isSearching}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 bg-white text-[#13201B] text-sm font-medium inline-flex items-center gap-2 hover:bg-stone-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Navigation className="w-4 h-4 text-[#145C48] shrink-0" />
              <span>{t.nearMeButton}</span>
            </button>
          </div>
        </form>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {UGANDA_REGIONS.map((region) => (
            <button
              key={region.id}
              type="button"
              onClick={() => handleRegionSelect(region)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRegion.id === region.id
                  ? 'bg-[#145C48] border-[#145C48] text-white'
                  : 'bg-[#F3F6F4] border-[#DCE3DE] text-[#46564F] hover:text-[#13201B]'
              }`}
            >
              {region.name}
            </button>
          ))}
        </div>

        {searchError && (
          <p role="alert" className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
            {searchError}
          </p>
        )}
      </div>

      {/* Interactive Map + Results Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-[#DCE3DE] bg-[#E8EFEA] h-[380px] sm:h-[440px]">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={{lat: UGANDA_REGIONS[0].lat, lng: UGANDA_REGIONS[0].lng}}
            defaultZoom={11}
            gestureHandling="greedy"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{width: '100%', height: '100%'}}
          >
            {results.map((place) => (
              <FacilityMarker
                key={place.placeId}
                place={place}
                isSelected={selectedPlace?.placeId === place.placeId}
                onSelect={(p, marker) => {
                  setSelectedPlace(p);
                  setSelectedMarker(marker);
                }}
              />
            ))}

            {selectedPlace && selectedMarker && (
              <InfoWindow
                anchor={selectedMarker}
                onCloseClick={() => {
                  setSelectedPlace(null);
                  setSelectedMarker(null);
                }}
              >
                <div className="max-w-[240px] p-1 text-[#13201B]">
                  <div className="font-semibold text-sm">{selectedPlace.name}</div>
                  <div className="mt-1 text-xs text-stone-600">{selectedPlace.address}</div>
                  {selectedPlace.phone && (
                    <div className="mt-1 text-xs font-mono text-[#145C48]">{selectedPlace.phone}</div>
                  )}
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveLivePlace(selectedPlace)}
                      className="text-xs font-medium text-[#145C48] underline cursor-pointer"
                    >
                      {isSaved(selectedPlace.placeId) ? t.savedForOffline : t.saveOfflineClinic}
                    </button>
                    {selectedPlace.googleMapsUri && (
                      <a
                        href={selectedPlace.googleMapsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-stone-700 underline"
                      >
                        {t.openDirections}
                      </a>
                    )}
                  </div>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-white border border-[#DCE3DE] p-5 flex flex-col max-h-[440px] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <h2 className="text-base font-semibold text-[#13201B]">
              {activeRegion.name} · {results.length} found
            </h2>
          </div>

          {results.length === 0 && !isSearching ? (
            <div className="py-12 text-center text-sm text-[#46564F]">
              Search any Ugandan district or hospital name above to view verified facilities.
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {results.map((place) => {
                const alreadySaved = isSaved(place.placeId);
                return (
                  <div key={place.placeId} className="py-4 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlace(place);
                          if (map) {
                            map.panTo({lat: place.lat, lng: place.lng});
                            map.setZoom(14);
                          }
                        }}
                        className="text-left group cursor-pointer"
                      >
                        <div className="text-sm font-semibold text-[#13201B] group-hover:text-[#145C48] transition-colors">
                          {place.name}
                        </div>
                        <div className="mt-0.5 text-xs text-[#46564F]">{place.address}</div>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSaveLivePlace(place)}
                        disabled={alreadySaved}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          alreadySaved
                            ? 'bg-[#D9ECE3]/70 text-[#0F4637]'
                            : 'bg-[#F3F6F4] border border-stone-300 text-[#13201B] hover:bg-stone-100'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5 shrink-0" />
                        <span>{alreadySaved ? t.savedForOffline : t.saveOfflineClinic}</span>
                      </button>

                      {place.phone && (
                        <>
                          <a
                            href={`tel:${place.phone}`}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#F3F6F4] text-xs font-mono text-[#13201B] inline-flex items-center gap-1.5 hover:bg-stone-100 whitespace-nowrap shrink-0"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#145C48] shrink-0" />
                            <span>{place.phone}</span>
                          </a>
                          <a
                            href={`sms:${place.phone}?body=${encodeURIComponent('Hello, I am non-verbal and prefer text communication. Could you share clinic hours?')}`}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#E8EFEA] text-xs font-medium text-[#0F4637] inline-flex items-center gap-1.5 hover:bg-[#DCE3DE] whitespace-nowrap shrink-0"
                          >
                            <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                            <span>Text / SMS</span>
                          </a>
                        </>
                      )}

                      {place.googleMapsUri && (
                        <a
                          href={place.googleMapsUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#145C48] inline-flex items-center gap-1 hover:underline whitespace-nowrap shrink-0"
                        >
                          <span>{t.openDirections}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface ClinicsViewProps {
  isOnline: boolean;
  savedClinics: SavedClinic[];
  t: TranslationBundle;
  onSaveClinic: (clinic: SavedClinic) => void;
  onDeleteClinic: (id: string) => void;
}

export const ClinicsView: React.FC<ClinicsViewProps> = ({
  isOnline,
  savedClinics,
  t,
  onSaveClinic,
  onDeleteClinic,
}) => {
  const [showManualForm, setShowManualForm] = useState(false);
  const [name, setName] = useState('');
  const [district, setDistrict] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSaveClinic({
      id: `personal-${Date.now()}`,
      name: name.trim(),
      district: district.trim() || 'Rural District',
      address: address.trim() || 'Local Health Centre',
      phone: phone.trim() || undefined,
      notes: notes.trim() || undefined,
      isPersonalClinic: true,
      savedAt: new Date().toISOString(),
    });
    setName('');
    setDistrict('');
    setPhone('');
    setAddress('');
    setNotes('');
    setShowManualForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#13201B] text-balance">
            {t.clinicsHeading}
          </h1>
          <p className="mt-1.5 text-sm text-[#46564F] max-w-2xl leading-relaxed">
            {t.clinicsSubheading}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowManualForm((v) => !v)}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 bg-white text-[#13201B] text-sm font-medium inline-flex items-center gap-2 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#145C48] shrink-0" />
          <span>{t.addPersonalClinic}</span>
        </button>
      </div>

      {showManualForm && (
        <form
          onSubmit={handleManualSubmit}
          className="rounded-3xl bg-white border border-[#DCE3DE] p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                {t.clinicNameLabel}
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Kasese Health Centre III"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                {t.districtLabel}
              </span>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Kasese"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                {t.phoneLabel}
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+256 7XX XXX XXX"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm font-mono text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                {t.addressLabel}
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Sub-county / Trading Centre"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
            </label>

            <label className="block md:col-span-2">
              <span className="block text-xs font-medium text-[#46564F] mb-1.5">
                {t.notesLabel}
              </span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ART refill days (e.g. Tuesday & Thursday mornings)"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-[#13201B] focus:outline-none focus:ring-2 focus:ring-[#145C48]"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#145C48] text-white text-sm font-medium hover:bg-[#0F4637] transition-colors cursor-pointer"
            >
              {t.saveOfflineClinic}
            </button>
            <button
              type="button"
              onClick={() => setShowManualForm(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 bg-white text-[#46564F] text-sm font-medium hover:bg-stone-50 transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      {isOnline && MAPS_API_KEY ? (
        <APIProvider apiKey={MAPS_API_KEY} language="en" region="ug">
          <UgandaMapExplorer t={t} savedClinics={savedClinics} onSaveClinic={onSaveClinic} />
        </APIProvider>
      ) : (
        <div className="rounded-3xl bg-[#E8EFEA] border border-[#DCE3DE] p-6 flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-white text-[#145C48] flex items-center justify-center shrink-0">
            <WifiOff className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#13201B]">{t.offlineMapFallbackTitle}</h2>
            <p className="mt-1 text-sm text-[#46564F] leading-relaxed">
              {t.offlineMapFallbackDesc}
            </p>
          </div>
        </div>
      )}

      {/* Offline Saved Clinics Directory */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#13201B]">
          {t.savedForOffline} ({savedClinics.length})
        </h2>

        {savedClinics.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#DCE3DE] p-6 text-sm text-[#46564F]">
            {t.noClinicsSaved}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedClinics.map((clinic) => (
              <div
                key={clinic.id}
                className="rounded-2xl bg-white border border-[#DCE3DE] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#46564F]">
                        {clinic.district} · {clinic.isPersonalClinic ? 'Personal Rural Entry' : 'Saved Facility'}
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-[#13201B]">{clinic.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteClinic(clinic.id)}
                      aria-label={`Remove ${clinic.name}`}
                      className="min-h-[44px] min-w-[44px] rounded-xl text-stone-400 hover:bg-stone-100 hover:text-red-700 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="mt-1.5 text-sm text-[#46564F] flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-[#145C48] shrink-0 mt-0.5" />
                    <span>{clinic.address}</span>
                  </p>
                  {clinic.notes && (
                    <p className="mt-2 text-xs text-[#46564F] bg-[#F3F6F4] rounded-xl p-3">
                      {clinic.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-stone-100">
                  {clinic.phone && (
                    <>
                      <a
                        href={`tel:${clinic.phone}`}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#145C48] text-white text-xs font-mono inline-flex items-center gap-1.5 hover:bg-[#0F4637] transition-colors whitespace-nowrap shrink-0"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span>{clinic.phone}</span>
                      </a>
                      <a
                        href={`sms:${clinic.phone}?body=${encodeURIComponent('Hello, I am non-verbal and prefer text messaging regarding my clinic check-in.')}`}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#E8EFEA] border border-[#DCE3DE] text-[#0F4637] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#DCE3DE] transition-colors whitespace-nowrap shrink-0"
                      >
                        <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                        <span>Text / SMS</span>
                      </a>
                    </>
                  )}
                  {clinic.googleMapsUri && (
                    <a
                      href={clinic.googleMapsUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-[#13201B] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{t.openDirections}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
