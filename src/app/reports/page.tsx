"use client";
import { useState, useEffect } from "react";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import toast from "react-hot-toast";
import Link from "next/link";

const TYPE_META: Record<string, { icon: string; label: string; color: string }> = {
  crop:          { icon: "🌿", label: "Crop Doctor",      color: "#10b981" },
  pest:          { icon: "🦟", label: "Pest",              color: "#f59e0b" },
  soil:          { icon: "🪱", label: "Soil",              color: "#92400e" },
  irrigation:    { icon: "💧", label: "Irrigation",       color: "#0ea5e9" },
  waste:         { icon: "♻️", label: "Waste",             color: "#8b5cf6" },
  weather:       { icon: "⛅", label: "Weather",           color: "#a78bfa" },
  environment:   { icon: "🌍", label: "Environment",      color: "#34d399" },
  "crop-calendar": { icon: "📅", label: "Crop Calendar", color: "#ca8a04" },
};

const riskColors: Record<string, string> = { Low: "#34d399", Medium: "#fbbf24", High: "#fb7185" };
const FILTER_TYPES = ["All", "crop", "pest", "soil", "irrigation", "waste", "weather", "environment", "crop-calendar"];

function getRiskFromResult(result: any): string {
  return result?.recommendation?.riskLevel || result?.riskLevel || "Low";
}

function getConfidenceFromResult(result: any): number {
  return result?.confidenceScore || result?.recommendation?.confidenceScore || result?.healthScore || 85;
}

function getTitleFromResult(type: string, result: any, title: string): string {
  if (title) return title;
  if (type === "crop")        return result?.diseaseName || "Crop Analysis";
  if (type === "pest")        return result?.pestName    || "Pest Identified";
  if (type === "soil")        return `Soil Score: ${result?.healthScore || "—"}/100`;
  if (type === "irrigation")  return "Irrigation Plan Generated";
  if (type === "waste")       return `${result?.category || "Waste"} — ${result?.subCategory || ""}`;
  if (type === "weather")     return `Weather: ${result?.location || title}`;
  if (type === "environment") return `Environment: ${result?.location || title}`;
  return title;
}

export default function ReportsPage() {
  const [filter, setFilter] = useState("All");
  const [reports, setReports] = useState<any[]>([]);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const userStored = localStorage.getItem("agroai_user");
    if (!userStored) return;
    const user = JSON.parse(userStored);
    setUserName(user.name || "User");
    const historyKey = `agroai_history_${user.id}`;
    const historyStr = localStorage.getItem(historyKey);
    if (historyStr) {
      setReports(JSON.parse(historyStr));
    }
  }, []);

  const filtered = filter === "All" ? reports : reports.filter((r) => r.type === filter);

  const downloadCSV = () => {
    const headers = ["ID", "Type", "Title", "Risk Level", "Confidence", "Date", "Location"];
    const rows = filtered.map((r) => {
      const risk = getRiskFromResult(r.result);
      const conf = getConfidenceFromResult(r.result);
      const title = getTitleFromResult(r.type, r.result, r.title);
      return [r.id, r.type, `"${title}"`, risk, conf + "%", new Date(r.createdAt).toLocaleString(), `"${r.location || ""}"`];
    });
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agroai-reports-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported! 📊");
  };

  const downloadPDF = () => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html><head><title>AgroAI Reports</title>
        <style>body{font-family:Arial,sans-serif;padding:20px;} h1{color:#1a4731;} .report{margin:20px 0;padding:16px;border:1px solid #ddd;border-radius:8px;} .badge{display:inline-block;padding:2px 8px;border-radius:12px;font-size:12px;font-weight:bold;}</style>
        </head><body>
        <h1>🌾 AgroAI Analysis Reports — ${userName}</h1>
        <p>Generated: ${new Date().toLocaleString()}</p>
        ${filtered.map((r) => {
          const title = getTitleFromResult(r.type, r.result, r.title);
          const risk = getRiskFromResult(r.result);
          const conf = getConfidenceFromResult(r.result);
          return `<div class="report"><h3>${TYPE_META[r.type]?.icon || "📋"} ${title}</h3><p>Type: ${r.type} | Risk: <strong>${risk}</strong> | Confidence: <strong>${conf}%</strong></p><p>Date: ${new Date(r.createdAt).toLocaleString()}</p></div>`;
        }).join("")}
        </body></html>
      `);
      printWindow.print();
    }
    toast.success("PDF ready to print! 📄");
  };

  const clearHistory = () => {
    const userStored = localStorage.getItem("agroai_user");
    if (!userStored) return;
    const user = JSON.parse(userStored);
    localStorage.removeItem(`agroai_history_${user.id}`);
    setReports([]);
    toast.success("History cleared");
  };

  const highRiskCount = reports.filter((r) => getRiskFromResult(r.result) === "High").length;
  const avgConf = reports.length > 0
    ? Math.round(reports.reduce((s, r) => s + getConfidenceFromResult(r.result), 0) / reports.length)
    : 0;

  return (
    <AppLayout>
      <PageHeader
        title="My Reports"
        subtitle={reports.length > 0 ? `${reports.length} analyses recorded for ${userName}` : "No analyses yet"}
        icon="📊"
        gradient="gradient-weather"
      />
      <div style={{ padding: "16px" }}>

        {reports.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📋</div>
            <h2 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 700, fontSize: 20, color: "#f0fdf4", marginBottom: 8 }}>
              No Analyses Yet
            </h2>
            <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 28, lineHeight: 1.7 }}>
              Your analysis history will appear here once you use any AI module. Try scanning a plant leaf, soil test, or pest identification!
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/crop-doctor" style={{ textDecoration: "none" }}>
                <button className="btn-primary" style={{ fontSize: 13 }}>🌿 Crop Doctor</button>
              </Link>
              <Link href="/pest-detection" style={{ textDecoration: "none" }}>
                <button className="btn-secondary" style={{ fontSize: 13 }}>🦟 Pest Detect</button>
              </Link>
              <Link href="/soil-advisor" style={{ textDecoration: "none" }}>
                <button className="btn-secondary" style={{ fontSize: 13 }}>🪱 Soil Test</button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Stats Summary */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 16 }}>
              {[
                { label: "Total Analyses", value: reports.length, color: "#10b981" },
                { label: "High Risk", value: highRiskCount, color: "#fb7185" },
                { label: "Avg Confidence", value: `${avgConf}%`, color: "#fbbf24" },
              ].map((s) => (
                <div key={s.label} className="card" style={{ padding: "14px 10px", textAlign: "center" }}>
                  <p style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: "1.4rem", color: s.color }}>{s.value}</p>
                  <p style={{ fontSize: 10, color: "#6b7280" }}>{s.label}</p>
                </div>
              ))}
            </div>

            {/* Export buttons */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              <button onClick={downloadCSV} className="btn-secondary" style={{ flex: 1, fontSize: 13 }}>📊 Export CSV</button>
              <button onClick={downloadPDF} className="btn-secondary" style={{ flex: 1, fontSize: 13 }}>📄 Export PDF</button>
              <button onClick={clearHistory} style={{ padding: "10px 12px", borderRadius: 12, background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.3)", color: "#fb7185", cursor: "pointer", fontSize: 12 }}>🗑️</button>
            </div>

            {/* Filter tabs */}
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: 14 }}>
              {FILTER_TYPES.filter(f => f === "All" || reports.some(r => r.type === f)).map((f) => (
                <button key={f} onClick={() => setFilter(f)} style={{
                  flexShrink: 0, padding: "6px 14px", borderRadius: 20, fontSize: 12, cursor: "pointer",
                  background: filter === f ? "linear-gradient(135deg, #10b981, #059669)" : "rgba(16,185,129,0.05)",
                  border: filter === f ? "none" : "1px solid rgba(16,185,129,0.2)",
                  color: filter === f ? "white" : "#86efac", fontWeight: filter === f ? 700 : 400, transition: "all 0.2s"
                }}>
                  {f === "All" ? "All" : (TYPE_META[f]?.icon + " " + TYPE_META[f]?.label || f)}
                </button>
              ))}
            </div>

            {/* Reports List */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {filtered.map((report) => {
                const meta = TYPE_META[report.type] || { icon: "📋", label: report.type, color: "#6b7280" };
                const title = getTitleFromResult(report.type, report.result, report.title);
                const risk = getRiskFromResult(report.result);
                const conf = getConfidenceFromResult(report.result);
                const riskColor = riskColors[risk] || "#6b7280";
                return (
                  <div key={report.id} className="card fade-in-up" style={{ padding: 16 }}>
                    <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                      {report.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={report.imageUrl} alt="" style={{ width: 48, height: 48, borderRadius: 12, objectFit: "cover", flexShrink: 0, border: `1px solid ${meta.color}44` }} />
                      ) : (
                        <div style={{ width: 48, height: 48, borderRadius: 14, background: meta.color + "22", border: `1px solid ${meta.color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>
                          {meta.icon}
                        </div>
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                          <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4", wordBreak: "break-word" }}>{title}</p>
                          <span style={{ fontSize: 10, color: "#6b7280", flexShrink: 0 }}>
                            {new Date(report.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                          </span>
                        </div>
                        <p style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>
                          {meta.icon} {meta.label}
                          {report.location && report.location !== "Unknown Location" && ` · 📍 ${report.location}`}
                        </p>
                        <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                          <span className="badge badge-info">{conf}% conf.</span>
                          <span className="badge" style={{
                            background: riskColor + "22",
                            color: riskColor,
                            border: `1px solid ${riskColor}44`
                          }}>
                            {risk} Risk
                          </span>
                          <span style={{ fontSize: 10, color: "#4b5563", marginLeft: "auto" }}>
                            {new Date(report.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filtered.length === 0 && (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#4b5563" }}>
                <p style={{ fontSize: 40 }}>📋</p>
                <p style={{ marginTop: 8 }}>No reports found for this filter</p>
              </div>
            )}

            {/* CTA */}
            <div className="card" style={{ padding: 20, marginTop: 16, textAlign: "center" }}>
              <p style={{ fontSize: 14, color: "#9ca3af", marginBottom: 12 }}>Run a new analysis to add more reports</p>
              <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                <Link href="/crop-doctor" style={{ textDecoration: "none" }}>
                  <button className="btn-primary" style={{ fontSize: 13 }}>🌿 Crop Scan</button>
                </Link>
                <Link href="/soil-advisor" style={{ textDecoration: "none" }}>
                  <button className="btn-secondary" style={{ fontSize: 13 }}>🪱 Soil Test</button>
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
