"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/ui/SharedComponents";
import { getAQICategory } from "@/lib/utils";

const MODULES = [
  { href: "/crop-doctor", icon: "🌿", name: "AI Crop Doctor", desc: "Detect diseases from leaf images", gradient: "gradient-crop", color: "#10b981" },
  { href: "/pest-detection", icon: "🦟", name: "Pest Identifier", desc: "Identify pests & get IPM advice", gradient: "gradient-pest", color: "#f59e0b" },
  { href: "/soil-advisor", icon: "🪱", name: "Soil Advisor", desc: "Analyze soil & get crop advice", gradient: "gradient-soil", color: "#92400e" },
  { href: "/crop-calendar", icon: "📅", name: "Crop Calendar", desc: "Seasonal sowing & harvesting guide", gradient: "gradient-soil", color: "#ca8a04" },
  { href: "/irrigation", icon: "💧", name: "Smart Irrigation", desc: "AI-powered irrigation schedule", gradient: "gradient-irrigation", color: "#0ea5e9" },
  { href: "/weather", icon: "⛅", name: "Weather Intel", desc: "Farming-specific weather alerts", gradient: "gradient-weather", color: "#8b5cf6" },
  { href: "/environment", icon: "🌍", name: "Env Monitor", desc: "Air & water quality monitoring", gradient: "gradient-env", color: "#06b6d4" },
  { href: "/waste", icon: "♻️", name: "Waste Assistant", desc: "Waste segregation & recycling", gradient: "gradient-waste", color: "#64748b" },
  { href: "/chat", icon: "🤖", name: "AI Advisor Chat", desc: "Ask anything about farming", gradient: "gradient-chat", color: "#f43f5e" },
  { href: "/community", icon: "👥", name: "Farmers Community", desc: "Share, ask, and connect with others", gradient: "gradient-chat", color: "#8b5cf6" },
];

const QUICK_ACTIONS = [
  { href: "/crop-doctor", icon: "📸", label: "Scan Crop", gradient: "gradient-crop" },
  { href: "/weather", icon: "⛅", label: "Weather", gradient: "gradient-weather" },
  { href: "/community", icon: "👥", label: "Community", gradient: "gradient-chat" },
  { href: "/reports", icon: "📊", label: "Reports", gradient: "gradient-irrigation" },
];

const FARMING_TIPS = [
  "💡 Water your crops early morning to reduce evaporation by 25%",
  "🌱 Crop rotation improves soil health and breaks pest cycles",
  "♻️ Compost farm waste to create natural fertilizer",
  "⚡ Drip irrigation saves 30–40% water vs flood irrigation",
  "🔍 Regular field scouting helps detect pests before they spread",
];

const TYPE_META: Record<string, { icon: string; badge: string }> = {
  crop:        { icon: "🌿", badge: "badge-success" },
  pest:        { icon: "🦟", badge: "badge-warning" },
  soil:        { icon: "🪱", badge: "badge-info" },
  irrigation:  { icon: "💧", badge: "badge-success" },
  waste:       { icon: "♻️", badge: "badge-info" },
  weather:     { icon: "⛅", badge: "badge-info" },
  environment: { icon: "🌍", badge: "badge-info" },
};

function getBadgeClass(type: string, result: any): string {
  const risk = result?.recommendation?.riskLevel || result?.riskLevel || "Low";
  if (risk === "High") return "badge-danger";
  if (risk === "Medium") return "badge-warning";
  return "badge-success";
}

function getRelativeTimeString(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [tipIndex, setTipIndex] = useState(0);
  const [greeting, setGreeting] = useState("Good Morning");
  
  const [stats, setStats] = useState({
    totalAnalyses: 0,
    analysesTrend: "0 today",
    reportsCount: 0,
    reportsTrend: "0 new",
    aqi: 67,
    aqiCategory: "Moderate",
    waterSaved: "0L",
    waterSavedTrend: "No active plans"
  });
  const [recentAnalyses, setRecentAnalyses] = useState<any[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("agroai_user");
    if (!stored) { router.push("/"); return; }
    const currentUser = JSON.parse(stored);
    setUser(currentUser);

    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening");

    const historyKey = `agroai_history_${currentUser.id}`;
    const historyStr = localStorage.getItem(historyKey);
    if (historyStr) {
      const history = JSON.parse(historyStr);

      // 1. Total Analyses
      const total = history.length;
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayCount = history.filter((r: any) => new Date(r.createdAt) >= todayStart).length;

      // 2. Reports count
      const diagTypes = ["crop", "pest", "soil", "irrigation", "waste"];
      const reports = history.filter((r: any) => diagTypes.includes(r.type));
      const reportsToday = reports.filter((r: any) => new Date(r.createdAt) >= todayStart).length;

      // 3. AQI
      const envReports = history.filter((r: any) => r.type === "environment");
      let latestAqi = 67;
      let latestAqiCat = "Moderate";
      if (envReports.length > 0) {
        latestAqi = envReports[0].result?.airQuality?.aqi ?? 67;
        latestAqiCat = envReports[0].result?.airQuality?.aqiCategory ?? "Moderate";
      }

      // 4. Water Saved
      const irrigationReports = history.filter((r: any) => r.type === "irrigation");
      let waterSavedLiters = 0;
      irrigationReports.forEach((r: any) => {
        const schedule = r.result?.weeklySchedule || [];
        const skippedDays = schedule.filter((d: any) => !d.shouldIrrigate).length;
        waterSavedLiters += skippedDays * 170; // 170L saved per skipped day
      });

      setStats({
        totalAnalyses: total,
        analysesTrend: `↑ ${todayCount} today`,
        reportsCount: reports.length,
        reportsTrend: `↑ ${reportsToday} new`,
        aqi: latestAqi,
        aqiCategory: latestAqiCat,
        waterSaved: waterSavedLiters > 0 ? `${waterSavedLiters}L` : "0L",
        waterSavedTrend: irrigationReports.length > 0 ? "This week" : "No active plans"
      });

      // 5. Recent Analyses (latest 3)
      const mappedRecent = history.slice(0, 3).map((r: any) => {
        const meta = TYPE_META[r.type] || { icon: "📋", badge: "badge-info" };
        let text = r.title;
        if (r.type === "crop") text = r.result?.diseaseName || r.title;
        else if (r.type === "pest") text = r.result?.pestName || r.title;
        else if (r.type === "soil") text = `Soil Score: ${r.result?.healthScore || "—"}/100`;
        else if (r.type === "irrigation") text = `${r.title}`;
        else if (r.type === "environment") text = `Air Quality checked: ${r.result?.airQuality?.aqi} AQI`;

        return {
          icon: meta.icon,
          text,
          time: getRelativeTimeString(r.createdAt),
          badge: getBadgeClass(r.type, r.result)
        };
      });
      setRecentAnalyses(mappedRecent);

      // Async live AQI fetch if coordinates are available in history
      const geoReport = history.find((r: any) => r.result?.lat || r.result?.latitude);
      if (geoReport) {
        const lat = geoReport.result?.lat || geoReport.result?.latitude;
        const lon = geoReport.result?.lon || geoReport.result?.longitude;
        if (lat && lon) {
          fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi`)
            .then(res => res.json())
            .then(json => {
              const aqiVal = json.current?.european_aqi;
              if (aqiVal !== undefined) {
                setStats(prev => ({
                  ...prev,
                  aqi: aqiVal,
                  aqiCategory: getAQICategory(aqiVal)
                }));
              }
            })
            .catch(err => console.error("Error fetching live AQI for dashboard:", err));
        }
      }
    }

    const interval = setInterval(() => setTipIndex((i) => (i + 1) % FARMING_TIPS.length), 5000);
    return () => clearInterval(interval);
  }, [router]);

  if (!user) return null;

  return (
    <AppLayout>
      <PageHeader
        title="AgroAI Dashboard"
        subtitle={`${greeting}, ${user.name} 👋`}
        icon="🌾"
        action={
          <Link href="/profile" style={{ textDecoration: "none" }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg, #10b981, #059669)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
              👤
            </div>
          </Link>
        }
      />

      <div style={{ padding: "16px 16px 0" }}>
        {/* Scrolling tip banner */}
        <div className="alert-success" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, overflow: "hidden" }}>
          <span style={{ flexShrink: 0 }}>🌿</span>
          <p style={{ fontSize: 13, lineHeight: 1.4, transition: "opacity 0.3s" }}>{FARMING_TIPS[tipIndex]}</p>
        </div>

        {/* Quick Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10, marginBottom: 16 }}>
          <StatCard icon="🔬" label="Total Analyses" value={stats.totalAnalyses} trend={stats.analysesTrend} />
          <StatCard icon="📋" label="Reports" value={stats.reportsCount} color="#f59e0b" trend={stats.reportsTrend} />
          <StatCard icon="🌡️" label="AQI Today" value={stats.aqi} color="#38bdf8" trend={stats.aqiCategory} />
          <StatCard icon="💧" label="Water Saved" value={stats.waterSaved} color="#0ea5e9" trend={stats.waterSavedTrend} />
        </div>

        {/* Quick Actions */}
        <p className="section-label" style={{ marginBottom: 10 }}>Quick Actions</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 20 }}>
          {QUICK_ACTIONS.map((qa) => (
            <Link key={qa.href} href={qa.href} style={{ textDecoration: "none" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div className={`${qa.gradient}`} style={{ width: 52, height: 52, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
                  {qa.icon}
                </div>
                <span style={{ fontSize: 10, color: "#9ca3af", fontWeight: 500, textAlign: "center" }}>{qa.label}</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Modules Grid */}
        <p className="section-label" style={{ marginBottom: 10 }}>All AI Modules</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }} className="stagger">
          {MODULES.map((mod) => (
            <Link key={mod.href} href={mod.href} style={{ textDecoration: "none" }}>
              <div className="card" style={{ padding: 16, cursor: "pointer", transition: "all 0.3s ease" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = mod.color + "50"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(16,185,129,0.15)"; }}>
                <div className={`${mod.gradient}`} style={{ width: 44, height: 44, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 10 }}>
                  {mod.icon}
                </div>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#f0fdf4", marginBottom: 3 }}>{mod.name}</p>
                <p style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.4 }}>{mod.desc}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent Activity */}
        <p className="section-label" style={{ marginBottom: 10 }}>Recent Analyses</p>
        <div className="card" style={{ padding: 16, marginBottom: 16 }}>
          {recentAnalyses.length === 0 ? (
            <div style={{ textAlign: "center", padding: "12px 0", color: "#6b7280" }}>
              <p style={{ fontSize: 13 }}>No recent analyses yet. Start scanning above! 🌿</p>
            </div>
          ) : (
            recentAnalyses.map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < recentAnalyses.length - 1 ? "1px solid rgba(16,185,129,0.08)" : "none" }}>
                <span style={{ fontSize: 20 }}>{item.icon}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, color: "#f0fdf4" }}>{item.text}</p>
                  <p style={{ fontSize: 11, color: "#6b7280" }}>{item.time}</p>
                </div>
                <Link href="/reports" style={{ textDecoration: "none" }}>
                  <span className={`badge ${item.badge}`} style={{ cursor: "pointer" }}>View</span>
                </Link>
              </div>
            ))
          )}
        </div>

        {/* Admin quick access */}
        <Link href="/admin" style={{ textDecoration: "none" }}>
          <div className="card" style={{ padding: "14px 16px", marginBottom: 8, display: "flex", alignItems: "center", gap: 12, background: "rgba(139,92,246,0.05)", borderColor: "rgba(139,92,246,0.2)" }}>
            <span style={{ fontSize: 20 }}>⚙️</span>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: "#f0fdf4" }}>Admin Dashboard</p>
              <p style={{ fontSize: 11, color: "#6b7280" }}>System monitoring & analytics</p>
            </div>
            <span style={{ color: "#8b5cf6" }}>→</span>
          </div>
        </Link>
      </div>
    </AppLayout>
  );
}
