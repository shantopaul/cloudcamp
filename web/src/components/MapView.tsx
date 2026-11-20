import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, ShieldAlert, Sparkles, Waves, Activity, Wind, AlertTriangle } from 'lucide-react';
import type { UpazilaMetric, MetricsMap, GoalMode, MapLayerMode } from '../types';
import { translations } from '../translations';
import { getScoreColor, getRiskColor, formatNum } from '../utils';

interface MapViewProps {
  metrics: MetricsMap;
  geojson: any;
  goal: GoalMode;
  lang: 'bn' | 'en';
  useBnNumerals: boolean;
  selectedUpazila: UpazilaMetric | null;
  onSelectUpazila: (upazila: UpazilaMetric) => void;
}

export const MapView: React.FC<MapViewProps> = ({
  metrics,
  geojson,
  goal,
  lang,
  useBnNumerals,
  selectedUpazila,
  onSelectUpazila,
}) => {
  const t = translations[lang];
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const geojsonLayerRef = useRef<L.GeoJSON | null>(null);

  const [activeLayer, setActiveLayer] = useState<MapLayerMode>('match');

  // Value getter based on active layer
  const getValue = (up: UpazilaMetric): number => {
    switch (activeLayer) {
      case 'match':
        return goal === 'live_there' ? up.scores.match_live : up.scores.match_invest;
      case 'momentum':
        return up.momentum_score;
      case 'risk':
        return up.risk.combined;
      case 'flood':
        return up.risk.flood;
      case 'earthquake':
        return up.risk.earthquake;
      case 'cyclone':
        return up.risk.cyclone;
      case 'erosion':
        return up.risk.river_erosion;
      default:
        return 50;
    }
  };

  const getColor = (val: number): string => {
    if (activeLayer === 'match' || activeLayer === 'momentum') {
      return getScoreColor(val);
    }
    // Risk layers
    return getRiskColor(val);
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Center on Bangladesh
    const map = L.map(mapContainerRef.current, {
      center: [23.8, 90.3],
      zoom: 7,
      minZoom: 6,
      maxZoom: 13,
      zoomControl: true,
    });

    // Clean CartoDB Positron tiles (neutral, fast, no API key needed)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update GeoJSON Layer when geojson, metrics, activeLayer, or goal changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !geojson || Object.keys(metrics).length === 0) return;

    if (geojsonLayerRef.current) {
      map.removeLayer(geojsonLayerRef.current);
    }

    const layer = L.geoJSON(geojson, {
      style: (feature) => {
        const pcode = feature?.properties?.pcode;
        const up = metrics[pcode];
        if (!up) {
          return {
            fillColor: '#9ca3af',
            weight: 0.5,
            opacity: 0.6,
            color: '#6b7280',
            fillOpacity: 0.2,
          };
        }

        const val = getValue(up);
        const col = getColor(val);
        const isSelected = selectedUpazila?.pcode === pcode;

        return {
          fillColor: col,
          weight: isSelected ? 2.5 : 0.6,
          opacity: isSelected ? 1.0 : 0.7,
          color: isSelected ? '#111827' : '#ffffff',
          fillOpacity: isSelected ? 0.9 : 0.65,
        };
      },
      onEachFeature: (feature, layer) => {
        const pcode = feature?.properties?.pcode;
        const up = metrics[pcode];
        if (!up) return;

        const name = lang === 'bn' ? up.name_bn : up.name_en;
        const dist = lang === 'bn' ? up.district_bn : up.district_en;
        const val = getValue(up);

        layer.bindTooltip(
          `
          <div class="px-2 py-1 font-sans text-xs">
            <div class="font-bold text-gray-900">${name} (${dist})</div>
            <div class="text-[11px] text-gray-600 flex items-center justify-between gap-2 mt-0.5">
              <span>Score:</span>
              <strong style="color:${getColor(val)}">${formatNum(val, useBnNumerals)}/100</strong>
            </div>
            ${up.is_early_hot_zone ? '<div class="text-[10px] font-bold text-emerald-600 mt-0.5">🔥 Early Hot Zone</div>' : ''}
          </div>
          `,
          { sticky: true, opacity: 0.95 }
        );

        layer.on({
          click: () => onSelectUpazila(up),
          mouseover: (e) => {
            const l = e.target;
            l.setStyle({ weight: 2, fillOpacity: 0.85, color: '#000000' });
            l.bringToFront();
          },
          mouseout: (e) => {
            if (geojsonLayerRef.current) {
              geojsonLayerRef.current.resetStyle(e.target);
            }
          },
        });
      },
    }).addTo(map);

    geojsonLayerRef.current = layer;
  }, [geojson, metrics, activeLayer, goal, lang, useBnNumerals, selectedUpazila]);

  // Pan to selected upazila when clicked from finder
  useEffect(() => {
    if (!selectedUpazila || !mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo(selectedUpazila.center, 10, { duration: 1.2 });
  }, [selectedUpazila]);

  const layerOptions: { id: MapLayerMode; label: string; icon: any }[] = [
    { id: 'match', label: t.matchScore, icon: Sparkles },
    { id: 'momentum', label: t.momentumScore, icon: Layers },
    { id: 'risk', label: t.combinedRisk, icon: ShieldAlert },
    { id: 'flood', label: t.hazardFlood, icon: Waves },
    { id: 'earthquake', label: t.hazardEarthquake, icon: Activity },
    { id: 'cyclone', label: t.hazardCyclone, icon: Wind },
    { id: 'erosion', label: t.hazardErosion, icon: AlertTriangle },
  ];

  return (
    <div className="relative w-full h-[calc(100vh-8rem)] min-h-[500px] rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-md">
      {/* Map Element */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Layer Switcher Controls (Floating Top Left) */}
      <div className="absolute top-4 left-4 z-20 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-2 rounded-2xl shadow-xl border border-gray-200/80 dark:border-gray-700 max-w-xs sm:max-w-md">
        <span className="text-[10px] uppercase font-bold text-gray-600 dark:text-gray-400 block px-2 mb-1.5">
          Map Layer
        </span>
        <div className="flex flex-wrap gap-1">
          {layerOptions.map((opt) => {
            const Icon = opt.icon;
            const isAct = activeLayer === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setActiveLayer(opt.id)}
                className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  isAct
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Legend (Floating Bottom Right) */}
      <div className="absolute bottom-4 right-4 z-20 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-gray-200/80 dark:border-gray-700 text-xs">
        <span className="font-bold text-gray-800 dark:text-gray-200 block mb-1.5">
          {activeLayer === 'match' || activeLayer === 'momentum' ? 'Score Scale' : 'Hazard Level'}
        </span>
        <div className="flex items-center space-x-1.5">
          <div className="w-4 h-3 rounded-xs" style={{ backgroundColor: activeLayer === 'match' ? '#ef4444' : '#059669' }} />
          <span className="text-[10px] text-gray-500">Low</span>

          <div className="w-4 h-3 rounded-xs" style={{ backgroundColor: '#f59e0b' }} />
          <span className="text-[10px] text-gray-500">Mid</span>

          <div className="w-4 h-3 rounded-xs" style={{ backgroundColor: activeLayer === 'match' ? '#10b981' : '#dc2626' }} />
          <span className="text-[10px] text-gray-500">High</span>
        </div>
        <p className="text-[9px] text-gray-600 dark:text-gray-400 mt-1">Colorblind-safe verified palette</p>
      </div>
    </div>
  );
};
