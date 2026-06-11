"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { SectionTitle } from "@/components/ui/SharedComponents";
import toast from "react-hot-toast";

const COMMON_CROPS = [
  "Rice (Paddy)", "Wheat", "Maize", "Cotton", "Soybean", "Mustard", "Chickpea (Gram)", "Potato", "Sugarcane", "Tomato", "Onion", "Other (Custom)"
];

const SEASONS = [
  { id: "kharif", name: "Kharif (Monsoon)", period: "June to October" },
  { id: "rabi", name: "Rabi (Winter)", period: "November to March" },
  { id: "zaid", name: "Zaid (Summer)", period: "March to June" }
];

export default function CropCalendarPage() {
  const [form, setForm] = useState({
    cropName: "Rice (Paddy)",
    customCrop: "",
    location: "",
    lat: 17.3850,
    lon: 78.4867
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const reverseGeocode = async (lat: number, lon: number): Promise<string> => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=14&addressdetails=1`, { headers: { "Accept-Language": "en" } });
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

  useEffect(() => {
    if (result) return; // Don't render map if showing results

    const initMap = () => {
      const L = (window as any).L;
      if (!L || mapRef.current) return;

      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map("calendar-map", { zoomControl: true }).setView([form.lat, form.lon], 10);
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      }).addTo(map);

      const marker = L.marker([form.lat, form.lon], { draggable: true }).addTo(map);
      markerRef.current = marker;

      const handleLocationChange = async (lat: number, lon: number) => {
        setForm(prev => ({ ...prev, lat, lon, location: "Locating..." }));
        const name = await reverseGeocode(lat, lon);
        setForm(prev => ({ ...prev, location: name }));
      };

      if (!form.location) handleLocationChange(form.lat, form.lon);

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
      script.onload = () => setTimeout(initMap, 100);
      document.head.appendChild(script);
    } else {
      setTimeout(initMap, 100);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [result]);

  const handleGenerate = async () => {
    const finalCrop = form.cropName === "Other (Custom)" ? form.customCrop : form.cropName;
    if (!finalCrop.trim()) {
      toast.error("Please specify a crop");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/crop-calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cropName: finalCrop,
          location: form.location,
          latitude: form.lat,
          longitude: form.lon
        }),
      });

      if (!res.ok) throw new Error("Failed to generate calendar");
      const data = await res.json();
      setResult(data.result);

      // Save to history
      const storedUser = localStorage.getItem("agroai_user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        const historyKey = `agroai_history_${user.id}`;
        const historyStr = localStorage.getItem(historyKey);
        const history = historyStr ? JSON.parse(historyStr) : [];
        history.push({
          id: Date.now().toString(),
          type: "crop-calendar",
          title: `Crop Calendar: ${finalCrop}`,
          result: data.result,
          createdAt: new Date().toISOString()
        });
        localStorage.setItem(historyKey, JSON.stringify(history));
      }

      toast.success("Crop Calendar Generated!");
    } catch (error) {
      console.error(error);
      toast.error("Generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const set = (key: string, value: any) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <AppLayout>
      <PageHeader title="Crop Calendar" subtitle="AI-driven seasonal guide" icon="📅" gradient="gradient-soil" />
      
      <div style={{ padding: "16px" }}>
        {!result ? (
          <div className="fade-in-up">
            <div className="grid gap-4 items-start mb-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
              <div className="card" style={{ padding: 16 }}>
                <SectionTitle icon="🌱" title="Select Crop" gradient="gradient-crop" />
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 6 }}>Crop Type</label>
                  <select className="input-field" value={form.cropName} onChange={(e) => set("cropName", e.target.value)}>
                    {COMMON_CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {form.cropName === "Other (Custom)" && (
                  <div className="fade-in-up" style={{ marginBottom: 16 }}>
                    <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 6 }}>Custom Crop Name</label>
                    <input className="input-field" placeholder="e.g. Dragon Fruit" value={form.customCrop} onChange={(e) => set("customCrop", e.target.value)} />
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: 16 }}>
                <SectionTitle icon="📍" title="Select Location" gradient="gradient-weather" />
                <div style={{ width: "100%", height: 200, borderRadius: 12, overflow: "hidden", marginBottom: 12, border: "1px solid rgba(255,255,255,0.05)", position: "relative", zIndex: 1 }}>
                  <div id="calendar-map" style={{ width: "100%", height: "100%" }} />
                </div>
                <input className="input-field" value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="Locating..." />
                <p style={{ fontSize: 11, color: "#6b7280", marginTop: 8 }}>💡 The AI uses location to analyze local climate for precise sowing dates.</p>
              </div>
            </div>

            <button className="btn-primary" style={{ width: "100%", padding: "14px", fontSize: 16, fontWeight: 700 }} onClick={handleGenerate} disabled={loading}>
              {loading ? "Generating Calendar..." : "Generate AI Crop Calendar"}
            </button>

            {/* General Awareness Section */}
            <div style={{ marginTop: 30 }}>
              <p className="section-label" style={{ marginBottom: 10 }}>GENERAL SEASONS IN INDIA</p>
              <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))" }}>
                {SEASONS.map(s => (
                  <div key={s.id} style={{ padding: "12px 16px", background: "rgba(255,255,255,0.03)", borderRadius: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "#f0fdf4" }}>{s.name}</span>
                    <span style={{ fontSize: 12, color: "#9ca3af" }}>{s.period}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="fade-in-up">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <h2 style={{ fontFamily: "Outfit, sans-serif", fontSize: 24, fontWeight: 800, color: "#f0fdf4" }}>{result.cropName}</h2>
                <p style={{ fontSize: 14, color: "#a78bfa" }}>📍 {result.location}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <span className="badge badge-success">Confidence: {result.confidenceScore}%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="card" style={{ padding: 12, background: "linear-gradient(135deg, rgba(16,185,129,0.1), transparent)", border: "1px solid rgba(16,185,129,0.2)" }}>
                    <p style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>Optimal Sowing</p>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4" }}>{result.optimalSowing}</p>
                  </div>
                  <div className="card" style={{ padding: 12, background: "linear-gradient(135deg, rgba(245,158,11,0.1), transparent)", border: "1px solid rgba(245,158,11,0.2)" }}>
                    <p style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>Optimal Harvesting</p>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4" }}>{result.optimalHarvesting}</p>
                  </div>
                </div>

                <div className="card" style={{ padding: 16 }}>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p style={{ fontSize: 18, marginBottom: 4 }}>⏱️</p>
                      <p style={{ fontSize: 10, color: "#9ca3af" }}>Duration</p>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0" }}>{result.durationDays} Days</p>
                    </div>
                    <div>
                      <p style={{ fontSize: 18, marginBottom: 4 }}>🪱</p>
                      <p style={{ fontSize: 10, color: "#9ca3af" }}>Ideal Soil</p>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0" }}>{result.idealSoil}</p>
                    </div>
                    <div>
                      <p style={{ fontSize: 18, marginBottom: 4 }}>💧</p>
                      <p style={{ fontSize: 10, color: "#9ca3af" }}>Water Needs</p>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0" }}>{result.waterRequirements}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <SectionTitle icon="💡" title="Pro Tips" gradient="gradient-weather" />
                  <div className="card" style={{ padding: 16 }}>
                    <ul style={{ paddingLeft: 16, margin: 0, color: "#cbd5e1", fontSize: 13, lineHeight: 1.6 }}>
                      {result.proTips.map((tip: string, i: number) => (
                        <li key={i} style={{ marginBottom: 8 }}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <SectionTitle icon="📅" title="Growing Schedule" gradient="gradient-soil" />
                <div className="card" style={{ padding: 16, marginBottom: 16 }}>
                  <div style={{ position: "relative", borderLeft: "2px solid rgba(16,185,129,0.3)", marginLeft: 8, paddingLeft: 16, display: "flex", flexDirection: "column", gap: 20 }}>
                    {result.schedule.map((phase: any, i: number) => (
                      <div key={i} style={{ position: "relative" }}>
                        <div style={{ position: "absolute", left: -25, top: 0, width: 16, height: 16, borderRadius: "50%", background: "#10b981", border: "3px solid #111827" }} />
                        <p style={{ fontSize: 12, color: "#10b981", fontWeight: 700, marginBottom: 2 }}>{phase.duration}</p>
                        <p style={{ fontSize: 14, fontWeight: 600, color: "#f0fdf4", marginBottom: 4 }}>{phase.phase}</p>
                        <p style={{ fontSize: 12, color: "#9ca3af", lineHeight: 1.5 }}>{phase.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button className="btn-secondary" style={{ flex: 1, padding: "14px", fontSize: 14 }} onClick={() => setResult(null)}>
                New Calendar
              </button>
              <Link href="/irrigation" style={{ flex: 1, textDecoration: "none" }}>
                <button className="btn-primary" style={{ width: "100%", padding: "14px", fontSize: 14 }}>
                  Plan Irrigation
                </button>
              </Link>
            </div>
          </div>
        )}
        
        <div style={{ height: 24 }} />
      </div>
    </AppLayout>
  );
}
