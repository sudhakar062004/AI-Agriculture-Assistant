"use client";
import { useState } from "react";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { AIRecommendationBox, ImageUploader, LoadingState, TagList, SectionTitle } from "@/components/ui/SharedComponents";
import { analyzeCropDisease } from "@/lib/mockAI";
import { getSeverityBadgeClass, getSeverityColor, saveReportToHistory } from "@/lib/utils";
import type { CropDiseaseResult } from "@/types";
import toast from "react-hot-toast";

export default function CropDoctorPage() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CropDiseaseResult | null>(null);

  const handleAnalyze = async () => {
    if (!imageFile) { toast.error("Please upload a plant image first"); return; }
    setLoading(true);
    setResult(null);
    try {
      const res = await analyzeCropDisease(imageFile);
      setResult(res);
      saveReportToHistory("crop", res.diseaseName, res, preview);
      toast.success("Analysis complete! 🌿");
    } catch {
      toast.error("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => { setImageFile(null); setPreview(""); setResult(null); };

  const sevColor = result ? getSeverityColor(result.severityLevel) : "#10b981";

  return (
    <AppLayout>
      <PageHeader title="AI Crop Doctor" subtitle="Upload a leaf image for disease detection" icon="🌿" gradient="gradient-crop" />

      <div style={{ padding: "16px" }}>
        {!result && !loading && (
          <div className="fade-in-up">
            <ImageUploader
              onImageSelect={(file, prev) => { setImageFile(file); setPreview(prev); }}
              preview={preview}
              label="Upload Plant Leaf Image"
              hint="Supports JPG, PNG, WebP"
            />
            {imageFile && (
              <div style={{ marginTop: 12 }}>
                <div className="alert-info" style={{ marginBottom: 12 }}>
                  <p style={{ fontSize: 13 }}>📸 Image ready: <strong>{imageFile.name}</strong></p>
                </div>
                <button className="btn-primary" onClick={handleAnalyze} style={{ width: "100%", fontSize: 15 }}>
                  🔍 Analyze for Diseases
                </button>
              </div>
            )}
          </div>
        )}

        {loading && (
          <div className="card" style={{ padding: 24 }}>
            <LoadingState message="AI Crop Doctor is analyzing your plant..." />
            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
              {["Preprocessing image...", "Running computer vision model...", "Detecting disease patterns...", "Generating recommendations..."].map((step, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, opacity: 0.6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />
                  <p style={{ fontSize: 13, color: "#86efac" }}>{step}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {result && !loading && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Disease Result Card */}
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                {preview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="Analyzed" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 12, flexShrink: 0 }} />
                )}
                <div style={{ flex: 1 }}>
                  <p className="section-label" style={{ marginBottom: 4 }}>DISEASE DETECTED</p>
                  <h2 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 17, color: "#f0fdf4", lineHeight: 1.3, marginBottom: 8 }}>
                    {result.diseaseName}
                  </h2>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <span className={getSeverityBadgeClass(result.severityLevel)}>{result.severityLevel}</span>
                    <span className="badge badge-info">{result.confidenceScore}% Confidence</span>
                  </div>
                </div>
              </div>

              {/* Severity bar */}
              <div style={{ marginTop: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: "#9ca3af" }}>Disease Severity</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: sevColor }}>{result.severityLevel}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{
                    width: result.severityLevel === "Mild" ? "25%" : result.severityLevel === "Moderate" ? "55%" : result.severityLevel === "Severe" ? "80%" : "100%",
                    background: sevColor
                  }} />
                </div>
              </div>
              <p style={{ fontSize: 12, color: "#6b7280", marginTop: 10 }}>📍 {result.affectedRegionDescription}</p>
            </div>

            {/* Symptoms */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="🔬" title="Symptoms" gradient="gradient-crop" />
              <TagList items={result.symptoms} color="#10b981" icon="•" />
            </div>

            {/* Causes */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="⚗️" title="Causes" gradient="gradient-pest" />
              <TagList items={result.causes} color="#f59e0b" icon="•" />
            </div>

            {/* Treatment */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="💊" title="Treatment Recommendations" gradient="gradient-crop" />
              <TagList items={result.treatmentRecommendations} color="#34d399" icon="✓" />
            </div>

            {/* Prevention */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="🛡️" title="Preventive Measures" gradient="gradient-weather" />
              <TagList items={result.preventiveMeasures} color="#8b5cf6" icon="→" />
            </div>

            {/* Fertilizer & Pesticide */}
            {(result.fertilizerRecommendations?.length || result.pesticideRecommendations?.length) && (
              <div className="card" style={{ padding: 20 }}>
                <SectionTitle icon="🧪" title="Inputs Recommended" />
                {result.fertilizerRecommendations?.length && (
                  <div style={{ marginBottom: 12 }}>
                    <p className="section-label" style={{ marginBottom: 8 }}>FERTILIZERS</p>
                    <TagList items={result.fertilizerRecommendations} color="#34d399" icon="✓" />
                  </div>
                )}
                {result.pesticideRecommendations?.length && (
                  <div>
                    <p className="section-label" style={{ marginBottom: 8, color: "#fbbf24" }}>PESTICIDES</p>
                    <TagList items={result.pesticideRecommendations} color="#fbbf24" icon="⚗" />
                  </div>
                )}
              </div>
            )}

            {/* AI Recommendation Engine */}
            <AIRecommendationBox recommendation={result.recommendation} />

            {/* Actions */}
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-secondary" onClick={handleReset} style={{ flex: 1 }}>
                📷 New Scan
              </button>
              <button className="btn-primary" onClick={() => {
                const data = encodeURIComponent(JSON.stringify(result));
                const a = document.createElement("a");
                a.href = `data:text/json,${data}`;
                a.download = `crop-report-${Date.now()}.json`;
                a.click();
                toast.success("Report downloaded!");
              }} style={{ flex: 1 }}>
                📥 Download Report
              </button>
            </div>
          </div>
        )}

        {/* Info banner */}
        {!imageFile && !loading && !result && (
          <div className="card" style={{ padding: 16, marginTop: 16 }}>
            <p className="section-label" style={{ marginBottom: 10 }}>Supports 100+ Indian Crops</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["Rice", "Wheat", "Tomato", "Potato", "Cotton", "Maize", "Soybean", "Groundnut", "Sugarcane", "Chili", "Onion", "Mango", "Banana", "Citrus", "+ Any other crop"].map((c) => (
                <span key={c} className={c.includes("+") ? "badge badge-success" : "badge badge-muted"} style={{ fontWeight: c.includes("+") ? 600 : 500 }}>{c}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
