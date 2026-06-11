"use client";
import { useState, useEffect, useRef } from "react";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { AIRecommendationBox, LoadingState, TagList, SectionTitle, ConfidenceBar } from "@/components/ui/SharedComponents";
import { analyzeSoilHealth } from "@/lib/mockAI";
import { getSoilHealthCategory, saveReportToHistory } from "@/lib/utils";
import type { SoilInput, SoilHealthResult } from "@/types";
import toast from "react-hot-toast";

const DEFAULT_INPUT: SoilInput = {
  ph: 6.5, nitrogen: 150, phosphorus: 25, potassium: 180,
  organicMatter: 2.5, moisture: 45, texture: "Loamy", location: ""
};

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

export default function SoilAdvisorPage() {
  const [input, setInput] = useState<SoilInput>(DEFAULT_INPUT);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SoilHealthResult | null>(null);

  // Map & location state
  const [showMap, setShowMap] = useState(false);
  const [pin, setPin] = useState<SelectedPin | null>(null);
  const [placeName, setPlaceName] = useState("Locating...");
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const set = (key: keyof SoilInput, value: string | number) =>
    setInput((prev) => ({ ...prev, [key]: value }));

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
      };

      // Set initial pin geocoding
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

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setResult(null);
    try {
      const res = await analyzeSoilHealth(input);
      setResult(res);
      saveReportToHistory("soil", `Soil Analysis (${res.phStatus})`, res, undefined, input.location);
      toast.success("Soil analysis complete! 🪱");
    } catch { toast.error("Analysis failed."); }
    finally { setLoading(false); }
  };

  const healthCat = result ? getSoilHealthCategory(result.healthScore) : null;

  return (
    <AppLayout>
      <PageHeader title="Soil Health Advisor" subtitle="Enter soil data for AI analysis" icon="🪱" gradient="gradient-soil" />
      <div style={{ padding: "16px" }}>
        {!result && !loading && (
          <form onSubmit={handleAnalyze} className="fade-in-up flex flex-col gap-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
              <div className="card" style={{ padding: 16 }}>
                <p className="section-label" style={{ marginBottom: 12 }}>SOIL PROPERTIES</p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>pH Level</label>
                    <input type="number" step="0.1" min="3" max="10" className="input-field"
                      value={input.ph} onChange={(e) => set("ph", parseFloat(e.target.value))} />
                    <p style={{ fontSize: 10, color: "#4b5563", marginTop: 3 }}>Ideal: 6.0–7.5</p>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Soil Texture</label>
                    <select className="input-field" value={input.texture} onChange={(e) => set("texture", e.target.value as SoilInput["texture"])}>
                      {["Sandy", "Loamy", "Clay", "Silty", "Peaty", "Chalky"].map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="card" style={{ padding: 16 }}>
                <p className="section-label" style={{ marginBottom: 12 }}>NUTRIENT LEVELS (kg/ha)</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    { key: "nitrogen", label: "Nitrogen (N)", ideal: "120–200" },
                    { key: "phosphorus", label: "Phosphorus (P)", ideal: "20–40" },
                    { key: "potassium", label: "Potassium (K)", ideal: "150–250" },
                  ].map(({ key, label, ideal }) => (
                    <div key={key}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <label style={{ fontSize: 12, color: "#9ca3af" }}>{label}</label>
                        <span style={{ fontSize: 10, color: "#4b5563" }}>Ideal: {ideal}</span>
                      </div>
                      <input type="number" className="input-field"
                        value={input[key as keyof SoilInput] as number}
                        onChange={(e) => set(key as keyof SoilInput, parseFloat(e.target.value))} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ padding: 16 }}>
                <p className="section-label" style={{ marginBottom: 12 }}>ADDITIONAL DETAILS</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Organic Matter (%)</label>
                    <input type="number" step="0.1" min="0" max="20" className="input-field"
                      value={input.organicMatter} onChange={(e) => set("organicMatter", parseFloat(e.target.value))} />
                    <p style={{ fontSize: 10, color: "#4b5563", marginTop: 3 }}>Ideal: &gt;3%</p>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Moisture (%)</label>
                    <input type="number" min="0" max="100" className="input-field"
                      value={input.moisture} onChange={(e) => set("moisture", parseInt(e.target.value))} />
                    <p style={{ fontSize: 10, color: "#4b5563", marginTop: 3 }}>Ideal: 40–60%</p>
                  </div>
                </div>
                
                <div style={{ marginTop: 12 }}>
                  <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Location (Optional)</label>
                  <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                    <input type="text" className="input-field" placeholder="e.g. Guntur, Andhra Pradesh"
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
                        💡 Click or drag the green pin to select your farm location. This automatically sets the location name.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: "100%", fontSize: 15 }}>
              🔬 Analyze Soil Health
            </button>
          </form>
        )}

        {loading && <div className="card" style={{ padding: 24 }}><LoadingState message="Analyzing soil composition..." /></div>}

        {result && !loading && (
          <div className="fade-in-up flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              {/* Left Column */}
              <div className="flex flex-col gap-4">
                {/* Health Score Card */}
                <div className="card" style={{ padding: 20, textAlign: "center" }}>
                  <p className="section-label" style={{ marginBottom: 12 }}>SOIL HEALTH SCORE</p>
                  <div style={{
                    width: 120, height: 120, borderRadius: "50%", margin: "0 auto 16px",
                    background: `conic-gradient(${healthCat!.color} ${result.healthScore * 3.6}deg, rgba(255,255,255,0.05) 0deg)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: `0 0 30px ${healthCat!.color}40`
                  }}>
                    <div style={{ width: 100, height: 100, borderRadius: "50%", background: "var(--bg-card)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontFamily: "Outfit, sans-serif", fontWeight: 900, fontSize: 28, color: healthCat!.color }}>{result.healthScore}</span>
                      <span style={{ fontSize: 11, color: "#6b7280" }}>/ 100</span>
                    </div>
                  </div>
                  <span className="badge" style={{ background: healthCat!.color + "22", color: healthCat!.color, border: `1px solid ${healthCat!.color}44`, fontSize: 14, padding: "6px 16px" }}>
                    {healthCat!.label}
                  </span>
                  <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 16 }}>
                    <div>
                      <p style={{ fontSize: 11, color: "#6b7280" }}>pH Status</p>
                      <p style={{ fontSize: 14, fontWeight: 700, color: result.phStatus === "Neutral" ? "#34d399" : "#fbbf24" }}>{result.phStatus}</p>
                    </div>
                    <div style={{ borderLeft: "1px solid rgba(16,185,129,0.15)", paddingLeft: 16 }}>
                      <p style={{ fontSize: 11, color: "#6b7280" }}>Texture</p>
                      <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4" }}>{input.texture}</p>
                    </div>
                  </div>
                </div>

                {/* Suitable Crops */}
                <div className="card" style={{ padding: 20 }}>
                  <SectionTitle icon="🌾" title="Suitable Crops" gradient="gradient-crop" />
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {result.suitableCrops.map((c: string) => <span key={c} className="badge badge-success">{c}</span>)}
                  </div>
                </div>

                <AIRecommendationBox recommendation={result.recommendation} />
              </div>

              {/* Right Column */}
              <div className="flex flex-col gap-4">
                {/* Nutrient Levels */}
                <div className="card" style={{ padding: 20 }}>
                  <SectionTitle icon="⚗️" title="Nutrient Status" gradient="gradient-soil" />
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {[
                      { label: "Nitrogen (N)", value: result.nutrientLevels.N, score: result.nutrientLevels.N === "High" ? 85 : result.nutrientLevels.N === "Medium" ? 55 : 25 },
                      { label: "Phosphorus (P)", value: result.nutrientLevels.P, score: result.nutrientLevels.P === "High" ? 85 : result.nutrientLevels.P === "Medium" ? 55 : 25 },
                      { label: "Potassium (K)", value: result.nutrientLevels.K, score: result.nutrientLevels.K === "High" ? 85 : result.nutrientLevels.K === "Medium" ? 55 : 25 },
                    ].map((n) => (
                      <div key={n.label}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <span style={{ fontSize: 13, color: "#f0fdf4" }}>{n.label}</span>
                          <span style={{ fontSize: 13, fontWeight: 700, color: n.value === "High" ? "#34d399" : n.value === "Medium" ? "#fbbf24" : "#fb7185" }}>{n.value}</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${n.score}%`, background: n.value === "High" ? "#10b981" : n.value === "Medium" ? "#f59e0b" : "#f43f5e" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  {result.deficiencies.length > 0 && (
                    <div className="alert-warning" style={{ marginTop: 14 }}>
                      <p style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>⚠️ Deficiencies Detected</p>
                      <TagList items={result.deficiencies} color="#fbbf24" icon="!" />
                    </div>
                  )}
                </div>

                {/* Fertilizer Recs */}
                <div className="card" style={{ padding: 20 }}>
                  <SectionTitle icon="🧪" title="Fertilizer Recommendations" />
                  <TagList items={result.fertilizerRecommendations} color="#34d399" icon="✓" />
                  <div className="divider" />
                  <p className="section-label" style={{ marginBottom: 10, color: "#86efac" }}>ORGANIC ALTERNATIVES</p>
                  <TagList items={result.organicAlternatives} color="#86efac" icon="🌿" />
                </div>

                {/* Improvement Strategies */}
                <div className="card" style={{ padding: 20 }}>
                  <SectionTitle icon="📈" title="Improvement Strategies" gradient="gradient-weather" />
                  <TagList items={result.improvementStrategies} color="#8b5cf6" icon="→" />
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              <button className="btn-secondary" onClick={() => setResult(null)} style={{ flex: 1 }}>← New Analysis</button>
              <button className="btn-primary" onClick={() => toast.success("Report saved!")} style={{ flex: 1 }}>💾 Save Report</button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
