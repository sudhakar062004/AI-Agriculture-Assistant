// ============================================================
// CORE TYPES — AgroAI Platform
// ============================================================

export type RiskLevel = "Low" | "Medium" | "High";
export type Language = "en" | "te" | "hi";
export type WasteCategory = "Organic" | "Plastic" | "Metal" | "Paper" | "Electronic" | "Hazardous";
export type SeverityLevel = "Mild" | "Moderate" | "Severe" | "Critical";

// ---- AI Recommendation Engine ----
export interface AIRecommendation {
  recommendation: string;
  reasoning: string;
  confidenceScore: number; // 0-100
  limitations: string;
  riskLevel: RiskLevel;
  expertWarning: boolean;
  expertWarningMessage?: string;
}

// ---- Crop Doctor ----
export interface CropDiseaseResult {
  diseaseName: string;
  confidenceScore: number;
  severityLevel: SeverityLevel;
  symptoms: string[];
  causes: string[];
  treatmentRecommendations: string[];
  preventiveMeasures: string[];
  fertilizerRecommendations?: string[];
  pesticideRecommendations?: string[];
  affectedRegionDescription: string;
  recommendation: AIRecommendation;
  analyzedAt: string;
}

// ---- Pest Identification ----
export interface PestIdentificationResult {
  pestName: string;
  scientificName: string;
  confidenceScore: number;
  behavior: string;
  cropDamageRisk: RiskLevel;
  damageDescription: string;
  treatmentMethods: string[];
  ipmPractices: string[];
  recommendation: AIRecommendation;
  analyzedAt: string;
}

// ---- Soil Health ----
export interface SoilInput {
  ph: number;
  nitrogen: number; // kg/ha
  phosphorus: number;
  potassium: number;
  organicMatter: number; // %
  moisture: number; // %
  texture: "Sandy" | "Loamy" | "Clay" | "Silty" | "Peaty" | "Chalky";
  location?: string;
}

export interface SoilHealthResult {
  healthScore: number; // 0-100
  phStatus: "Acidic" | "Neutral" | "Alkaline";
  nutrientLevels: { N: string; P: string; K: string };
  deficiencies: string[];
  suitableCrops: string[];
  fertilizerRecommendations: string[];
  organicAlternatives: string[];
  improvementStrategies: string[];
  recommendation: AIRecommendation;
  analyzedAt: string;
}

// ---- Irrigation ----
export interface IrrigationInput {
  cropType: string;
  soilType: string;
  location: string;
  fieldSizeHectares: number;
  growthStage: string;
  latitude?: number;
  longitude?: number;
  weatherForecast?: any;
}

export interface IrrigationSchedule {
  day: string;
  shouldIrrigate: boolean;
  amountMM: number;
  timeOfDay: string;
  reason: string;
}

export interface IrrigationResult {
  weeklySchedule: IrrigationSchedule[];
  totalWaterNeededMM: number;
  waterSavingTips: string[];
  droughtWarning: boolean;
  overwateringAlert: boolean;
  alerts: string[];
  recommendation: AIRecommendation;
  generatedAt: string;
}

// ---- Weather ----
export interface WeatherData {
  location: string;
  current: {
    temp: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    uvIndex: number;
    condition: string;
    conditionIcon: string;
    rainfall: number;
    pressure: number;
    visibility: number;
  };
  forecast: WeatherForecastDay[];
  farmingAlerts: FarmingAlert[];
  lastUpdated: string;
}

export interface WeatherForecastDay {
  day: string;
  date: string;
  high: number;
  low: number;
  condition: string;
  rainfall: number;
  humidity: number;
  windSpeed: number;
}

export interface FarmingAlert {
  type: "sowing" | "harvest" | "irrigation" | "risk" | "pest";
  title: string;
  message: string;
  severity: RiskLevel;
}

// ---- Environmental Monitoring ----
export interface EnvironmentalData {
  location: string;
  airQuality: {
    aqi: number;
    aqiCategory: string;
    pm25: number;
    pm10: number;
    no2: number;
    so2: number;
    co: number;
    o3: number;
  };
  waterQuality: {
    score: number;
    ph: number;
    turbidity: number;
    dissolvedOxygen: number;
    status: string;
  };
  environmentalHealthScore: number;
  pollutionLevel: "Good" | "Moderate" | "Unhealthy" | "Hazardous";
  recommendations: string[];
  lastUpdated: string;
}

// ---- Waste Segregation ----
export interface WasteSegregationResult {
  category: WasteCategory;
  subCategory: string;
  confidenceScore: number;
  disposalGuidance: string[];
  recyclingRecommendations: string[];
  environmentalImpact: string;
  localFacilities: string[];
  recommendation: AIRecommendation;
  analyzedAt: string;
}

// ---- Chat ----
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  imageUrl?: string;
  language: Language;
}

// ---- User ----
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  language: Language;
  farmName?: string;
  cropTypes?: string[];
  soilType?: string;
  location?: string;
  farmSizeHectares?: number;
  role: "user" | "admin";
  createdAt: string;
}

// ---- Reports ----
export interface Report {
  id: string;
  type: "crop" | "pest" | "soil" | "irrigation" | "weather" | "environment" | "waste";
  title: string;
  imageUrl?: string;
  result: CropDiseaseResult | PestIdentificationResult | SoilHealthResult | WasteSegregationResult | IrrigationResult;
  location?: string;
  createdAt: string;
}

// ---- Admin ----
export interface AdminStats {
  totalUsers: number;
  totalAnalyses: number;
  totalReports: number;
  activeToday: number;
  apiCalls: number;
  avgConfidence: number;
}
