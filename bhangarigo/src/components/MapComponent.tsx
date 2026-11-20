"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";

export interface MapStop {
  id: string;
  stopNumber: number;
  lat: number;
  lng: number;
  address?: string;
  householdName?: string;
  estimatedKg?: number;
  status?: string;
}

interface MapComponentProps {
  stops: MapStop[];
  center?: [number, number];
  zoom?: number;
  height?: string;
}

// Internal client-side map renderer
function ClientLeafletMap({
  stops,
  center = [23.75, 90.38],
  zoom = 13,
  height = "380px",
}: MapComponentProps) {
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    // Dynamic import of leaflet inside browser environment
    import("leaflet").then((leaflet) => {
      setL(leaflet.default || leaflet);
    });
  }, []);

  useEffect(() => {
    if (!L || typeof window === "undefined") return;

    const mapContainer = document.getElementById("bhangarigo-leaflet-map");
    if (!mapContainer) return;

    // Remove any previous map instance attached to the DOM node
    // @ts-ignore
    if (mapContainer._leaflet_id) {
      // @ts-ignore
      mapContainer._leaflet_id = null;
    }

    const mapCenter = stops.length > 0 ? [stops[0].lat, stops[0].lng] : center;
    const map = L.map("bhangarigo-leaflet-map").setView(mapCenter, zoom);

    // Free OpenStreetMap Carto tiles
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 19,
    }).addTo(map);

    // Add numbered markers for stops
    const markers: any[] = [];
    stops.forEach((s) => {
      const customIcon = L.divIcon({
        className: "custom-stop-marker",
        html: `<div style="background-color: #059669; color: white; border-radius: 9999px; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 13px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3); border: 2px solid white;">${s.stopNumber}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([s.lat, s.lng], { icon: customIcon }).addTo(map);
      marker.bindPopup(`
        <div style="font-family: inherit; font-size: 13px; line-height: 1.4;">
          <strong>Stop #${s.stopNumber}: ${s.householdName || "Pickup Stop"}</strong><br/>
          <span>${s.address || ""}</span><br/>
          <span style="color: #059669; font-weight: 600;">Estimated Weight: ~${s.estimatedKg || 0} kg</span>
        </div>
      `);
      markers.push(marker);
    });

    // Draw route path line connecting stops
    if (stops.length > 1) {
      const latlngs = stops.map((s) => [s.lat, s.lng]);
      L.polyline(latlngs, {
        color: "#059669",
        weight: 3,
        dashArray: "6, 8",
        opacity: 0.8,
      }).addTo(map);

      // Fit bounds to show all stops
      const group = L.featureGroup(markers);
      map.fitBounds(group.getBounds().pad(0.2));
    }

    return () => {
      map.remove();
    };
  }, [L, stops]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner">
      <div id="bhangarigo-leaflet-map" style={{ height, width: "100%" }} />
    </div>
  );
}

// Export dynamic map with SSR disabled to prevent hydration errors
export default dynamic(() => Promise.resolve(ClientLeafletMap), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse flex items-center justify-center text-slate-400 text-xs font-medium">
      মানচিত্র লোড হচ্ছে... (Loading map...)
    </div>
  ),
});
