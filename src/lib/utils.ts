import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { RiskLevel, SeverityLevel, WasteCategory } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getRiskColor(risk: RiskLevel): string {
  switch (risk) {
    case "Low": return "#34d399";
    case "Medium": return "#fbbf24";
    case "High": return "#fb7185";
  }
}

export function getRiskBadgeClass(risk: RiskLevel): string {
  switch (risk) {
    case "Low": return "badge badge-success";
    case "Medium": return "badge badge-warning";
    case "High": return "badge badge-danger";
  }
}

export function getSeverityColor(severity: SeverityLevel): string {
  switch (severity) {
    case "Mild": return "#34d399";
    case "Moderate": return "#fbbf24";
    case "Severe": return "#fb7185";
    case "Critical": return "#dc2626";
  }
}

export function getSeverityBadgeClass(severity: SeverityLevel): string {
  switch (severity) {
    case "Mild": return "badge badge-success";
    case "Moderate": return "badge badge-warning";
    case "Severe": return "badge badge-danger";
    case "Critical": return "badge badge-danger";
  }
}

export function getAQIColor(aqi: number): string {
  if (aqi <= 50) return "#34d399";
  if (aqi <= 100) return "#fbbf24";
  if (aqi <= 150) return "#fb923c";
  if (aqi <= 200) return "#fb7185";
  return "#dc2626";
}

export function getAQICategory(aqi: number): string {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy for Sensitive Groups";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very Unhealthy";
  return "Hazardous";
}

export function getWasteCategoryColor(category: WasteCategory): string {
  switch (category) {
    case "Organic": return "#10b981";
    case "Plastic": return "#f59e0b";
    case "Metal": return "#6b7280";
    case "Paper": return "#3b82f6";
    case "Electronic": return "#8b5cf6";
    case "Hazardous": return "#f43f5e";
  }
}

export function getWasteCategoryIcon(category: WasteCategory): string {
  switch (category) {
    case "Organic": return "🌿";
    case "Plastic": return "♻️";
    case "Metal": return "🔩";
    case "Paper": return "📄";
    case "Electronic": return "💻";
    case "Hazardous": return "⚠️";
  }
}

export function getSoilHealthCategory(score: number): { label: string; color: string } {
  if (score >= 80) return { label: "Excellent", color: "#34d399" };
  if (score >= 60) return { label: "Good", color: "#86efac" };
  if (score >= 40) return { label: "Fair", color: "#fbbf24" };
  if (score >= 20) return { label: "Poor", color: "#fb7185" };
  return { label: "Critical", color: "#dc2626" };
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getWeatherIcon(condition: string): string {
  const c = condition.toLowerCase();
  if (c.includes("sun") || c.includes("clear")) return "☀️";
  if (c.includes("cloud") && c.includes("part")) return "⛅";
  if (c.includes("cloud")) return "☁️";
  if (c.includes("rain") || c.includes("shower")) return "🌧️";
  if (c.includes("thunder") || c.includes("storm")) return "⛈️";
  if (c.includes("fog") || c.includes("mist") || c.includes("haze")) return "🌫️";
  if (c.includes("snow")) return "❄️";
  if (c.includes("wind")) return "💨";
  return "🌤️";
}

export function formatTemperature(temp: number): string {
  return `${Math.round(temp)}°C`;
}

export function getLanguageLabel(lang: string): string {
  switch (lang) {
    case "en": return "English";
    case "te": return "తెలుగు";
    case "hi": return "हिंदी";
    default: return "English";
  }
}

// Simulate loading delay for realistic UX
export function simulateAIProcessing(minMs = 1500, maxMs = 3000): Promise<void> {
  const ms = Math.random() * (maxMs - minMs) + minMs;
  return delay(ms);
}

export function saveReportToHistory(
  type: "crop" | "pest" | "soil" | "irrigation" | "weather" | "environment" | "waste",
  title: string,
  result: any,
  imageUrl?: string,
  location?: string
) {
  if (typeof window === "undefined") return;
  const userStored = localStorage.getItem("agroai_user");
  if (!userStored) return;
  
  const user = JSON.parse(userStored);
  const historyKey = `agroai_history_${user.id}`;
  
  const existingHistoryStr = localStorage.getItem(historyKey);
  const history = existingHistoryStr ? JSON.parse(existingHistoryStr) : [];
  
  const newReport = {
    id: "r_" + Math.random().toString(36).substring(2) + Date.now().toString(36),
    type,
    title,
    result,
    imageUrl,
    location: location || user.location || "Unknown Location",
    createdAt: new Date().toISOString()
  };
  
  localStorage.setItem(historyKey, JSON.stringify([newReport, ...history]));
}
