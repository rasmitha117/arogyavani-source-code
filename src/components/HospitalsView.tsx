import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  LocateFixed,
  Search,
  MapPin,
  PhoneCall,
  Volume2,
  Square,
  Navigation,
  Clock,
  Loader2,
} from 'lucide-react';
import { DEFAULT_CENTER, VERIFIED_FACILITIES } from '../data/facilities';
import type { Facility, FacilityFilter, ResolvedLanguage } from '../types';
import { fetchFacilities } from '../utils/api';

interface HospitalsViewProps {
  speakingId: string | null;
  onSpeak: (id: string, text: string, lang: ResolvedLanguage) => void;
  onStopSpeaking: () => void;
}

const FILTER_PILLS: FacilityFilter[] = [
  'All',
  'PHC / UPHC',
  'Govt Hospital',
  'CHC',
  'Jan Aushadhi',
];

export default function HospitalsView({
  speakingId,
  onSpeak,
  onStopSpeaking,
}: HospitalsViewProps) {
  const [facilities, setFacilities] = useState<Facility[]>(VERIFIED_FACILITIES);
  const [sourceLabel, setSourceLabel] = useState(
    'Verified AP/IN Directory (Share location for live nearby OpenStreetMap hospitals)'
  );
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [usingLiveLocation, setUsingLiveLocation] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FacilityFilter>('All');
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Initial load from backend API (falls back gracefully to verified data)
  useEffect(() => {
    let active = true;
    fetchFacilities()
      .then((res) => {
        if (!active) return;
        if (res.facilities && res.facilities.length > 0) {
          setFacilities(res.facilities);
          setSourceLabel(res.source);
          setCenter(res.center || DEFAULT_CENTER);
        }
      })
      .catch(() => {
        // Keep bundled verified directory
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredFacilities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return facilities.filter((f) => {
      const matchesCategory =
        activeFilter === 'All' ||
        (activeFilter === 'PHC / UPHC'
          ? f.type === 'PHC' || f.type === 'UPHC'
          : f.type === activeFilter);
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        (f.nameTe || '').toLowerCase().includes(q) ||
        f.address.toLowerCase().includes(q) ||
        f.type.toLowerCase().includes(q) ||
        f.services.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [facilities, searchQuery, activeFilter]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [center.lat, center.lon],
      zoom: 11,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Update markers whenever filteredFacilities or center changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (filteredFacilities.length === 0) {
      map.setView([center.lat, center.lon], 11);
      return;
    }

    const bounds = L.latLngBounds([]);
    filteredFacilities.forEach((facility) => {
      const isSelected = facility.id === selectedFacilityId;
      const markerColor =
        facility.type === 'Govt Hospital'
          ? '#b91c1c'
          : facility.type === 'Jan Aushadhi'
            ? '#059669'
            : '#0e6ba8';

      const marker = L.circleMarker([facility.lat, facility.lon], {
        radius: isSelected ? 11 : 8,
        color: '#ffffff',
        weight: 2.5,
        fillColor: markerColor,
        fillOpacity: 0.95,
      });

      marker.bindPopup(
        `<div style="font-family: 'Plus Jakarta Sans', sans-serif; min-width: 190px;">
          <p style="margin:0; font-size:11px; font-weight:600; color:${markerColor};">${facility.type}</p>
          <p style="margin:3px 0 4px; font-size:13px; font-weight:700; color:#0b2545;">${facility.name}</p>
          <p style="margin:0 0 6px; font-size:11px; color:#475569;">${facility.address}</p>
          <a href="https://www.openstreetmap.org/directions?to=${facility.lat}%2C${facility.lon}" target="_blank" rel="noreferrer" style="font-size:11px; font-weight:600; color:#0e6ba8; text-decoration:underline;">Open Directions →</a>
        </div>`
      );

      marker.on('click', () => {
        setSelectedFacilityId(facility.id);
      });

      marker.addTo(layer);
      bounds.extend([facility.lat, facility.lon]);
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
    }
  }, [filteredFacilities, selectedFacilityId, center]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setSourceLabel('Location not supported — showing verified AP/IN locations');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        setUsingLiveLocation(true);
        setCenter({ lat, lon });
        try {
          const data = await fetchFacilities({ lat, lon, radius: 15000 });
          setFacilities(data.facilities);
          setSourceLabel(data.source);
        } catch {
          setSourceLabel('OpenStreetMap busy — showing cached verified locations');
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
        setSourceLabel('Location permission declined — showing verified AP/IN locations');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const focusFacility = (facility: Facility) => {
    setSelectedFacilityId(facility.id);
    mapInstanceRef.current?.setView([facility.lat, facility.lon], 14, { animate: true });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b2545]">
              Nearby Government Hospitals &amp; PHCs
            </h1>
            <p className="mt-1 text-sm text-slate-600">{sourceLabel}</p>
          </div>
          <button
            type="button"
            onClick={handleUseLocation}
            disabled={isLocating}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e6ba8] hover:bg-[#0b568a] disabled:opacity-60 text-white text-sm font-semibold px-4 py-2.5 shrink-0 transition-colors"
          >
            {isLocating ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <LocateFixed className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{usingLiveLocation ? 'Refresh GPS' : 'Use My Location'}</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search PHC, hospital, area, or service…"
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-[#0b2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0e6ba8]/30 focus:border-[#0e6ba8]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTER_PILLS.map((pill) => {
              const active = activeFilter === pill;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setActiveFilter(pill)}
                  className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors border ${
                    active
                      ? 'bg-[#0b2545] border-[#0b2545] text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {pill}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 5-col: Leaflet OpenStreetMap */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden lg:sticky lg:top-20">
          <div ref={mapContainerRef} className="w-full h-[360px] lg:h-[520px]" />
          <div className="px-4 py-3 border-t border-slate-200/80 text-xs text-slate-500 flex items-center justify-between">
            <span>OpenStreetMap · Zero API key needed</span>
            <span className="font-mono tabular-nums font-medium text-[#0b2545]">
              {filteredFacilities.length} shown
            </span>
          </div>
        </div>

        {/* Right 7-col: Facility Cards */}
        <div className="lg:col-span-7 space-y-4">
          {filteredFacilities.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-8 text-center text-sm text-slate-500">
              No facilities match your search filter. Try selecting <strong>All</strong> or
              clearing the search box.
            </div>
          ) : (
            filteredFacilities.map((facility) => {
              const isSelected = facility.id === selectedFacilityId;
              const isSpeaking = speakingId === facility.id;
              const speakSummary = `${facility.name}. ${facility.address}. Timings: ${facility.timings}. Phone: ${facility.phone}. Services include ${facility.services.join(', ')}.`;

              return (
                <article
                  key={facility.id}
                  onClick={() => focusFacility(facility)}
                  className={`bg-white rounded-3xl border shadow-sm p-5 sm:p-6 transition-all cursor-pointer space-y-3 ${
                    isSelected
                      ? 'border-[#0e6ba8] ring-2 ring-[#0e6ba8]/15'
                      : 'border-slate-200/90 hover:border-sky-300'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#eef6fc] text-[#0e6ba8] px-2.5 py-1 text-xs font-semibold">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{facility.type}</span>
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-[#0b2545] pt-1">
                        {facility.name}
                      </h2>
                      {facility.nameTe && (
                        <p className="text-xs sm:text-sm text-slate-500">{facility.nameTe}</p>
                      )}
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg px-2.5 py-1 tabular-nums">
                      {facility.distanceKm.toFixed(1)} km
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{facility.address}</p>

                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{facility.timings}</span>
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {facility.services.map((service) => (
                      <span
                        key={service}
                        className="rounded-lg bg-[#f5f7fb] border border-slate-200/80 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                      >
                        {service}
                      </span>
                    ))}
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <a
                      href={`https://www.openstreetmap.org/directions?to=${facility.lat}%2C${facility.lon}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0e6ba8] hover:bg-[#0b568a] text-white text-xs font-semibold px-3.5 py-2 transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Directions</span>
                    </a>
                    <a
                      href={`tel:${facility.phone}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0b2545] text-xs font-semibold px-3.5 py-2 tabular-nums transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-[#0e6ba8]" aria-hidden="true" />
                      <span>Call {facility.phone}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        isSpeaking
                          ? onStopSpeaking()
                          : onSpeak(facility.id, speakSummary, 'en')
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                        isSpeaking
                          ? 'bg-[#0b2545] text-white'
                          : 'border border-slate-200 bg-[#f5f7fb] hover:bg-[#eef6fc] text-[#0b2545]'
                      }`}
                    >
                      {isSpeaking ? (
                        <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-[#0e6ba8]" aria-hidden="true" />
                      )}
                      <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
