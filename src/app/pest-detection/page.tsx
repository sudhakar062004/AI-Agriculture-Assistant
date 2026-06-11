"use client";
import { useState } from "react";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { AIRecommendationBox, ImageUploader, LoadingState, TagList, SectionTitle } from "@/components/ui/SharedComponents";
import { identifyPest } from "@/lib/mockAI";
import { getRiskBadgeClass, getRiskColor, saveReportToHistory } from "@/lib/utils";
import type { PestIdentificationResult } from "@/types";
import toast from "react-hot-toast";

export default function PestDetectionPage() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PestIdentificationResult | null>(null);

  const handleAnalyze = async () => {
    if (!imageFile) { toast.error("Please upload an insect image first"); return; }
    setLoading(true); setResult(null);
    try {
      const res = await identifyPest(imageFile);
      setResult(res);
      saveReportToHistory("pest", res.pestName, res, preview);
      toast.success("Pest identified! 🦟");
    } catch { toast.error("Failed. Please try again."); }
    finally { setLoading(false); }
  };

  return (
    <AppLayout>
      <PageHeader title="Pest Identifier" subtitle="Upload insect image for identification" icon="🦟" gradient="gradient-pest" />
      <div style={{ padding: "16px" }}>
        {!result && !loading && (
          <div className="fade-in-up">
            <ImageUploader onImageSelect={(f, p) => { setImageFile(f); setPreview(p); }} preview={preview}
              label="Upload Insect / Pest Image" hint="Take a close-up photo of the pest on the crop" />
            {imageFile && (
              <div style={{ marginTop: 12 }}>
                <button className="btn-amber" onClick={handleAnalyze} style={{ width: "100%", fontSize: 15 }}>
                  🔍 Identify Pest
                </button>
              </div>
            )}
            <div className="card" style={{ padding: 16, marginTop: 16 }}>
              <p className="section-label" style={{ marginBottom: 10 }}>Tips for Best Results</p>
              <TagList items={[
                "Take close-up photos showing pest clearly",
                "Include the plant part being damaged",
                "Good lighting improves detection accuracy",
                "Multiple angles help identify correctly"
              ]} color="#f59e0b" icon="💡" />
            </div>
          </div>
        )}

        {loading && (
          <div className="card" style={{ padding: 24 }}>
            <LoadingState message="Identifying pest species..." />
          </div>
        )}

        {result && !loading && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Pest ID Card */}
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                {preview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="Pest" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 12, flexShrink: 0 }} />
                )}
                <div style={{ flex: 1 }}>
                  <p className="section-label" style={{ marginBottom: 4, color: "#f59e0b" }}>PEST IDENTIFIED</p>
                  <h2 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 18, color: "#f0fdf4", marginBottom: 4 }}>
                    {result.pestName}
                  </h2>
                  <p style={{ fontSize: 12, color: "#6b7280", fontStyle: "italic", marginBottom: 8 }}>{result.scientificName}</p>
                  <div style={{ display: "flex", gap: 8 }}>
                    <span className={getRiskBadgeClass(result.cropDamageRisk)}>{result.cropDamageRisk} Risk</span>
                    <span className="badge badge-info">{result.confidenceScore}%</span>
                  </div>
                </div>
              </div>

              {/* Damage risk bar */}
              <div style={{ marginTop: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: "#9ca3af" }}>Crop Damage Risk</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: getRiskColor(result.cropDamageRisk) }}>{result.cropDamageRisk}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{
                    width: result.cropDamageRisk === "Low" ? "30%" : result.cropDamageRisk === "Medium" ? "60%" : "90%",
                    background: getRiskColor(result.cropDamageRisk)
                  }} />
                </div>
              </div>
            </div>

            {/* Behavior */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="🔍" title="Pest Behavior" gradient="gradient-pest" />
              <p style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.7 }}>{result.behavior}</p>
            </div>

            {/* Damage */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="⚠️" title="Crop Damage Description" gradient="gradient-pest" />
              <p style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.7 }}>{result.damageDescription}</p>
            </div>

            {/* Treatment */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="💊" title="Treatment Methods" />
              <TagList items={result.treatmentMethods} color="#34d399" icon="✓" />
            </div>

            {/* IPM */}
            <div className="card" style={{ padding: 20 }}>
              <SectionTitle icon="🌿" title="Integrated Pest Management" subtitle="Eco-friendly long-term strategies" gradient="gradient-crop" />
              <TagList items={result.ipmPractices} color="#10b981" icon="→" />
            </div>

            <AIRecommendationBox recommendation={result.recommendation} />

            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-secondary" onClick={() => { setImageFile(null); setPreview(""); setResult(null); }} style={{ flex: 1 }}>
                📷 New Scan
              </button>
              <button className="btn-amber" onClick={() => toast.success("Report saved to history!")} style={{ flex: 1 }}>
                💾 Save Report
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
