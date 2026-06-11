"use client";
import { useState, useEffect, useRef } from "react";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { LoadingState, TagList, SectionTitle } from "@/components/ui/SharedComponents";
import { getAQIColor, saveReportToHistory } from "@/lib/utils";

// ---- AQI helpers ----
function getAQICategory(aqi: number): string {
  if (aqi <= 50)  return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy for Sensitive Groups";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very Unhealthy";
  return "Hazardous";
}

function getPollutionLevel(aqi: number): string {
  if (aqi <= 50)  return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy";
  return "Hazardous";
}

function getEnvHealthScore(aqi: number): number {
  return Math.max(0, Math.round(100 - aqi * 0.4));
}

function generateEnvRecommendations(aqi: number, pm25: number): string[] {
  const recs: string[] = [];
  if (aqi > 100) {
    recs.push("Avoid outdoor farm activities during peak pollution hours (10am–4pm)");
    recs.push("Wear N95 mask when working in the field during high AQI days");
  }
  if (aqi > 150) {
    recs.push("Keep livestock indoors — high particulate matter affects animal health");
    recs.push("Install windbreaks or shelterbelts to reduce dust from farm roads");
  }
  if (pm25 > 35) {
    recs.push("PM2.5 is elevated — avoid burning crop residues which adds to local pollution");
    recs.push("Use mulching instead of burning to dispose of crop waste");
  }
  recs.push("Plant windbreak trees (Eucalyptus, Casuarina) to reduce dust pollution");
  recs.push("Use organic farming practices to reduce chemical runoff into water bodies");
  recs.push("Install rainwater harvesting systems to reduce groundwater depletion");
  recs.push("Avoid open burning of crop residues — compost or mulch instead");
  recs.push("Monitor irrigation drainage to prevent waterlogging and soil salinization");
  return recs;
}

const POLLUTANTS = [
  { key: "pm2_5",           label: "PM2.5",  unit: "µg/m³", max: 150 },
  { key: "pm10",            label: "PM10",   unit: "µg/m³", max: 250 },
  { key: "nitrogen_dioxide",label: "NO₂",    unit: "µg/m³", max: 100 },
  { key: "sulphur_dioxide", label: "SO₂",    unit: "µg/m³", max: 80  },
  { key: "ozone",           label: "O₃",     unit: "µg/m³", max: 120 },
];

interface SelectedPin { lat: number; lon: number; }

export default function EnvironmentPage() {
  const [location, setLocation]     = useState("Hyderabad");
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");
  const [envData, setEnvData]       = useState<any>(null);
  const [showMap, setShowMap]       = useState(false);
  const [pin, setPin]               = useState<SelectedPin | null>(null);
  const [placeName, setPlaceName]   = useState("Locating...");
  const mapRef                      = useRef<any>(null);
  const markerRef                   = useRef<any>(null);

  // ---- Fetch real AQI from Open-Meteo Air Quality API ----
  const fetchEnvByCoords = async (lat: number, lon: number, label: string) => {
    setLoading(true);
    setError("");
    try {
      const url =
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
        `&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,european_aqi` +
        `&timezone=auto`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("API error");
      const json = await res.json();

      const c = json.current ?? {};
      const aqi = c.european_aqi ?? Math.round(c.pm2_5 ?? 50);

      const data = {
        location: label,
        lat, lon,
        airQuality: {
          aqi,
          aqiCategory: getAQICategory(aqi),
          pm25: +(c.pm2_5 ?? 0).toFixed(1),
          pm10: +(c.pm10 ?? 0).toFixed(1),
          no2:  +(c.nitrogen_dioxide ?? 0).toFixed(1),
          so2:  +(c.sulphur_dioxide ?? 0).toFixed(1),
          co:   +((c.carbon_monoxide ?? 0) / 1000).toFixed(3),
          o3:   +(c.ozone ?? 0).toFixed(1),
        },
        waterQuality: {
          score: 72, ph: 7.1, turbidity: 3.2,
          dissolvedOxygen: 8.4, status: "Good",
        },
        environmentalHealthScore: getEnvHealthScore(aqi),
        pollutionLevel: getPollutionLevel(aqi),
        recommendations: generateEnvRecommendations(aqi, c.pm2_5 ?? 0),
        lastUpdated: new Date(c.time ?? Date.now()).toISOString(),
      };

      setEnvData(data);
      setLocation(label);
      saveReportToHistory("environment", `Environment: ${label}`, data, undefined, label);
    } catch {
      setError("Failed to fetch real environmental data. Check internet connection.");
    } finally {
      setLoading(false);
    }
  };

  // Default load: Hyderabad
  useEffect(() => {
    fetchEnvByCoords(17.3850, 78.4867, "Hyderabad");
  }, []);

  // ---- Reverse geocode ----
  const reverseGeocode = async (lat: number, lon: number): Promise<string> => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=14&addressdetails=1`,
        { headers: { "Accept-Language": "en" } }
      );
      if (!res.ok) throw new Error();
      const data = await res.json();
      const a = data.address || {};
      const primary = a.village || a.hamlet || a.suburb || a.town || a.city || a.county || "Selected Area";
      const district = a.county || a.state_district || "";
      const state = a.state || "";
      let name = primary;
      if (district && district !== primary) name += `, ${district}`;
      else if (state && state !== primary) name += `, ${state}`;
      return name;
    } catch {
      return `Location (${lat.toFixed(4)}°N, ${lon.toFixed(4)}°E)`;
    }
  };

  // ---- Leaflet Map ----
  useEffect(() => {
    if (!showMap) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
      markerRef.current = null;
    }

    const initLat = pin?.lat ?? 17.3850;
    const initLon = pin?.lon ?? 78.4867;

    const initMap = () => {
      const L = (window as any).L;
      if (!L || mapRef.current) return;

      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map("env-leaflet-map", { zoomControl: true }).setView([initLat, initLon], 13);
      mapRef.current = map;

      // OpenStreetMap standard — shows villages, districts, roads
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      }).addTo(map);

      // Custom teal environment marker
      const envIcon = L.divIcon({
        className: "",
        html: `<div style="
          width:36px;height:36px;border-radius:50% 50% 50% 0;
          background:linear-gradient(135deg,#06b6d4,#0891b2);
          border:3px solid #fff;
          box-shadow:0 3px 12px rgba(6,182,212,0.6);
          transform:rotate(-45deg);
          display:flex;align-items:center;justify-content:center;
        "><span style="transform:rotate(45deg);font-size:16px">🌍</span></div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
      });

      const marker = L.marker([initLat, initLon], { draggable: true, icon: envIcon }).addTo(map);
      markerRef.current = marker;

      const handleLocation = async (lat: number, lon: number) => {
        setPin({ lat, lon });
        setPlaceName("Locating...");
        const name = await reverseGeocode(lat, lon);
        setPlaceName(name);
      };

      handleLocation(initLat, initLon);

      map.on("click", (e: any) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        handleLocation(lat, lng);
      });

      marker.on("dragend", () => {
        const { lat, lng } = marker.getLatLng();
        handleLocation(lat, lng);
      });
    };

    if (!(window as any).L) {
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = () => setTimeout(initMap, 80);
      document.head.appendChild(script);
    } else {
      setTimeout(initMap, 80);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showMap]);

  const confirmLocation = () => {
    if (pin) {
      fetchEnvByCoords(pin.lat, pin.lon, placeName);
      setShowMap(false);
    }
  };

  const aqiColor = envData ? getAQIColor(envData.airQuality.aqi) : "#10b981";

  return (
    <AppLayout>
      <PageHeader title="Env Monitor" subtitle="Real-time air & water quality" icon="🌍" gradient="gradient-env" />
      <div style={{ padding: "16px" }}>

        {/* Location bar with map toggle */}
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <button
            type="button"
            className="input-field"
            onClick={() => setShowMap(!showMap)}
            style={{
              flex: 1, textAlign: "left", display: "flex", alignItems: "center",
              justifyContent: "space-between", cursor: "pointer",
              background: "var(--bg-secondary)",
              borderColor: showMap ? "#06b6d4" : "rgba(6,182,212,0.25)",
              color: "#f0fdf4",
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              📍 <strong>{location || "Select Location..."}</strong>
            </span>
            <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 600 }}>
              {showMap ? "▲ Close Map" : "▼ Select on Map"}
            </span>
          </button>
          <button
            onClick={() => {
              if (pin) fetchEnvByCoords(pin.lat, pin.lon, placeName || location);
              else fetchEnvByCoords(17.3850, 78.4867, "Hyderabad");
            }}
            className="btn-primary"
            style={{ padding: "12px 16px", background: "linear-gradient(135deg, #06b6d4, #0891b2)", whiteSpace: "nowrap" }}
          >
            🔄 Refresh
          </button>
        </div>

        {/* Map Panel */}
        {showMap && (
          <div className="card fade-in-up" style={{ padding: 16, marginBottom: 16, border: "1px solid rgba(6,182,212,0.3)" }}>
            <p className="section-label" style={{ marginBottom: 4, color: "#38bdf8" }}>🌍 SELECT MONITORING LOCATION</p>
            <p style={{ fontSize: 12, color: "#9ca3af", marginBottom: 10 }}>
              Zoom in to see villages &amp; districts. Click or drag the teal pin to your area.
            </p>

            <div style={{ width: "100%", height: 360, borderRadius: 12, overflow: "hidden", marginBottom: 12, border: "2px solid rgba(6,182,212,0.2)" }}>
              <div id="env-leaflet-map" style={{ width: "100%", height: "100%" }} />
            </div>

            <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
              {["🔍 Zoom in to see villages", "📌 Click map to place pin", "🖱️ Drag pin to fine-tune"].map((tip) => (
                <span key={tip} style={{ fontSize: 11, color: "#6b7280", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, padding: "3px 10px" }}>
                  {tip}
                </span>
              ))}
            </div>

            {pin ? (
              <div style={{ background: "rgba(6,182,212,0.06)", border: "1px solid rgba(6,182,212,0.2)", borderRadius: 12, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4" }}>🌍 {placeName}</p>
                    <p style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                      {pin.lat.toFixed(5)}°N, {pin.lon.toFixed(5)}°E
                    </p>
                  </div>
                  <span className="badge badge-info" style={{ fontSize: 10 }}>Pinned</span>
                </div>
                <button
                  className="btn-primary"
                  onClick={confirmLocation}
                  style={{ width: "100%", fontSize: 13, padding: "10px 16px", background: "linear-gradient(135deg, #06b6d4, #0891b2)" }}
                >
                  🌍 Get Real Air Quality for This Location
                </button>
              </div>
            ) : (
              <div style={{ background: "rgba(6,182,212,0.04)", border: "1px solid rgba(6,182,212,0.1)", borderRadius: 12, padding: 12, textAlign: "center" }}>
                <p style={{ fontSize: 12, color: "#6b7280" }}>⏳ Map loading... Click anywhere on the map to pin your location</p>
              </div>
            )}
          </div>
        )}

        {loading && <LoadingState message="Fetching real-time environmental data..." />}

        {error && (
          <div className="alert-danger" style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 13 }}>⚠️ {error}</p>
          </div>
        )}

        {envData && !loading && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* AQI Hero */}
            <div style={{
              background: "linear-gradient(135deg, rgba(6,182,212,0.15) 0%, rgba(8,145,178,0.1) 100%)",
              border: `1px solid ${aqiColor}44`, borderRadius: 20, padding: 24, textAlign: "center"
            }}>
              <p style={{ fontSize: 12, color: "#9ca3af", marginBottom: 4 }}>📍 {envData.location}</p>
              <p style={{ fontSize: 11, color: "#4b5563", marginBottom: 12 }}>🌐 Live data from Open-Meteo Air Quality API</p>

              {/* AQI Ring */}
              <div style={{
                width: 140, height: 140, borderRadius: "50%", margin: "0 auto",
                background: `conic-gradient(${aqiColor} ${Math.min((envData.airQuality.aqi / 300) * 360, 360)}deg, rgba(255,255,255,0.05) 0deg)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: `0 0 40px ${aqiColor}30`
              }}>
                <div style={{ width: 116, height: 116, borderRadius: "50%", background: "var(--bg-card)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontFamily: "Outfit, sans-serif", fontWeight: 900, fontSize: 36, color: aqiColor }}>{envData.airQuality.aqi}</span>
                  <span style={{ fontSize: 11, color: "#6b7280" }}>AQI (EU)</span>
                </div>
              </div>

              <p style={{ fontSize: 18, fontWeight: 700, color: aqiColor, marginTop: 16 }}>{envData.airQuality.aqiCategory}</p>
              <p style={{ fontSize: 13, color: "#9ca3af" }}>European Air Quality Index</p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 20 }}>
                <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: "12px 8px" }}>
                  <p style={{ fontSize: 11, color: "#6b7280" }}>Environmental Health</p>
                  <p style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 24, color: getAQIColor(100 - envData.environmentalHealthScore) }}>
                    {envData.environmentalHealthScore}/100
                  </p>
                </div>
                <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: "12px 8px" }}>
                  <p style={{ fontSize: 11, color: "#6b7280" }}>Pollution Level</p>
                  <p style={{ fontFamily: "Outfit, sans-serif", fontWeight: 700, fontSize: 18, color: aqiColor }}>{envData.pollutionLevel}</p>
                </div>
              </div>
            </div>

            {/* Pollutant Breakdown */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="💨" title="Air Pollutants (Real-time)" gradient="gradient-env" />
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {POLLUTANTS.map((p) => {
                  const rawVal = envData.airQuality[p.key as keyof typeof envData.airQuality] as number;
                  const value = typeof rawVal === "number" ? rawVal : 0;
                  const pct = Math.min((value / p.max) * 100, 100);
                  const color = getAQIColor(value * 2);
                  return (
                    <div key={p.key}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontSize: 13, color: "#f0fdf4" }}>{p.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 700, color }}>
                          {value.toFixed(1)} {p.unit}
                        </span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${pct}%`, background: color, transition: "width 1s ease" }} />
                      </div>
                    </div>
                  );
                })}

                {/* CO separately */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: "#f0fdf4" }}>CO</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#34d399" }}>
                      {envData.airQuality.co.toFixed(3)} mg/m³
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${Math.min(envData.airQuality.co * 100, 100)}%`, background: "#34d399" }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Water Quality */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="💧" title="Water Quality (Estimated)" gradient="gradient-irrigation" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[
                  { label: "Quality Score",    value: `${envData.waterQuality.score}/100`,               color: getAQIColor(100 - envData.waterQuality.score) },
                  { label: "Status",           value: envData.waterQuality.status,                       color: "#34d399" },
                  { label: "pH Level",         value: envData.waterQuality.ph.toString(),                color: "#38bdf8" },
                  { label: "Turbidity",        value: `${envData.waterQuality.turbidity} NTU`,           color: "#fbbf24" },
                  { label: "Dissolved O₂",     value: `${envData.waterQuality.dissolvedOxygen} mg/L`,   color: "#34d399" },
                ].map((m) => (
                  <div key={m.label} style={{ padding: "10px 12px", background: "rgba(14,165,233,0.05)", borderRadius: 10 }}>
                    <p style={{ fontSize: 11, color: "#6b7280" }}>{m.label}</p>
                    <p style={{ fontSize: 15, fontWeight: 700, color: m.color, marginTop: 2 }}>{m.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="✅" title="Environmental Recommendations" gradient="gradient-crop" />
              <TagList items={envData.recommendations} color="#34d399" icon="→" />
            </div>

            <div style={{ fontSize: 11, color: "#4b5563", textAlign: "center" }}>
              Last updated: {new Date(envData.lastUpdated).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} ·
              Powered by <strong style={{ color: "#4b5563" }}>Open-Meteo Air Quality API</strong>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
