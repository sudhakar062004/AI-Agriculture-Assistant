"use client";
import { useState, useEffect, useRef } from "react";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { LoadingState } from "@/components/ui/SharedComponents";
import { getRiskBadgeClass } from "@/lib/utils";
import type { FarmingAlert } from "@/types";

// ---- WMO Weather Code → Description & Icon ----
function wmoToCondition(code: number): { label: string; icon: string } {
  if (code === 0)  return { label: "Clear Sky",          icon: "☀️" };
  if (code <= 2)   return { label: "Partly Cloudy",      icon: "⛅" };
  if (code === 3)  return { label: "Overcast",           icon: "☁️" };
  if (code <= 49)  return { label: "Foggy / Hazy",       icon: "🌫️" };
  if (code <= 55)  return { label: "Drizzle",            icon: "🌦️" };
  if (code <= 65)  return { label: "Rain Showers",       icon: "🌧️" };
  if (code <= 75)  return { label: "Snow Showers",       icon: "❄️" };
  if (code <= 84)  return { label: "Rain Showers",       icon: "🌧️" };
  if (code <= 94)  return { label: "Thunderstorm",       icon: "⛈️" };
  return { label: "Heavy Thunderstorm", icon: "🌩️" };
}

function dayName(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", { weekday: "short" });
}

function dateLabel(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

// Generate smart farming alerts based on real weather data
function generateFarmingAlerts(current: any, daily: any): FarmingAlert[] {
  const alerts: FarmingAlert[] = [];

  // Rain today or tomorrow?
  const rainToday = daily.precipitation_sum?.[0] ?? 0;
  const rainTomorrow = daily.precipitation_sum?.[1] ?? 0;
  if (rainToday > 5) {
    alerts.push({ type: "irrigation", title: "Skip Irrigation Today", message: `${rainToday.toFixed(1)}mm rainfall expected — natural irrigation sufficient. Save water!`, severity: "Low" });
  }
  if (rainTomorrow > 15) {
    alerts.push({ type: "risk", title: "Heavy Rain Tomorrow", message: `${rainTomorrow.toFixed(1)}mm heavy rain forecast — secure crops and equipment.`, severity: "High" });
  }

  // Hot & dry conditions
  const maxTemp = daily.temperature_2m_max?.[0] ?? current.temperature_2m;
  if (maxTemp > 38) {
    alerts.push({ type: "risk", title: "Extreme Heat Alert", message: `Temperature reaching ${maxTemp}°C. Irrigate early morning, mulch to retain moisture, and protect sensitive seedlings.`, severity: "High" });
  }

  // Harvest window
  const dryDays = (daily.precipitation_sum as number[])?.slice(1, 5).filter((r: number) => r < 2).length ?? 0;
  if (dryDays >= 3) {
    alerts.push({ type: "harvest", title: "Good Harvest Window", message: `${dryDays} consecutive dry days ahead — ideal conditions for harvesting. Low humidity reduces fungal risk.`, severity: "Low" });
  }

  // High humidity → pest risk
  if (current.relative_humidity_2m > 80) {
    alerts.push({ type: "pest", title: "High Pest & Fungal Risk", message: `Humidity at ${current.relative_humidity_2m}%. Warm, humid conditions favour aphids and fungal infections. Inspect crops regularly.`, severity: "Medium" });
  }

  // Wind advisory
  if (current.wind_speed_10m > 30) {
    alerts.push({ type: "risk", title: "Strong Wind Advisory", message: `Wind speed ${current.wind_speed_10m.toFixed(0)} km/h. Avoid spraying pesticides/fertilisers — drift risk is high.`, severity: "Medium" });
  }

  // Sowing advisory (mild temp + some rain)
  if (maxTemp >= 22 && maxTemp <= 32 && rainToday < 10) {
    alerts.push({ type: "sowing", title: "Good Sowing Conditions", message: "Temperature and moisture levels are favourable for sowing. Ideal for transplanting seedlings.", severity: "Low" });
  }

  if (alerts.length === 0) {
    alerts.push({ type: "irrigation", title: "Normal Conditions", message: "Weather conditions are stable. Continue regular farming schedule.", severity: "Low" });
  }
  return alerts;
}

const alertColors: Record<FarmingAlert["type"], { bg: string; text: string; icon: string }> = {
  sowing:     { bg: "rgba(16,185,129,0.1)",   text: "#34d399", icon: "🌱" },
  harvest:    { bg: "rgba(245,158,11,0.1)",   text: "#fbbf24", icon: "🌾" },
  irrigation: { bg: "rgba(14,165,233,0.1)",   text: "#38bdf8", icon: "💧" },
  risk:       { bg: "rgba(244,63,94,0.1)",    text: "#fb7185", icon: "⚠️" },
  pest:       { bg: "rgba(139,92,246,0.1)",   text: "#a78bfa", icon: "🦟" },
};

interface SelectedPin { lat: number; lon: number; }

export default function WeatherPage() {
  const [location, setLocation]       = useState("Hyderabad");
  const [loading, setLoading]         = useState(false);
  const [weatherError, setWeatherError] = useState("");
  const [currentW, setCurrentW]       = useState<any>(null);
  const [dailyW, setDailyW]           = useState<any>(null);
  const [showMap, setShowMap]         = useState(false);
  const [pin, setPin]                 = useState<SelectedPin | null>(null);
  const [placeName, setPlaceName]     = useState("Locating...");
  const mapRef                        = useRef<any>(null);
  const markerRef                     = useRef<any>(null);

  // ---- Real weather from Open-Meteo (free, no API key) ----
  const fetchWeatherByCoords = async (lat: number, lon: number, label: string) => {
    setLoading(true);
    setWeatherError("");
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,` +
        `weather_code,surface_pressure,wind_speed_10m,visibility` +
        `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code,` +
        `relative_humidity_2m_max,wind_speed_10m_max` +
        `&timezone=auto&forecast_days=7`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Weather API error");
      const json = await res.json();
      setCurrentW(json.current);
      setDailyW(json.daily);
      setLocation(label);
    } catch (e: any) {
      setWeatherError("Failed to fetch real weather. Check internet connection.");
    } finally {
      setLoading(false);
    }
  };

  // Default load: Hyderabad
  useEffect(() => {
    fetchWeatherByCoords(17.3850, 78.4867, "Hyderabad");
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

  // ---- Leaflet map init (OSM tiles with village/district visibility) ----
  useEffect(() => {
    if (!showMap) return;

    // Destroy old map if exists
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

      // Fix marker icons
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      // Zoom level 13 shows villages, roads, and local districts
      const map = L.map("leaflet-map", { zoomControl: true }).setView([initLat, initLon], 13);
      mapRef.current = map;

      // OpenStreetMap Standard tiles — shows villages, districts, roads, landmarks
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      }).addTo(map);

      // Custom green farm marker
      const farmIcon = L.divIcon({
        className: "",
        html: `<div style="
          width:36px;height:36px;border-radius:50% 50% 50% 0;
          background:linear-gradient(135deg,#10b981,#059669);
          border:3px solid #fff;
          box-shadow:0 3px 12px rgba(16,185,129,0.6);
          transform:rotate(-45deg);
          display:flex;align-items:center;justify-content:center;
        "><span style="transform:rotate(45deg);font-size:16px">📍</span></div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
      });

      const marker = L.marker([initLat, initLon], { draggable: true, icon: farmIcon }).addTo(map);
      markerRef.current = marker;

      const handleLocation = async (lat: number, lon: number) => {
        setPin({ lat, lon });
        setPlaceName("Locating...");
        const name = await reverseGeocode(lat, lon);
        setPlaceName(name);
      };

      // Initial pin
      handleLocation(initLat, initLon);

      // Click to move pin
      map.on("click", (e: any) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        handleLocation(lat, lng);
      });

      // Drag marker
      marker.on("dragend", () => {
        const { lat, lng } = marker.getLatLng();
        handleLocation(lat, lng);
      });
    };

    if (!(window as any).L) {
      // Load Leaflet CSS
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }
      // Load Leaflet JS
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
      fetchWeatherByCoords(pin.lat, pin.lon, placeName);
      setShowMap(false);
    }
  };

  const farmingAlerts = currentW && dailyW ? generateFarmingAlerts(currentW, dailyW) : [];
  const current = currentW;
  const daily   = dailyW;

  const cond = current ? wmoToCondition(current.weather_code) : null;

  return (
    <AppLayout>
      <PageHeader title="Weather Intelligence" subtitle="Real-time farming weather & alerts" icon="⛅" gradient="gradient-weather" />
      <div style={{ padding: "16px" }}>

        {/* Location bar */}
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <button
            type="button"
            className="input-field"
            onClick={() => setShowMap(!showMap)}
            style={{
              flex: 1, textAlign: "left", display: "flex", alignItems: "center",
              justifyContent: "space-between", cursor: "pointer",
              background: "var(--bg-secondary)",
              borderColor: showMap ? "var(--color-emerald)" : "rgba(16,185,129,0.25)",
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
            className="btn-primary"
            onClick={() => {
              if (pin) fetchWeatherByCoords(pin.lat, pin.lon, placeName || location);
              else fetchWeatherByCoords(17.3850, 78.4867, "Hyderabad");
            }}
            style={{ padding: "12px 16px", whiteSpace: "nowrap" }}
          >
            🔄 Refresh
          </button>
        </div>

        {/* Map Panel */}
        {showMap && (
          <div className="card fade-in-up" style={{ padding: 16, marginBottom: 16, border: "1px solid rgba(16,185,129,0.3)" }}>
            <p className="section-label" style={{ marginBottom: 4 }}>📍 SELECT YOUR FIELD LOCATION</p>
            <p style={{ fontSize: 12, color: "#9ca3af", marginBottom: 10 }}>
              Zoom in to see villages &amp; districts. Click or drag the pin to your exact farm location.
            </p>

            {/* Map container */}
            <div style={{ width: "100%", height: 360, borderRadius: 12, overflow: "hidden", marginBottom: 12, border: "2px solid rgba(16,185,129,0.2)", position: "relative" }}>
              <div id="leaflet-map" style={{ width: "100%", height: "100%" }} />
            </div>

            {/* Zoom tip */}
            <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
              {["🔍 Zoom in to see villages", "📌 Click map to place pin", "🖱️ Drag pin to fine-tune"].map((tip) => (
                <span key={tip} style={{ fontSize: 11, color: "#6b7280", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, padding: "3px 10px" }}>
                  {tip}
                </span>
              ))}
            </div>

            {/* Selected location info */}
            {pin ? (
              <div style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 12, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4" }}>📍 {placeName}</p>
                    <p style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                      {pin.lat.toFixed(5)}°N, {pin.lon.toFixed(5)}°E
                    </p>
                  </div>
                  <span className="badge badge-success" style={{ fontSize: 10 }}>Pinned</span>
                </div>
                <button className="btn-primary" onClick={confirmLocation} style={{ width: "100%", fontSize: 13, padding: "10px 16px" }}>
                  🌦️ Get Real Weather for This Location
                </button>
              </div>
            ) : (
              <div style={{ background: "rgba(16,185,129,0.04)", border: "1px solid rgba(16,185,129,0.1)", borderRadius: 12, padding: 12, textAlign: "center" }}>
                <p style={{ fontSize: 12, color: "#6b7280" }}>⏳ Map loading... Click anywhere on the map to pin your location</p>
              </div>
            )}
          </div>
        )}

        {loading && <LoadingState message="Fetching real-time weather data..." />}

        {weatherError && (
          <div className="alert-danger" style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 13 }}>⚠️ {weatherError}</p>
          </div>
        )}

        {current && daily && !loading && (
          <div className="fade-in-up flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              {/* Left Column */}
              <div className="flex flex-col gap-4">
                {/* Current Weather Card */}
                <div className="card hero-pattern" style={{
                  padding: 24,
                  background: "linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(10,15,20,0) 100%)",
                  textAlign: "center", position: "relative", overflow: "hidden"
                }}>
                  <div style={{ position: "absolute", top: -40, right: -40, width: 150, height: 150, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)" }} />
                  <p style={{ fontSize: 12, color: "#9ca3af", marginBottom: 4 }}>📍 {location}</p>
                  <p style={{ fontSize: 11, color: "#4b5563", marginBottom: 8 }}>🌐 Live data from Open-Meteo</p>
                  <div style={{ fontSize: 64 }}>{cond?.icon}</div>
                  <div style={{ fontFamily: "Outfit, sans-serif", fontWeight: 900, fontSize: 56, color: "#f0fdf4", lineHeight: 1.1 }}>
                    {Math.round(current.temperature_2m)}°C
                  </div>
                  <p style={{ fontSize: 16, color: "#a78bfa", marginTop: 4 }}>{cond?.label}</p>
                  <p style={{ fontSize: 13, color: "#6b7280" }}>Feels like {Math.round(current.apparent_temperature)}°C</p>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 20 }}>
                    {[
                      { icon: "💧", label: "Humidity",    value: `${current.relative_humidity_2m}%` },
                      { icon: "💨", label: "Wind",         value: `${current.wind_speed_10m.toFixed(0)} km/h` },
                      { icon: "🌧️", label: "Rain Today",  value: `${current.precipitation.toFixed(1)} mm` },
                    ].map((item) => (
                      <div key={item.label} style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: "10px 6px" }}>
                        <div style={{ fontSize: 20 }}>{item.icon}</div>
                        <p style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>{item.label}</p>
                        <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4" }}>{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Atmospheric Conditions */}
                <div className="card" style={{ padding: 20 }}>
                  <p className="section-label" style={{ marginBottom: 14 }}>🌐 ATMOSPHERIC CONDITIONS</p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    {[
                      { label: "Pressure",       value: `${current.surface_pressure?.toFixed(0) ?? "—"} hPa` },
                      { label: "Visibility",     value: `${((current.visibility ?? 0) / 1000).toFixed(1)} km` },
                      { label: "Rain Today",     value: `${current.precipitation.toFixed(1)} mm` },
                      { label: "Last Updated",   value: new Date(current.time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) },
                    ].map((m) => (
                      <div key={m.label} style={{ padding: "10px 12px", background: "rgba(16,185,129,0.05)", borderRadius: 10 }}>
                        <p style={{ fontSize: 11, color: "#6b7280" }}>{m.label}</p>
                        <p style={{ fontSize: 14, fontWeight: 600, color: "#f0fdf4", marginTop: 2 }}>{m.value}</p>
                      </div>
                    ))}
                  </div>
                  <p style={{ fontSize: 11, color: "#374151", textAlign: "center", marginTop: 12 }}>
                    Powered by <strong style={{ color: "#4b5563" }}>Open-Meteo</strong> · Free & accurate weather API
                  </p>
                </div>
              </div>

              {/* Right Column */}
              <div className="flex flex-col gap-4">
                {/* 7-Day Forecast */}
                <div className="card" style={{ padding: 20 }}>
                  <p className="section-label" style={{ marginBottom: 14, color: "#a78bfa" }}>📅 7-DAY FORECAST</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {daily.time.map((date: string, i: number) => {
                      const dc = wmoToCondition(daily.weather_code[i]);
                      const rain = daily.precipitation_sum[i] ?? 0;
                      const humidity = daily.relative_humidity_2m_max?.[i] ?? 0;
                      return (
                        <div key={date} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid rgba(16,185,129,0.05)" }}>
                          <div style={{ width: 36 }}>
                            <p style={{ fontSize: 12, fontWeight: 600, color: "#f0fdf4" }}>{dayName(date)}</p>
                            <p style={{ fontSize: 10, color: "#4b5563" }}>{dateLabel(date)}</p>
                          </div>
                          <span style={{ fontSize: 22, width: 28 }}>{dc.icon}</span>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: 12, color: "#9ca3af" }}>{dc.label}</p>
                            {rain > 0 && <p style={{ fontSize: 11, color: "#38bdf8" }}>🌧 {rain.toFixed(1)}mm</p>}
                          </div>
                          <span style={{ fontSize: 13, color: "#fb7185", minWidth: 28, textAlign: "right" }}>
                            {Math.round(daily.temperature_2m_max[i])}°
                          </span>
                          <span style={{ fontSize: 13, color: "#6b7280", minWidth: 28, textAlign: "right" }}>
                            {Math.round(daily.temperature_2m_min[i])}°
                          </span>
                          <span style={{ fontSize: 11, color: "#38bdf8", minWidth: 30, textAlign: "right" }}>
                            {humidity}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Smart Farming Alerts */}
                <div className="card" style={{ padding: 20 }}>
                  <p className="section-label" style={{ marginBottom: 14, color: "#fbbf24" }}>🚨 SMART FARMING ALERTS</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {farmingAlerts.map((alert, i) => {
                      const cfg = alertColors[alert.type];
                      return (
                        <div key={i} style={{ background: cfg.bg, border: `1px solid ${cfg.text}33`, borderRadius: 12, padding: "12px 14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                            <span>{cfg.icon}</span>
                            <p style={{ fontSize: 13, fontWeight: 700, color: cfg.text }}>{alert.title}</p>
                            <span className={getRiskBadgeClass(alert.severity)} style={{ marginLeft: "auto", fontSize: 10 }}>
                              {alert.severity}
                            </span>
                          </div>
                          <p style={{ fontSize: 12, color: "#9ca3af", lineHeight: 1.5 }}>{alert.message}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              <button className="btn-secondary" style={{ flex: 1, padding: "14px", fontSize: 14 }} onClick={() => { setCurrentW(null); setDailyW(null); }}>
                ← Change Location
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
