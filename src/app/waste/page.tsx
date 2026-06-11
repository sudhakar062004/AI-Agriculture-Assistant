"use client";
import { useState } from "react";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { AIRecommendationBox, ImageUploader, LoadingState, TagList, SectionTitle } from "@/components/ui/SharedComponents";
import { analyzeWaste } from "@/lib/mockAI";
import { getWasteCategoryColor, getWasteCategoryIcon, saveReportToHistory } from "@/lib/utils";
import type { WasteSegregationResult } from "@/types";
import toast from "react-hot-toast";

const WASTE_CATEGORIES = [
  { name: "Organic", icon: "🌿", desc: "Food, garden, farm waste", color: "#10b981" },
  { name: "Plastic", icon: "♻️", desc: "Bottles, bags, packaging", color: "#f59e0b" },
  { name: "Metal", icon: "🔩", desc: "Cans, tools, equipment", color: "#6b7280" },
  { name: "Paper", icon: "📄", desc: "Cardboard, newspapers", color: "#3b82f6" },
  { name: "Electronic", icon: "💻", desc: "Phones, cables, batteries", color: "#8b5cf6" },
  { name: "Hazardous", icon: "⚠️", desc: "Chemicals, pesticides", color: "#f43f5e" },
];

export default function WastePage() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WasteSegregationResult | null>(null);

  const handleAnalyze = async () => {
    if (!imageFile) { toast.error("Please upload a waste image first"); return; }
    setLoading(true); setResult(null);
    try {
      const res = await analyzeWaste(imageFile);
      setResult(res);
      saveReportToHistory("waste", `${res.category} — ${res.subCategory}`, res, preview);
      toast.success("Waste categorized! ♻️");
    } catch (err: any) {
      toast.error(err?.message || "Failed to analyze. Please try again with a clearer image.");
    }
    finally { setLoading(false); }
  };

  const catColor = result ? getWasteCategoryColor(result.category) : "#10b981";
  const catIcon = result ? getWasteCategoryIcon(result.category) : "♻️";

  return (
    <AppLayout>
      <PageHeader title="Waste Assistant" subtitle="AI waste segregation & recycling guide" icon="♻️" gradient="gradient-waste" />
      <div style={{ padding: "16px" }}>
        {!result && !loading && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <ImageUploader onImageSelect={(f, p) => { setImageFile(f); setPreview(p); }} preview={preview}
              label="Upload Waste Image" hint="Clear photo of the waste item for best results" />
            {imageFile && (
              <button className="btn-primary" onClick={handleAnalyze} style={{ width: "100%", fontSize: 15 }}>
                ♻️ Identify & Segregate Waste
              </button>
            )}

            {/* Waste categories guide */}
            <div className="card" style={{ padding: 20 }}>
              <p className="section-label" style={{ marginBottom: 14 }}>WASTE CATEGORIES</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {WASTE_CATEGORIES.map((cat) => (
                  <div key={cat.name} style={{
                    padding: "10px 12px", borderRadius: 12,
                    background: cat.color + "11", border: `1px solid ${cat.color}33`,
                    display: "flex", alignItems: "center", gap: 10
                  }}>
                    <span style={{ fontSize: 20 }}>{cat.icon}</span>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: cat.color }}>{cat.name}</p>
                      <p style={{ fontSize: 10, color: "#6b7280" }}>{cat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="alert-success">
              <p style={{ fontSize: 13 }}>🌍 Proper waste segregation reduces landfill by 60% and recovers valuable recyclable materials.</p>
            </div>
          </div>
        )}

        {loading && <div className="card" style={{ padding: 24 }}><LoadingState message="Categorizing waste..." /></div>}

        {result && !loading && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Result Card */}
            <div style={{
              background: catColor + "11", border: `1px solid ${catColor}44`,
              borderRadius: 20, padding: 24, textAlign: "center"
            }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
                {preview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="Waste" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 12, flexShrink: 0 }} />
                )}
                <div style={{ flex: 1, textAlign: "left" }}>
                  <p style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>DETECTED CATEGORY</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 36 }}>{catIcon}</span>
                    <div>
                      <h2 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 900, fontSize: 22, color: catColor }}>{result.category}</h2>
                      <p style={{ fontSize: 13, color: "#9ca3af" }}>{result.subCategory}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                <span className="badge" style={{ background: catColor + "22", color: catColor, border: `1px solid ${catColor}44` }}>
                  {result.confidenceScore}% Confidence
                </span>
                <span className="badge badge-info">AI Identified</span>
              </div>
            </div>

            {/* Disposal Guidance */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="🗑️" title="Disposal Guidance" gradient="gradient-waste" />
              <TagList items={result.disposalGuidance} color={catColor} icon="→" />
            </div>

            {/* Recycling */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="♻️" title="Recycling Recommendations" gradient="gradient-crop" />
              <TagList items={result.recyclingRecommendations} color="#34d399" icon="✓" />
            </div>

            {/* Environmental Impact */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="🌍" title="Environmental Impact" gradient="gradient-env" />
              <p style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.7 }}>{result.environmentalImpact}</p>
            </div>

            {/* Local Facilities */}
            <div className="card" style={{ padding: 20 }}>
              <p className="section-label" style={{ marginBottom: 10 }}>📍 NEARBY FACILITIES</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {result.localFacilities.map((facility, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "rgba(16,185,129,0.05)", borderRadius: 10 }}>
                    <span style={{ fontSize: 16 }}>📍</span>
                    <p style={{ fontSize: 13, color: "#cbd5e1" }}>{facility}</p>
                  </div>
                ))}
              </div>
            </div>

            <AIRecommendationBox recommendation={result.recommendation} />

            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-secondary" onClick={() => { setImageFile(null); setPreview(""); setResult(null); }} style={{ flex: 1 }}>
                📷 Scan Another
              </button>
              <button className="btn-primary" onClick={() => { setImageFile(null); setPreview(""); setResult(null); }} style={{ flex: 1 }}>
                📊 View Reports
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
