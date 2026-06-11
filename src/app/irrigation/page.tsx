"use client";
import { useState, useEffect, useRef } from "react";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { AIRecommendationBox, LoadingState, TagList, SectionTitle } from "@/components/ui/SharedComponents";
import { generateIrrigationPlan } from "@/lib/mockAI";
import type { IrrigationInput, IrrigationResult } from "@/types";
import toast from "react-hot-toast";
import { saveReportToHistory } from "@/lib/utils";

const CROPS = [
  "Rice", "Wheat", "Maize", "Tomato", "Cotton", "Soybean", "Groundnut", "Sugarcane", "Potato", "Onion",
  "Barley", "Mustard", "Millet", "Sorghum", "Chickpea", "Chilli", "Capsicum", "Brinjal", "Cabbage", "Cauliflower",
  "Okra (Lady Finger)", "Ginger", "Turmeric", "Garlic", "Mango", "Banana", "Citrus", "Papaya", "Guava", "Coconut",
  "Coffee", "Tea", "Rubber", "Custom Crop..."
];
const SOILS = ["Sandy", "Loamy", "Clay", "Silty"];
const STAGES = ["Germination", "Seedling", "Vegetative", "Flowering", "Fruiting / Grain Filling", "Maturity / Harvest"];

interface SelectedPin { lat: number; lon: number; }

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

export default function IrrigationPage() {
  const [input, setInput] = useState<IrrigationInput>({
    cropType: "Rice",
    soilType: "Loamy",
    location: "",
    fieldSizeHectares: 1,
    growthStage: "Vegetative"
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IrrigationResult | null>(null);
  
  // Custom crop and map selection state
  const [customCrop, setCustomCrop] = useState("");
  const [showMap, setShowMap] = useState(false);
  const [pin, setPin] = useState<SelectedPin | null>(null);
  const [placeName, setPlaceName] = useState("Locating...");
  const [weatherForecast, setWeatherForecast] = useState<any>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const set = (key: keyof IrrigationInput, value: string | number | any) =>
    setInput((prev) => ({ ...prev, [key]: value }));

  // ---- Fetch 7-day forecast from Open-Meteo ----
  const fetchWeatherForecast = async (lat: number, lon: number) => {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum` +
        `&timezone=auto&forecast_days=7`;
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        return json.daily;
      }
    } catch (err) {
      console.error("Failed to fetch weather forecast for irrigation:", err);
    }
    return null;
  };

  // ---- Leaflet map init ----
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

      const map = L.map("leaflet-map", { zoomControl: true }).setView([initLat, initLon], 13);
      mapRef.current = map;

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

      const handleLocationChange = async (lat: number, lon: number) => {
        setPin({ lat, lon });
        setPlaceName("Locating...");
        const name = await reverseGeocode(lat, lon);
        setPlaceName(name);
        set("location", name);
        
        // Fetch weather forecast for the location
        const forecast = await fetchWeatherForecast(lat, lon);
        setWeatherForecast(forecast);
      };

      // Set initial pin geocoding and forecast fetch
      handleLocationChange(initLat, initLon);

      map.on("click", (e: any) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        handleLocationChange(lat, lng);
      });

      marker.on("dragend", () => {
        const { lat, lng } = marker.getLatLng();
        handleLocationChange(lat, lng);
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
      }
    };
  }, [showMap]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setResult(null);
    try {
      const finalCrop = input.cropType === "Custom Crop..." ? customCrop : input.cropType;
      if (!finalCrop.trim()) {
        toast.error("Please enter a valid crop name.");
        setLoading(false);
        return;
      }

      const payload: IrrigationInput = {
        ...input,
        cropType: finalCrop,
        latitude: pin?.lat,
        longitude: pin?.lon,
        weatherForecast
      };

      const res = await generateIrrigationPlan(payload);
      setResult(res);
      saveReportToHistory("irrigation", `${finalCrop} Irrigation Schedule`, res, undefined, input.location);
      toast.success("Irrigation plan generated! 💧");
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to generate plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Smart Irrigation" subtitle="AI-powered irrigation scheduling" icon="💧" gradient="gradient-irrigation" />
      <div style={{ padding: "16px" }}>
        {!result && !loading && (
          <form onSubmit={handleGenerate} className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="card" style={{ padding: 16 }}>
              <p className="section-label" style={{ marginBottom: 12, color: "#38bdf8" }}>CROP DETAILS</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Crop Type</label>
                  <select className="input-field" value={input.cropType} onChange={(e) => set("cropType", e.target.value)}>
                    {CROPS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>

                {input.cropType === "Custom Crop..." && (
                  <div className="fade-in-up">
                    <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Custom Crop Name</label>
                    <input type="text" className="input-field" placeholder="e.g. Dragon Fruit, Blueberry, Vanilla"
                      value={customCrop} onChange={(e) => setCustomCrop(e.target.value)} required />
                  </div>
                )}

                <div>
                  <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Growth Stage</label>
                  <select className="input-field" value={input.growthStage} onChange={(e) => set("growthStage", e.target.value)}>
                    {STAGES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Soil Type</label>
                    <select className="input-field" value={input.soilType} onChange={(e) => set("soilType", e.target.value)}>
                      {SOILS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Field Size (ha)</label>
                    <input type="number" step="0.1" min="0.1" className="input-field"
                      value={input.fieldSizeHectares} onChange={(e) => set("fieldSizeHectares", parseFloat(e.target.value))} />
                  </div>
                </div>
                
                <div>
                  <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Location</label>
                  <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                    <input type="text" className="input-field" placeholder="e.g. Krishna District, AP"
                      value={input.location} onChange={(e) => set("location", e.target.value)} style={{ flex: 1 }} />
                    <button type="button" className="btn-secondary" style={{ padding: "0 14px", flexShrink: 0, fontSize: 13, background: "rgba(14,165,233,0.1)", border: "1px solid rgba(14,165,233,0.2)", color: "#38bdf8" }}
                      onClick={() => setShowMap(!showMap)}>
                      🗺️ Map
                    </button>
                  </div>
                  {showMap && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }} className="fade-in-up">
                      <div style={{ position: "relative", height: 260, borderRadius: 12, overflow: "hidden", border: "1px solid rgba(14, 165, 233, 0.2)" }}>
                        <div id="leaflet-map" style={{ height: "100%", width: "100%" }}></div>
                        {pin && (
                          <div style={{ position: "absolute", bottom: 8, left: 8, zIndex: 1000, background: "rgba(15, 23, 42, 0.85)", padding: "4px 8px", borderRadius: 6, fontSize: 11, border: "1px solid rgba(255, 255, 255, 0.1)", color: "#f3f4f6" }}>
                            📍 {pin.lat.toFixed(4)}°, {pin.lon.toFixed(4)}°
                          </div>
                        )}
                      </div>
                      <p style={{ fontSize: 11, color: "#9ca3af", margin: 0 }}>
                        💡 Click or drag the green pin to select your exact village location. This automatically fetches the 7-day forecast.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: "100%", fontSize: 15, background: "linear-gradient(135deg, #0ea5e9, #0284c7)" }}>
              💧 Generate Irrigation Plan
            </button>
          </form>
        )}

        {loading && <div className="card" style={{ padding: 24 }}><LoadingState message="Generating smart irrigation plan..." /></div>}

        {result && !loading && (
          <div className="fade-in-up flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              {/* Left Column */}
              <div className="flex flex-col gap-4">
                {/* Alerts */}
                {(result.droughtWarning || result.overwateringAlert) && (
                  <div className={result.droughtWarning ? "alert-danger" : "alert-warning"}>
                    {result.droughtWarning ? "🔥 Drought Warning: Increase irrigation frequency" : "💦 Overwatering Alert: Reduce irrigation"}
                  </div>
                )}
                {result.alerts.map((a: string, i: number) => (
                  <div key={i} className="alert-info" style={{ fontSize: 13 }}>{a}</div>
                ))}

                {/* Summary */}
                <div className="card" style={{ padding: 20 }}>
                  <p className="section-label" style={{ marginBottom: 12, color: "#38bdf8" }}>WEEKLY PLAN SUMMARY</p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div style={{ textAlign: "center", padding: 12, background: "rgba(14,165,233,0.08)", borderRadius: 12 }}>
                      <p style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 24, color: "#38bdf8" }}>{result.totalWaterNeededMM}mm</p>
                      <p style={{ fontSize: 11, color: "#6b7280" }}>Total Water / Week</p>
                    </div>
                    <div style={{ textAlign: "center", padding: 12, background: "rgba(16,185,129,0.08)", borderRadius: 12 }}>
                      <p style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 24, color: "#10b981" }}>
                        {result.weeklySchedule.filter((d: any) => d.shouldIrrigate).length}
                      </p>
                      <p style={{ fontSize: 11, color: "#6b7280" }}>Irrigation Days</p>
                    </div>
                  </div>
                </div>

                {/* Weekly Schedule */}
                <div className="card" style={{ padding: 20 }}>
                  <SectionTitle icon="📅" title="Weekly Irrigation Schedule" gradient="gradient-irrigation" />
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {result.weeklySchedule.map((day: any) => (
                      <div key={day.day} style={{
                        display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
                        background: day.shouldIrrigate ? "rgba(14,165,233,0.08)" : "rgba(107,114,128,0.05)",
                        borderRadius: 10, border: `1px solid ${day.shouldIrrigate ? "rgba(14,165,233,0.2)" : "rgba(107,114,128,0.1)"}`
                      }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: "50%",
                          background: day.shouldIrrigate ? "rgba(14,165,233,0.2)" : "rgba(107,114,128,0.1)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 18, flexShrink: 0
                        }}>
                          {day.shouldIrrigate ? "💧" : "⏸️"}
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: 14, fontWeight: 600, color: "#f0fdf4" }}>{day.day}</p>
                          <p style={{ fontSize: 11, color: "#6b7280" }}>{day.reason}</p>
                        </div>
                        {day.shouldIrrigate && (
                          <div style={{ textAlign: "right" }}>
                            <p style={{ fontSize: 14, fontWeight: 700, color: "#38bdf8" }}>{day.amountMM}mm</p>
                            <p style={{ fontSize: 10, color: "#6b7280" }}>{day.timeOfDay}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="flex flex-col gap-4">
                {/* Water saving tips */}
                <div className="card" style={{ padding: 20 }}>
                  <SectionTitle icon="💡" title="Water Saving Tips" gradient="gradient-irrigation" />
                  <TagList items={result.waterSavingTips} color="#38bdf8" icon="💧" />
                </div>

                <AIRecommendationBox recommendation={result.recommendation} />
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              <button className="btn-secondary" onClick={() => setResult(null)} style={{ flex: 1 }}>← Recalculate</button>
              <button className="btn-primary" style={{ flex: 1, background: "linear-gradient(135deg, #0ea5e9, #0284c7)" }}
                onClick={() => toast.success("Plan saved!")}>💾 Save Plan</button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
