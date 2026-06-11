"use client";
import React from "react";
import { cn } from "@/lib/utils";

interface AIRecommendationBoxProps {
  recommendation: {
    recommendation: string;
    reasoning: string;
    confidenceScore: number;
    limitations: string;
    riskLevel: "Low" | "Medium" | "High";
    expertWarning: boolean;
    expertWarningMessage?: string;
  };
  className?: string;
}

export function AIRecommendationBox({ recommendation, className }: AIRecommendationBoxProps) {
  const riskColors = {
    Low: { bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.3)", text: "#34d399", label: "Low Risk" },
    Medium: { bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.3)", text: "#fbbf24", label: "Medium Risk" },
    High: { bg: "rgba(244,63,94,0.1)", border: "rgba(244,63,94,0.3)", text: "#fb7185", label: "High Risk" },
  };
  const risk = riskColors[recommendation.riskLevel];
  const confColor = recommendation.confidenceScore >= 80 ? "#34d399" : recommendation.confidenceScore >= 60 ? "#fbbf24" : "#fb7185";
  const confBg = `conic-gradient(${confColor} ${recommendation.confidenceScore * 3.6}deg, rgba(255,255,255,0.05) 0deg)`;

  return (
    <div className={cn("card p-5 space-y-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-crop flex items-center justify-center text-sm">🤖</div>
          <span style={{ fontFamily: "Outfit, sans-serif", fontWeight: 700, fontSize: "15px", color: "#f0fdf4" }}>
            AI Recommendation
          </span>
        </div>
        {/* Confidence ring */}
        <div
          className="confidence-ring"
          style={{
            background: confBg,
            color: confColor,
            fontSize: "13px",
            fontWeight: 800,
            width: 64,
            height: 64,
            border: `3px solid ${confColor}22`,
          }}
        >
          {recommendation.confidenceScore}%
        </div>
      </div>

      {/* Recommendation */}
      <div style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 12, padding: "12px 16px" }}>
        <p style={{ fontSize: "11px", fontWeight: 700, color: "#10b981", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>
          RECOMMENDATION
        </p>
        <p style={{ fontSize: "14px", color: "#f0fdf4", lineHeight: 1.6 }}>{recommendation.recommendation}</p>
      </div>

      {/* Reasoning */}
      <div style={{ background: "rgba(14,165,233,0.08)", border: "1px solid rgba(14,165,233,0.2)", borderRadius: 12, padding: "12px 16px" }}>
        <p style={{ fontSize: "11px", fontWeight: 700, color: "#38bdf8", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>
          REASONING
        </p>
        <p style={{ fontSize: "13px", color: "#cbd5e1", lineHeight: 1.6 }}>{recommendation.reasoning}</p>
      </div>

      {/* Risk + Limitations row */}
      <div className="flex gap-3" style={{ flexWrap: "wrap" }}>
        {/* Risk Level */}
        <div style={{ flex: 1, minWidth: 140, background: risk.bg, border: `1px solid ${risk.border}`, borderRadius: 12, padding: "10px 14px" }}>
          <p style={{ fontSize: "11px", fontWeight: 700, color: risk.text, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>
            RISK LEVEL
          </p>
          <div className="flex items-center gap-2">
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: risk.text }} />
            <span style={{ fontSize: "14px", fontWeight: 700, color: risk.text }}>{risk.label}</span>
          </div>
        </div>

        {/* Limitations */}
        <div style={{ flex: 2, minWidth: 200, background: "rgba(107,114,128,0.1)", border: "1px solid rgba(107,114,128,0.2)", borderRadius: 12, padding: "10px 14px" }}>
          <p style={{ fontSize: "11px", fontWeight: 700, color: "#9ca3af", letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>
            LIMITATIONS
          </p>
          <p style={{ fontSize: "12px", color: "#9ca3af", lineHeight: 1.5 }}>{recommendation.limitations}</p>
        </div>
      </div>

      {/* Expert Warning */}
      {recommendation.expertWarning && (
        <div className="alert-warning flex items-start gap-3">
          <span style={{ fontSize: "20px" }}>⚠️</span>
          <div>
            <p style={{ fontSize: "12px", fontWeight: 700, marginBottom: 2 }}>EXPERT CONSULTATION RECOMMENDED</p>
            <p style={{ fontSize: "13px", lineHeight: 1.5 }}>{recommendation.expertWarningMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}

interface ConfidenceBarProps {
  score: number;
  label?: string;
}

export function ConfidenceBar({ score, label }: ConfidenceBarProps) {
  const color = score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#f43f5e";
  return (
    <div>
      {label && (
        <div className="flex justify-between items-center mb-1">
          <span style={{ fontSize: "13px", color: "#9ca3af" }}>{label}</span>
          <span style={{ fontSize: "13px", fontWeight: 700, color }}>{score}%</span>
        </div>
      )}
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${score}%`, background: color }} />
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  color?: string;
  trend?: string;
}

export function StatCard({ icon, label, value, color = "#10b981", trend }: StatCardProps) {
  return (
    <div className="card" style={{ padding: "14px 16px", minWidth: 0, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <p style={{ fontSize: "11px", color: "#6b7280", marginBottom: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</p>
          <p style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: "1.4rem", color, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{value}</p>
          {trend && <p style={{ fontSize: "11px", color: "#34d399", marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{trend}</p>}
        </div>
        <span style={{ fontSize: "22px", flexShrink: 0 }}>{icon}</span>
      </div>
    </div>
  );
}

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "AI is analyzing..." }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="relative">
        <div className="spinner" style={{ width: 60, height: 60 }} />
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)", fontSize: "24px"
        }}>🌿</div>
      </div>
      <p style={{ color: "#86efac", fontWeight: 500 }}>{message}</p>
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            width: 8, height: 8, borderRadius: "50%", background: "#10b981",
            animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
          }} />
        ))}
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:0.3;transform:scale(0.8)}50%{opacity:1;transform:scale(1)}}`}</style>
    </div>
  );
}

interface ImageUploaderProps {
  onImageSelect: (file: File, preview: string) => void;
  preview?: string;
  label?: string;
  hint?: string;
}

export function ImageUploader({ onImageSelect, preview, label = "Upload Image", hint }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => onImageSelect(file, e.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div
        className={`upload-zone ${isDragging ? "drag-over" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
        style={{ position: "relative", overflow: "hidden" }}
      >
        {preview ? (
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Preview" style={{ width: "100%", maxHeight: 260, objectFit: "cover", borderRadius: 12 }} />
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0, transition: "opacity 0.3s", borderRadius: 12 }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "0")}>
              <p style={{ color: "white", fontWeight: 600 }}>Click to change image</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div style={{ fontSize: "48px" }}>📸</div>
            <p style={{ fontWeight: 600, color: "#f0fdf4" }}>{label}</p>
            <p style={{ fontSize: "13px", color: "#6b7280" }}>Drag & drop or click to browse</p>
            {hint && <p style={{ fontSize: "12px", color: "#4b5563" }}>{hint}</p>}
          </div>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
    </div>
  );
}

interface TagListProps {
  items: string[];
  color?: string;
  icon?: string;
}

export function TagList({ items, color = "#10b981", icon = "✓" }: TagListProps) {
  return (
    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
      {items.map((item, i) => (
        <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: "13px", color: "#cbd5e1", lineHeight: 1.5 }}>
          <span style={{ color, fontWeight: 700, flexShrink: 0, marginTop: 1 }}>{icon}</span>
          {item}
        </li>
      ))}
    </ul>
  );
}

interface SectionTitleProps {
  icon: string;
  title: string;
  subtitle?: string;
  gradient?: string;
}

export function SectionTitle({ icon, title, subtitle, gradient = "gradient-crop" }: SectionTitleProps) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className={`w-10 h-10 rounded-xl ${gradient} flex items-center justify-center text-xl`}>{icon}</div>
      <div>
        <h3 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 700, fontSize: "16px", color: "#f0fdf4" }}>{title}</h3>
        {subtitle && <p style={{ fontSize: "12px", color: "#6b7280" }}>{subtitle}</p>}
      </div>
    </div>
  );
}
