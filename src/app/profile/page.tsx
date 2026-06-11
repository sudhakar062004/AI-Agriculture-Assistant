"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { getLanguageLabel } from "@/lib/utils";
import type { UserProfile, Language } from "@/types";
import toast from "react-hot-toast";

const CROP_OPTIONS = ["Rice", "Wheat", "Maize", "Tomato", "Cotton", "Soybean", "Groundnut", "Sugarcane", "Potato", "Onion"];
const SOIL_OPTIONS = ["Sandy", "Loamy", "Clay", "Silty", "Peaty", "Chalky"];
const LANG_OPTIONS: Language[] = ["en", "te", "hi"];

// ---- Toggle Switch Component ----
function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      style={{
        width: 48,
        height: 26,
        borderRadius: 13,
        border: "none",
        padding: 2,
        cursor: "pointer",
        background: checked
          ? "linear-gradient(135deg, #10b981, #059669)"
          : "rgba(255,255,255,0.1)",
        transition: "background 0.3s ease",
        display: "flex",
        alignItems: "center",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: 22,
          height: 22,
          borderRadius: "50%",
          background: "#fff",
          boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
          transform: checked ? "translateX(22px)" : "translateX(0)",
          transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      />
    </button>
  );
}

// ---- Settings interfaces ----
interface AppSettings {
  pushNotifications: boolean;
  language: Language;
  theme: "dark" | "light";
  locationServices: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  pushNotifications: true,
  language: "en",
  theme: "dark",
  locationServices: true,
};

function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  const stored = localStorage.getItem("agroai_settings");
  if (!stored) return DEFAULT_SETTINGS;
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) }; }
  catch { return DEFAULT_SETTINGS; }
}

function saveSettings(settings: AppSettings) {
  localStorage.setItem("agroai_settings", JSON.stringify(settings));
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Partial<UserProfile> | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<UserProfile>>({});
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [stats, setStats] = useState({ scans: 0, reports: 0, chats: 0, daysActive: 0 });
  const [showMap, setShowMap] = useState(false);
  const [pin, setPin] = useState<{lat: number; lon: number} | null>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem("agroai_user");
    if (!stored) { router.push("/"); return; }
    const user = JSON.parse(stored);
    setProfile(user);
    setForm(user);

    // Load settings
    const s = loadSettings();
    // Sync language from profile if not set
    if (user.language) s.language = user.language;
    setSettings(s);

    // Calculate real usage stats
    const historyKey = `agroai_history_${user.id}`;
    const historyStr = localStorage.getItem(historyKey);
    const history = historyStr ? JSON.parse(historyStr) : [];

    const chatKey = `agroai_chat_${user.id}`;
    const chatStr = localStorage.getItem(chatKey);
    const chatMsgs = chatStr ? JSON.parse(chatStr) : [];

    // Days active = days since account creation
    const createdAt = user.createdAt ? new Date(user.createdAt) : new Date();
    const daysActive = Math.max(1, Math.ceil((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24)));

    setStats({
      scans: history.length,
      reports: history.length,
      chats: chatMsgs.length,
      daysActive,
    });
  }, [router]);

  const set = (key: string, value: string | number | string[]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    saveSettings(updated);

    // If language changed, also update profile
    if (key === "language") {
      const updatedProfile = { ...profile, language: value as Language };
      localStorage.setItem("agroai_user", JSON.stringify(updatedProfile));
      setProfile(updatedProfile);
      setForm((prev) => ({ ...prev, language: value as Language }));
    }
  };

  const handleSave = () => {
    const updated = { ...profile, ...form };
    localStorage.setItem("agroai_user", JSON.stringify(updated));
    setProfile(updated);
    setEditing(false);
    // Also sync language to settings
    if (form.language) {
      updateSetting("language", form.language);
    }
    toast.success("Profile updated! ✅");
  };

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

      const map = L.map("profile-map", { zoomControl: true }).setView([initLat, initLon], 13);
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      }).addTo(map);

      const profileIcon = L.divIcon({
        className: "",
        html: `<div style="width:36px;height:36px;border-radius:50% 50% 50% 0;background:linear-gradient(135deg,#10b981,#059669);border:3px solid #fff;box-shadow:0 3px 12px rgba(16,185,129,0.6);transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;"><span style="transform:rotate(45deg);font-size:16px">📍</span></div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
      });

      const marker = L.marker([initLat, initLon], { draggable: true, icon: profileIcon }).addTo(map);
      markerRef.current = marker;

      const handleLocationChange = async (lat: number, lon: number) => {
        setPin({ lat, lon });
        set("location", "Locating...");
        const name = await reverseGeocode(lat, lon);
        set("location", name);
      };

      if (!pin) handleLocationChange(initLat, initLon);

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
        markerRef.current = null;
      }
    };
  }, [showMap, pin]);

  const handleLogout = () => {
    localStorage.removeItem("agroai_user");
    toast.success("Logged out successfully");
    router.push("/");
  };

  if (!profile) return null;

  return (
    <AppLayout>
      <PageHeader title="My Profile" subtitle="Manage your farming details" icon="👤" gradient="gradient-crop" />
      <div style={{ padding: "16px" }}>
        {/* Profile Card */}
        <div style={{
          background: "linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(10,15,20,0) 100%)",
          border: "1px solid rgba(16,185,129,0.2)", borderRadius: 20, padding: 24,
          textAlign: "center", marginBottom: 16
        }}>
          <div style={{
            width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, #10b981, #059669)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, margin: "0 auto 14px"
          }}>
            👤
          </div>
          <h2 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 22, color: "#f0fdf4" }}>{profile.name || "Farmer"}</h2>
          <p style={{ fontSize: 13, color: "#6b7280", marginTop: 4 }}>{profile.email}</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 12 }}>
            <span className="badge badge-success">{profile.role === "admin" ? "👑 Admin" : "👨‍🌾 Farmer"}</span>
            <span className="badge badge-info">🌐 {getLanguageLabel(settings.language)}</span>
          </div>
        </div>

        {!editing ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Farm Details */}
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <p className="section-label">FARM DETAILS</p>
                <button onClick={() => setEditing(true)} style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 8, padding: "6px 14px", color: "#10b981", fontSize: 13, cursor: "pointer" }}>
                  ✏️ Edit
                </button>
              </div>
              {[
                { label: "Farm Name", value: profile.farmName || "Not set" },
                { label: "Location", value: profile.location || "Not set" },
                { label: "Farm Size", value: profile.farmSizeHectares ? `${profile.farmSizeHectares} hectares` : "Not set" },
                { label: "Soil Type", value: profile.soilType || "Not set" },
                { label: "Primary Language", value: getLanguageLabel(settings.language) },
              ].map((item) => (
                <div key={item.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid rgba(16,185,129,0.05)" }}>
                  <p style={{ fontSize: 13, color: "#6b7280" }}>{item.label}</p>
                  <p style={{ fontSize: 13, fontWeight: 600, color: item.value === "Not set" ? "#4b5563" : "#f0fdf4" }}>{item.value}</p>
                </div>
              ))}

              {profile.cropTypes && profile.cropTypes.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  <p style={{ fontSize: 12, color: "#6b7280", marginBottom: 8 }}>Crops Grown</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {profile.cropTypes.map((c) => <span key={c} className="badge badge-success">{c}</span>)}
                  </div>
                </div>
              )}
            </div>

            {/* Usage Stats - now dynamic */}
            <div className="card" style={{ padding: 20 }}>
              <p className="section-label" style={{ marginBottom: 14 }}>MY USAGE STATS</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[
                  { icon: "🔬", label: "Total Scans", value: stats.scans.toString() },
                  { icon: "📊", label: "Reports", value: stats.reports.toString() },
                  { icon: "💬", label: "Chat Messages", value: stats.chats.toString() },
                  { icon: "📅", label: "Days Active", value: stats.daysActive.toString() },
                ].map((s) => (
                  <div key={s.label} style={{ textAlign: "center", padding: "12px 8px", background: "rgba(16,185,129,0.05)", borderRadius: 12 }}>
                    <span style={{ fontSize: 24 }}>{s.icon}</span>
                    <p style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 20, color: "#10b981", marginTop: 4 }}>{s.value}</p>
                    <p style={{ fontSize: 11, color: "#6b7280" }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Settings - NOW FUNCTIONAL */}
            <div className="card" style={{ padding: 20 }}>
              <p className="section-label" style={{ marginBottom: 14 }}>SETTINGS</p>

              {/* Push Notifications Toggle */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid rgba(16,185,129,0.05)" }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ fontSize: 18 }}>🔔</span>
                  <div>
                    <p style={{ fontSize: 13, color: "#f0fdf4" }}>Push Notifications</p>
                    <p style={{ fontSize: 11, color: "#4b5563", marginTop: 1 }}>Get alerts for weather & pest risks</p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.pushNotifications}
                  onChange={(v) => {
                    updateSetting("pushNotifications", v);
                    toast.success(v ? "Notifications enabled 🔔" : "Notifications disabled 🔕");
                  }}
                />
              </div>

              {/* Language Picker */}
              <div style={{ padding: "12px 0", borderBottom: "1px solid rgba(16,185,129,0.05)" }}>
                <div
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
                  onClick={() => setShowLangPicker(!showLangPicker)}
                >
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <span style={{ fontSize: 18 }}>🌐</span>
                    <div>
                      <p style={{ fontSize: 13, color: "#f0fdf4" }}>Language</p>
                      <p style={{ fontSize: 11, color: "#4b5563", marginTop: 1 }}>App display language</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 13, color: "#10b981", fontWeight: 600 }}>{getLanguageLabel(settings.language)}</span>
                    <span style={{ fontSize: 10, color: "#6b7280", transform: showLangPicker ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▼</span>
                  </div>
                </div>
                {showLangPicker && (
                  <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {LANG_OPTIONS.map((lang) => {
                      const isActive = settings.language === lang;
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => {
                            updateSetting("language", lang);
                            setShowLangPicker(false);
                            toast.success(`Language set to ${getLanguageLabel(lang)} 🌐`);
                          }}
                          style={{
                            flex: 1,
                            padding: "10px 14px",
                            borderRadius: 12,
                            fontSize: 13,
                            fontWeight: isActive ? 700 : 400,
                            cursor: "pointer",
                            background: isActive
                              ? "linear-gradient(135deg, rgba(16,185,129,0.25), rgba(16,185,129,0.15))"
                              : "rgba(255,255,255,0.04)",
                            border: isActive
                              ? "1px solid rgba(16,185,129,0.5)"
                              : "1px solid rgba(255,255,255,0.08)",
                            color: isActive ? "#34d399" : "#9ca3af",
                            transition: "all 0.2s ease",
                          }}
                        >
                          {lang === "en" ? "🇺🇸" : "🇮🇳"} {getLanguageLabel(lang)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Theme Toggle */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid rgba(16,185,129,0.05)" }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ fontSize: 18 }}>{settings.theme === "dark" ? "🌙" : "☀️"}</span>
                  <div>
                    <p style={{ fontSize: 13, color: "#f0fdf4" }}>Theme</p>
                    <p style={{ fontSize: 11, color: "#4b5563", marginTop: 1 }}>Switch appearance mode</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = settings.theme === "dark" ? "light" : "dark";
                    updateSetting("theme", next);
                    toast(next === "dark" ? "Dark mode activated 🌙" : "Light mode activated ☀️", { icon: next === "dark" ? "🌙" : "☀️" });
                  }}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 20,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    background: settings.theme === "dark"
                      ? "rgba(139,92,246,0.15)"
                      : "rgba(251,191,36,0.15)",
                    border: settings.theme === "dark"
                      ? "1px solid rgba(139,92,246,0.3)"
                      : "1px solid rgba(251,191,36,0.3)",
                    color: settings.theme === "dark" ? "#a78bfa" : "#fbbf24",
                    transition: "all 0.3s ease",
                  }}
                >
                  {settings.theme === "dark" ? "🌙 Dark Mode" : "☀️ Light Mode"}
                </button>
              </div>

              {/* Location Services Toggle */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0" }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ fontSize: 18 }}>📍</span>
                  <div>
                    <p style={{ fontSize: 13, color: "#f0fdf4" }}>Location Services</p>
                    <p style={{ fontSize: 11, color: "#4b5563", marginTop: 1 }}>Auto-detect farm location</p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.locationServices}
                  onChange={(v) => {
                    updateSetting("locationServices", v);
                    toast.success(v ? "Location services enabled 📍" : "Location services disabled");
                  }}
                />
              </div>
            </div>

            <button onClick={handleLogout} style={{
              width: "100%", padding: "14px", background: "rgba(244,63,94,0.1)",
              border: "1px solid rgba(244,63,94,0.3)", borderRadius: 12,
              color: "#fb7185", fontSize: 14, fontWeight: 700, cursor: "pointer"
            }}>
              🚪 Sign Out
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="card" style={{ padding: 20 }}>
              <p className="section-label" style={{ marginBottom: 14 }}>EDIT PROFILE</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Full Name</label>
                  <input className="input-field" value={form.name || ""} onChange={(e) => set("name", e.target.value)} />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Farm Name</label>
                  <input className="input-field" placeholder="e.g. Green Valley Farm" value={form.farmName || ""} onChange={(e) => set("farmName", e.target.value)} />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Location</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input className="input-field" placeholder="e.g. Guntur, Andhra Pradesh" value={form.location || ""} onChange={(e) => set("location", e.target.value)} style={{ flex: 1 }} />
                    <button type="button" onClick={() => setShowMap(!showMap)} style={{ background: showMap ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.05)", border: `1px solid ${showMap ? "rgba(16,185,129,0.4)" : "rgba(16,185,129,0.15)"}`, borderRadius: 12, padding: "0 14px", color: showMap ? "#34d399" : "#10b981", cursor: "pointer", fontSize: 16 }}>
                      📍
                    </button>
                  </div>
                </div>

                {showMap && (
                  <div className="card fade-in-up" style={{ padding: 12, border: "1px solid rgba(16,185,129,0.3)" }}>
                    <div style={{ width: "100%", height: 260, borderRadius: 12, overflow: "hidden", position: "relative", zIndex: 1 }}>
                      <div id="profile-map" style={{ width: "100%", height: "100%" }} />
                    </div>
                    <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 8, textAlign: "center" }}>
                      💡 Click or drag the green pin to select your farm location. This automatically sets the location name.
                    </p>
                  </div>
                )}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Farm Size (ha)</label>
                    <input type="number" step="0.1" className="input-field" value={form.farmSizeHectares || ""} onChange={(e) => set("farmSizeHectares", parseFloat(e.target.value))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Soil Type</label>
                    <select className="input-field" value={form.soilType || "Loamy"} onChange={(e) => set("soilType", e.target.value)}>
                      {SOIL_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}>Language</label>
                  <select className="input-field" value={form.language || "en"} onChange={(e) => set("language", e.target.value as Language)}>
                    {LANG_OPTIONS.map((l) => <option key={l} value={l}>{getLanguageLabel(l)}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 6 }}>Crops Grown</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {CROP_OPTIONS.map((crop) => {
                      const selected = (form.cropTypes || []).includes(crop);
                      return (
                        <button key={crop} type="button" onClick={() => {
                          const curr = form.cropTypes || [];
                          set("cropTypes", selected ? curr.filter((c) => c !== crop) : [...curr, crop]);
                        }} style={{
                          padding: "5px 12px", borderRadius: 20, fontSize: 12, cursor: "pointer",
                          background: selected ? "rgba(16,185,129,0.2)" : "rgba(16,185,129,0.05)",
                          border: `1px solid ${selected ? "rgba(16,185,129,0.4)" : "rgba(16,185,129,0.15)"}`,
                          color: selected ? "#34d399" : "#6b7280", transition: "all 0.2s"
                        }}>
                          {crop}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-secondary" onClick={() => setEditing(false)} style={{ flex: 1 }}>Cancel</button>
              <button className="btn-primary" onClick={handleSave} style={{ flex: 1 }}>💾 Save Profile</button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
