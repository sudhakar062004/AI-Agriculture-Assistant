"use client";
import Link from "next/link";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";

const SCAN_MODULES = [
  { href: "/crop-doctor", icon: "🌿", name: "Scan Crop Leaf", desc: "Detect diseases & get treatment advice", gradient: "gradient-crop", color: "#10b981", badge: "Most Used" },
  { href: "/pest-detection", icon: "🦟", name: "Scan Pest / Insect", desc: "Identify pests & get IPM advice", gradient: "gradient-pest", color: "#f59e0b", badge: null },
  { href: "/waste", icon: "♻️", name: "Scan Waste", desc: "Classify waste & get disposal guide", gradient: "gradient-waste", color: "#64748b", badge: null },
  { href: "/soil-advisor", icon: "🪱", name: "Enter Soil Data", desc: "Analyze soil health & get crop advice", gradient: "gradient-soil", color: "#92400e", badge: null },
];

const QUICK_ACCESS = [
  { href: "/weather", icon: "⛅", name: "Weather", color: "#8b5cf6" },
  { href: "/irrigation", icon: "💧", name: "Irrigation", color: "#0ea5e9" },
  { href: "/environment", icon: "🌍", name: "Environment", color: "#06b6d4" },
  { href: "/community", icon: "👥", name: "Community", color: "#8b5cf6" },
];

export default function ScanPage() {
  return (
    <AppLayout>
      <PageHeader title="Scan & Detect" subtitle="Upload images for instant AI analysis" icon="📷" gradient="gradient-crop" />
      <div style={{ padding: "16px" }}>
        <p className="section-label" style={{ marginBottom: 12 }}>IMAGE-BASED DETECTION</p>
        <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {SCAN_MODULES.map((mod) => (
            <Link key={mod.href} href={mod.href} style={{ textDecoration: "none" }}>
              <div className="card" style={{ padding: 18, display: "flex", alignItems: "center", gap: 14, cursor: "pointer", height: "100%" }}>
                <div className={`${mod.gradient}`} style={{ width: 56, height: 56, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>
                  {mod.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <p style={{ fontSize: 15, fontWeight: 700, color: "#f0fdf4" }}>{mod.name}</p>
                    {mod.badge && <span className="badge badge-success" style={{ fontSize: 9 }}>{mod.badge}</span>}
                  </div>
                  <p style={{ fontSize: 12, color: "#6b7280" }}>{mod.desc}</p>
                </div>
                <span style={{ color: mod.color, fontSize: 20 }}>→</span>
              </div>
            </Link>
          ))}
        </div>

        <p className="section-label" style={{ marginBottom: 12, marginTop: 24 }}>QUICK ACCESS</p>
        <div className="grid grid-cols-4 gap-3 md:flex md:gap-8">
          {QUICK_ACCESS.map((item) => (
            <Link key={item.href} href={item.href} style={{ textDecoration: "none" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: item.color + "22", border: `1px solid ${item.color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>
                  {item.icon}
                </div>
                <span style={{ fontSize: 11, color: "#9ca3af", textAlign: "center" }}>{item.name}</span>
              </div>
            </Link>
          ))}
        </div>

        {/* How it works */}
        <div className="card" style={{ padding: 20, marginTop: 20 }}>
          <p className="section-label" style={{ marginBottom: 14 }}>HOW IT WORKS</p>
          {[
            { step: "1", title: "Upload Image", desc: "Take a photo or upload from gallery", icon: "📸" },
            { step: "2", title: "AI Analysis", desc: "Computer vision model analyzes your image", icon: "🔍" },
            { step: "3", title: "Instant Results", desc: "Get detection results with confidence score", icon: "✅" },
            { step: "4", title: "Recommendations", desc: "Receive actionable advice from AI expert system", icon: "💡" },
          ].map((item, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", paddingBottom: i < 3 ? 14 : 0, borderBottom: i < 3 ? "1px solid rgba(16,185,129,0.08)" : "none", marginBottom: i < 3 ? 14 : 0 }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #10b981, #059669)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "white", flexShrink: 0 }}>
                {item.step}
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: "#f0fdf4" }}>{item.icon} {item.title}</p>
                <p style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
