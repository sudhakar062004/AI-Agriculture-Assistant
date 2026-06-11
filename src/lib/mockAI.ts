// ============================================================
// MOCK AI ENGINE — Realistic simulated responses for all modules
// Replace with real API calls by adding keys in .env.local
// ============================================================

import type {
  CropDiseaseResult,
  PestIdentificationResult,
  SoilHealthResult,
  SoilInput,
  IrrigationInput,
  IrrigationResult,
  WasteSegregationResult,
  WasteCategory,
  EnvironmentalData,
  WeatherData,
} from "@/types";
import { simulateAIProcessing } from "./utils";

// ---- Crop Disease Detection ----
const CROP_DISEASES: CropDiseaseResult[] = [
  {
    diseaseName: "Leaf Blight (Alternaria alternata)",
    confidenceScore: 94,
    severityLevel: "Moderate",
    symptoms: [
      "Brown to dark-brown circular spots with yellow halos",
      "Spots enlarge and merge causing leaf death",
      "Premature defoliation in severe cases",
      "Black spores visible under magnification",
    ],
    causes: [
      "Fungal pathogen Alternaria alternata",
      "High humidity (>85%) and warm temperatures (25–30°C)",
      "Overhead irrigation promoting leaf wetness",
      "Infected plant debris in soil",
    ],
    treatmentRecommendations: [
      "Apply Mancozeb (75 WP) at 2.5 g/L water every 10 days",
      "Use Iprodione (50 WP) as alternating fungicide",
      "Remove and destroy infected leaves immediately",
      "Apply Trichoderma viride as biological control",
    ],
    preventiveMeasures: [
      "Use certified disease-free seeds",
      "Maintain proper plant spacing for airflow",
      "Avoid overhead irrigation; use drip irrigation",
      "Rotate crops to break disease cycle",
      "Apply balanced NPK fertilizers to strengthen immunity",
    ],
    fertilizerRecommendations: ["Potassium-rich fertilizer (0-0-60)", "Calcium nitrate to strengthen cell walls"],
    pesticideRecommendations: ["Chlorothalonil 75 WP — 2g/L", "Propiconazole 25 EC — 1mL/L"],
    affectedRegionDescription: "Primary infection on older leaves spreading upward; approximately 35% leaf area affected",
    recommendation: {
      recommendation: "Begin fungicide treatment immediately with Mancozeb. Remove severely infected leaves. Switch to drip irrigation to reduce leaf moisture.",
      reasoning: "High moisture conditions and warm temperature have created optimal disease progression conditions. Early intervention prevents crop loss exceeding 40%.",
      confidenceScore: 94,
      limitations: "AI analysis based on visual symptoms. Lab culture confirmation recommended for precise species identification.",
      riskLevel: "Medium",
      expertWarning: true,
      expertWarningMessage: "If symptoms persist after 2 fungicide applications, consult a plant pathologist for advanced diagnosis.",
    },
    analyzedAt: new Date().toISOString(),
  },
  {
    diseaseName: "Rice Blast (Magnaporthe oryzae)",
    confidenceScore: 91,
    severityLevel: "Severe",
    symptoms: [
      "Diamond-shaped lesions with gray centers and brown borders",
      "White to gray patches on leaf collar",
      "Neck rot causing head blight",
      "Empty or partially filled grains",
    ],
    causes: [
      "Fungal pathogen Magnaporthe oryzae",
      "Extended leaf wetness (12+ hours)",
      "Excessive nitrogen fertilization",
      "Susceptible rice varieties",
    ],
    treatmentRecommendations: [
      "Spray Tricyclazole 75 WP at 0.6 g/L immediately",
      "Apply Isoprothiolane 40 EC at 1.5 mL/L",
      "Drain standing water temporarily",
      "Reduce nitrogen application by 30%",
    ],
    preventiveMeasures: [
      "Plant blast-resistant varieties (IR 64, Swarna Sub1)",
      "Use silicon-rich fertilizers for stronger cell walls",
      "Seed treatment with Carbendazim 50 WP",
      "Maintain optimum plant density",
    ],
    fertilizerRecommendations: ["Silicon fertilizer — 200 kg/ha", "Avoid excess urea"],
    pesticideRecommendations: ["Tricyclazole 75 WP", "Azoxystrobin 23 SC"],
    affectedRegionDescription: "Infection spreading from lower to upper canopy; neck blast affecting 20% of panicles",
    recommendation: {
      recommendation: "Emergency fungicide application with Tricyclazole is critical. Drain field temporarily and reduce nitrogen fertilization.",
      reasoning: "Neck blast at this stage can cause 60–80% yield loss if untreated. Immediate systemic fungicide is essential.",
      confidenceScore: 91,
      limitations: "Image analysis limited to visual symptoms. Panicle infection severity requires field verification.",
      riskLevel: "High",
      expertWarning: true,
      expertWarningMessage: "Severe blast infection detected. Contact your local agricultural extension officer immediately.",
    },
    analyzedAt: new Date().toISOString(),
  },
  {
    diseaseName: "Powdery Mildew (Erysiphe cichoracearum)",
    confidenceScore: 88,
    severityLevel: "Mild",
    symptoms: [
      "White powdery coating on leaf surfaces",
      "Affected leaves curl and distort",
      "Young leaves most severely affected",
      "Stunted plant growth",
    ],
    causes: [
      "Fungal pathogen spread by air currents",
      "Dry weather with high humidity nights",
      "Dense planting reducing airflow",
      "Overuse of nitrogen fertilizers",
    ],
    treatmentRecommendations: [
      "Apply Sulfur 80 WP at 3g/L water",
      "Use Triadimefon 25 WP at 1g/L",
      "Spray potassium bicarbonate solution (5g/L)",
      "Neem oil spray (2%) as organic option",
    ],
    preventiveMeasures: [
      "Maintain plant spacing for good air circulation",
      "Water at base of plants — avoid wetting foliage",
      "Plant resistant varieties",
      "Remove infected plant parts promptly",
    ],
    fertilizerRecommendations: ["Balanced NPK — avoid excess nitrogen", "Seaweed extract to boost immunity"],
    pesticideRecommendations: ["Hexaconazole 5 EC — 1mL/L", "Dinocap 48 EC — 1mL/L"],
    affectedRegionDescription: "Powdery coating visible on upper leaf surface; approximately 15% leaf area affected",
    recommendation: {
      recommendation: "Apply sulfur-based fungicide and ensure good ventilation. Switch to drip or furrow irrigation.",
      reasoning: "Early-stage infection is manageable with timely intervention. Organic sulfur treatment is effective and low-residue.",
      confidenceScore: 88,
      limitations: "Powdery mildew species require microscopic examination for precise identification.",
      riskLevel: "Low",
      expertWarning: false,
    },
    analyzedAt: new Date().toISOString(),
  },
];

const PEST_RESULTS: PestIdentificationResult[] = [
  {
    pestName: "Aphids",
    scientificName: "Aphis gossypii",
    confidenceScore: 92,
    behavior: "Soft-bodied insects that cluster on undersides of leaves and tender shoots, sucking plant sap and excreting honeydew that promotes sooty mold growth.",
    cropDamageRisk: "Medium",
    damageDescription: "Causes leaf curling, yellowing, stunted growth, and transmission of plant viruses. Heavy infestations can reduce yield by 20–40%.",
    treatmentMethods: [
      "Strong water spray to dislodge aphids",
      "Neem oil spray (2–3%) every 7 days",
      "Imidacloprid 17.8 SL at 0.3 mL/L for severe infestations",
      "Yellow sticky traps to monitor population",
    ],
    ipmPractices: [
      "Encourage natural predators: ladybirds, lacewings, parasitic wasps",
      "Plant aphid-repelling companions: basil, catnip, marigold",
      "Reflective mulch to confuse winged aphids",
      "Regular field monitoring every 3 days",
      "Avoid excessive nitrogen fertilization",
    ],
    recommendation: {
      recommendation: "Start with neem oil spray and encourage natural predators. Reserve chemical insecticides for heavy infestations exceeding economic threshold.",
      reasoning: "Early detection allows organic management. Chemical use should be a last resort to preserve beneficial insect populations.",
      confidenceScore: 92,
      limitations: "Multiple aphid species require laboratory identification for species-specific management.",
      riskLevel: "Medium",
      expertWarning: false,
    },
    analyzedAt: new Date().toISOString(),
  },
  {
    pestName: "Fall Armyworm",
    scientificName: "Spodoptera frugiperda",
    confidenceScore: 96,
    behavior: "Highly invasive caterpillar that feeds aggressively on leaves, stems, and ears of maize and other cereal crops. Active at night, hides in leaf whorls during day.",
    cropDamageRisk: "High",
    damageDescription: "One of the most destructive agricultural pests globally. Can cause 20–73% yield loss in maize. Larvae bore into plant whorls and ears.",
    treatmentMethods: [
      "Emamectin benzoate 5 SG at 0.4 g/L — most effective",
      "Spinetoram 12 SC at 0.5 mL/L",
      "Bacillus thuringiensis (Bt) spray for biological control",
      "Apply insecticide directly into the whorl where larvae feed",
    ],
    ipmPractices: [
      "Pheromone traps for early detection (1/acre)",
      "Egg mass collection and destruction",
      "Parasitoid Telenomus remus release",
      "Push-pull technology with Napier grass borders",
      "Avoid planting maize continuously — rotate with legumes",
    ],
    recommendation: {
      recommendation: "Immediate application of Emamectin benzoate into plant whorls. Set up pheromone traps for population monitoring. Alert neighboring farms.",
      reasoning: "Fall Armyworm populations spread rapidly across regions. Collective management at community level is most effective.",
      confidenceScore: 96,
      limitations: "Population pressure assessment requires field scouting beyond single image analysis.",
      riskLevel: "High",
      expertWarning: true,
      expertWarningMessage: "High-risk pest detected. Report to local agricultural department. This pest may affect neighboring farms.",
    },
    analyzedAt: new Date().toISOString(),
  },
];

const WASTE_RESULTS: Record<WasteCategory, WasteSegregationResult> = {
  Organic: {
    category: "Organic",
    subCategory: "Food Waste / Biodegradable",
    confidenceScore: 89,
    disposalGuidance: [
      "Separate from non-organic waste immediately",
      "Use dedicated green bin for organic waste",
      "Do not mix with plastics or metals",
      "Process within 24 hours to prevent odor",
    ],
    recyclingRecommendations: [
      "Home composting — ideal for garden soil enrichment",
      "Vermicomposting to produce organic fertilizer",
      "Biogas plant for energy generation",
      "Community compost facilities if available",
    ],
    environmentalImpact: "When composted properly, organic waste returns nutrients to soil, reduces greenhouse gas emissions from landfills, and creates valuable organic fertilizer.",
    localFacilities: ["Municipal composting center", "Community biogas plant", "Agricultural waste processing unit"],
    recommendation: {
      recommendation: "Compost this organic waste to create natural fertilizer for your farm.",
      reasoning: "Organic waste contains valuable nutrients (NPK) that can reduce fertilizer costs by 20–30% when composted.",
      confidenceScore: 89,
      limitations: "Some organic materials (diseased plants, treated wood) should not be composted.",
      riskLevel: "Low",
      expertWarning: false,
    },
    analyzedAt: new Date().toISOString(),
  },
  Plastic: {
    category: "Plastic",
    subCategory: "Single-Use Plastic / PET",
    confidenceScore: 93,
    disposalGuidance: [
      "Clean and rinse container before recycling",
      "Remove caps and labels if required",
      "Flatten containers to save space",
      "Use designated yellow recycling bin",
    ],
    recyclingRecommendations: [
      "Check recycling number (1–7) on container",
      "Take to nearest plastic recycling center",
      "Participate in plastic buyback programs",
      "Avoid burning plastic — releases toxic gases",
    ],
    environmentalImpact: "Plastic takes 400–1000 years to decompose. Recycling reduces ocean pollution, saves petroleum resources, and cuts CO2 emissions significantly.",
    localFacilities: ["Plastic recycling depot", "Extended Producer Responsibility collection point", "Scrap dealer"],
    recommendation: {
      recommendation: "Segregate by plastic type and deliver to nearest recycling facility.",
      reasoning: "Proper plastic recycling prevents soil and water contamination and generates income through material recovery.",
      confidenceScore: 93,
      limitations: "Mixed or contaminated plastics may not be recyclable. Check local facility capabilities.",
      riskLevel: "Medium",
      expertWarning: false,
    },
    analyzedAt: new Date().toISOString(),
  },
  Metal: {
    category: "Metal",
    subCategory: "Ferrous Metal / Steel",
    confidenceScore: 91,
    disposalGuidance: ["Keep dry to prevent rusting before recycling", "Separate ferrous and non-ferrous metals", "Take to scrap metal dealer"],
    recyclingRecommendations: ["Sell to scrap metal dealers", "Municipal metal recycling program", "Donate usable metal items"],
    environmentalImpact: "Metal recycling saves 74% of energy compared to virgin production and reduces mining impacts significantly.",
    localFacilities: ["Scrap metal yard", "Municipal recycling center", "Automotive recyclers"],
    recommendation: { recommendation: "Deliver to local scrap dealer for recycling.", reasoning: "Metal has high recycling value and can generate income.", confidenceScore: 91, limitations: "Contaminated or painted metal may fetch lower prices.", riskLevel: "Low", expertWarning: false },
    analyzedAt: new Date().toISOString(),
  },
  Paper: {
    category: "Paper",
    subCategory: "Cardboard / Paper",
    confidenceScore: 87,
    disposalGuidance: ["Keep dry — wet paper cannot be recycled", "Flatten cardboard boxes", "Remove food-contaminated portions"],
    recyclingRecommendations: ["Paper recycling bin", "Sell to kabadiwala/paper dealer", "Office paper recycling program"],
    environmentalImpact: "Recycling 1 ton of paper saves 17 trees and 26,000 liters of water.",
    localFacilities: ["Paper recycling facility", "School stationery drives", "Newspaper recycling depot"],
    recommendation: { recommendation: "Keep dry and deliver to nearest paper recycling depot.", reasoning: "Paper is one of the most efficiently recycled materials, with 60–80% fiber recovery.", confidenceScore: 87, limitations: "Food-soiled paper (pizza boxes) cannot typically be recycled.", riskLevel: "Low", expertWarning: false },
    analyzedAt: new Date().toISOString(),
  },
  Electronic: {
    category: "Electronic",
    subCategory: "E-Waste / Small Electronics",
    confidenceScore: 95,
    disposalGuidance: ["Never throw in regular trash — contains hazardous materials", "Remove batteries separately if possible", "Take to certified e-waste facility", "Do not disassemble without proper equipment"],
    recyclingRecommendations: ["Certified e-waste recycler", "Manufacturer take-back programs", "Government e-waste collection drives", "Donate functional devices to NGOs"],
    environmentalImpact: "E-waste contains lead, mercury, cadmium — hazardous to soil and groundwater. Proper recycling recovers valuable gold, silver, copper from circuit boards.",
    localFacilities: ["Certified e-waste recycling center", "Brand take-back counter", "District e-waste collection camp"],
    recommendation: { recommendation: "Deliver to certified e-waste facility immediately. Never burn or break open electronic components.", reasoning: "Improper e-waste disposal contaminates groundwater and poses serious health risks to communities.", confidenceScore: 95, limitations: "E-waste regulations vary by state. Verify local guidelines.", riskLevel: "High", expertWarning: true, expertWarningMessage: "E-waste contains hazardous materials. Only certified handlers should process this waste." },
    analyzedAt: new Date().toISOString(),
  },
  Hazardous: {
    category: "Hazardous",
    subCategory: "Chemical / Pesticide Waste",
    confidenceScore: 88,
    disposalGuidance: ["DO NOT mix with regular waste", "Store in original sealed container", "Keep away from children and animals", "Contact local hazardous waste authority immediately"],
    recyclingRecommendations: ["Hazardous waste treatment facility", "Chemical manufacturer return program", "Government hazardous waste collection event"],
    environmentalImpact: "Improper disposal of hazardous waste can contaminate groundwater for decades, kill soil microorganisms, and accumulate in food chains.",
    localFacilities: ["Common Hazardous Waste Treatment & Disposal Facility", "State Pollution Control Board collection point"],
    recommendation: { recommendation: "Contact State Pollution Control Board immediately for proper disposal guidance.", reasoning: "Hazardous waste requires specialized handling to prevent environmental contamination and legal liability.", confidenceScore: 88, limitations: "Specific treatment method depends on exact chemical composition.", riskLevel: "High", expertWarning: true, expertWarningMessage: "Hazardous waste detected. Do NOT attempt self-disposal. Contact environmental authorities." },
    analyzedAt: new Date().toISOString(),
  },
};

// Helper to convert File to Base64 in client-side
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

// ---- Mock AI Functions ----
export async function analyzeCropDisease(imageFile: File): Promise<CropDiseaseResult> {
  try {
    const base64 = await fileToBase64(imageFile);
    const res = await fetch("/api/analyze-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: base64, task: "crop-disease" }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.result) {
        return {
          ...data.result,
          analyzedAt: new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.error("Real crop analysis failed, falling back to mock:", err);
  }

  await simulateAIProcessing(2000, 4000);
  return CROP_DISEASES[Math.floor(Math.random() * CROP_DISEASES.length)];
}

export async function identifyPest(imageFile: File): Promise<PestIdentificationResult> {
  try {
    const base64 = await fileToBase64(imageFile);
    const res = await fetch("/api/analyze-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: base64, task: "pest-identification" }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.result) {
        return {
          ...data.result,
          analyzedAt: new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.error("Real pest analysis failed, falling back to mock:", err);
  }

  await simulateAIProcessing(2000, 3500);
  return PEST_RESULTS[Math.floor(Math.random() * PEST_RESULTS.length)];
}

export async function analyzeSoilHealth(input: SoilInput): Promise<SoilHealthResult> {
  await simulateAIProcessing(1500, 3000);
  const healthScore = Math.round(
    ((input.ph >= 6 && input.ph <= 7.5 ? 25 : 10) +
      (input.nitrogen > 200 ? 20 : input.nitrogen > 100 ? 15 : 5) +
      (input.organicMatter > 3 ? 20 : input.organicMatter > 1.5 ? 12 : 5) +
      (input.moisture >= 40 && input.moisture <= 60 ? 20 : 10) +
      15)
  );

  const deficiencies: string[] = [];
  if (input.nitrogen < 120) deficiencies.push("Nitrogen (N) — Low");
  if (input.phosphorus < 20) deficiencies.push("Phosphorus (P) — Low");
  if (input.potassium < 150) deficiencies.push("Potassium (K) — Low");
  if (input.organicMatter < 1.5) deficiencies.push("Organic Matter — Low");

  return {
    healthScore: Math.min(healthScore, 100),
    phStatus: input.ph < 6 ? "Acidic" : input.ph > 7.5 ? "Alkaline" : "Neutral",
    nutrientLevels: {
      N: input.nitrogen > 200 ? "High" : input.nitrogen > 100 ? "Medium" : "Low",
      P: input.phosphorus > 30 ? "High" : input.phosphorus > 15 ? "Medium" : "Low",
      K: input.potassium > 200 ? "High" : input.potassium > 100 ? "Medium" : "Low",
    },
    deficiencies,
    suitableCrops: getSuitableCrops(input),
    fertilizerRecommendations: getFertilizerRecs(input, deficiencies),
    organicAlternatives: [
      "Compost — 5–10 tonnes/ha",
      "Vermicompost — 3–5 tonnes/ha",
      "Farmyard manure — 10–15 tonnes/ha",
      "Green manure (Dhaincha/Sunhemp)",
    ],
    improvementStrategies: getSoilImprovementStrategies(input),
    recommendation: {
      recommendation: `Soil health is ${healthScore >= 60 ? "acceptable" : "below optimal"}. ${deficiencies.length > 0 ? `Address deficiencies: ${deficiencies.slice(0, 2).join(", ")}.` : "Maintain current nutrient levels."}`,
      reasoning: `pH of ${input.ph} ${input.ph >= 6 && input.ph <= 7.5 ? "is ideal for most crops" : "needs correction"}. Organic matter at ${input.organicMatter}% ${input.organicMatter >= 3 ? "supports good soil biology" : "is below recommended 3% threshold"}.`,
      confidenceScore: 85,
      limitations: "Manual soil input analysis has ~85% accuracy. Soil lab testing recommended for precise recommendations.",
      riskLevel: healthScore >= 60 ? "Low" : healthScore >= 40 ? "Medium" : "High",
      expertWarning: healthScore < 40,
      expertWarningMessage: "Low soil health score. Consult a soil scientist or agricultural officer for remediation plan.",
    },
    analyzedAt: new Date().toISOString(),
  };
}

function getSuitableCrops(s: SoilInput): string[] {
  if (s.texture === "Sandy") return ["Groundnut", "Watermelon", "Sweet Potato", "Carrot", "Cowpea"];
  if (s.texture === "Clay") return ["Rice", "Sugarcane", "Wheat", "Cabbage", "Broccoli"];
  if (s.texture === "Loamy") return ["Maize", "Soybean", "Cotton", "Tomato", "Pepper", "Onion"];
  return ["Wheat", "Maize", "Sorghum", "Millet"];
}

function getFertilizerRecs(s: SoilInput, deficiencies: string[]): string[] {
  const recs: string[] = [];
  if (deficiencies.some((d) => d.includes("Nitrogen"))) recs.push("Urea (46% N) — 100–120 kg/ha in split doses");
  if (deficiencies.some((d) => d.includes("Phosphorus"))) recs.push("DAP (18:46:0) — 50–60 kg/ha at sowing");
  if (deficiencies.some((d) => d.includes("Potassium"))) recs.push("MOP (60% K) — 40–50 kg/ha at sowing");
  if (s.ph < 5.5) recs.push("Agricultural lime — 2–3 tonnes/ha to correct acidity");
  if (s.ph > 8) recs.push("Gypsum — 500 kg/ha to correct alkalinity");
  if (recs.length === 0) recs.push("Balanced NPK 10:26:26 as maintenance dose");
  return recs;
}

function getSoilImprovementStrategies(s: SoilInput): string[] {
  const strategies: string[] = [];
  if (s.organicMatter < 2) strategies.push("Add organic matter through crop residue incorporation");
  if (s.ph < 5.5) strategies.push("Apply agricultural lime to raise pH");
  if (s.ph > 8) strategies.push("Apply sulfur or gypsum to lower pH");
  if (s.moisture < 30) strategies.push("Improve water retention with mulching");
  strategies.push("Practice crop rotation to break pest and disease cycles");
  strategies.push("Avoid tillage when soil is too wet or dry");
  strategies.push("Establish cover crops in off-season");
  return strategies;
}

export async function generateIrrigationPlan(input: IrrigationInput): Promise<IrrigationResult> {
  try {
    const res = await fetch("/api/irrigation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.result) {
        return {
          ...data.result,
          generatedAt: new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.error("Real irrigation analysis failed, falling back to mock:", err);
  }

  // Fallback if API or endpoint fails
  await simulateAIProcessing(1500, 2500);
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const schedule = days.map((day, i) => ({
    day,
    shouldIrrigate: i !== 2 && i !== 5,
    amountMM: i === 0 || i === 3 ? 25 : i === 1 || i === 4 ? 20 : 0,
    timeOfDay: "6:00 AM – 8:00 AM",
    reason: i === 2 ? "Weather forecast: Rain expected" : i === 5 ? "Rest day — soil moisture adequate" : "Normal irrigation cycle",
  }));

  return {
    weeklySchedule: schedule,
    totalWaterNeededMM: 90,
    waterSavingTips: [
      "Use drip irrigation to save 30–40% water vs flood irrigation",
      "Irrigate in early morning to reduce evaporation losses",
      "Apply mulch to retain soil moisture",
      "Monitor soil moisture with tensiometer",
      "Avoid irrigation 24 hours after significant rainfall",
    ],
    droughtWarning: false,
    overwateringAlert: false,
    alerts: ["Light rain expected Wednesday — skip irrigation that day", "Temperatures rising Thursday–Friday — monitor crop closely"],
    recommendation: {
      recommendation: `Irrigate ${input.cropType} with 25mm water on Monday/Thursday and 20mm on Tuesday/Friday. Skip Wednesday (rain) and Saturday.`,
      reasoning: `${input.cropType} in ${input.growthStage} stage requires 4–6mm/day evapotranspiration. Local weather shows 12mm rainfall expected mid-week.`,
      confidenceScore: 82,
      limitations: "Schedule based on weather forecast accuracy. Adjust based on actual rainfall and soil moisture observations.",
      riskLevel: "Low",
      expertWarning: false,
    },
    generatedAt: new Date().toISOString(),
  };
}

export async function analyzeWaste(imageFile: File): Promise<WasteSegregationResult> {
  try {
    const base64 = await fileToBase64(imageFile);
    const res = await fetch("/api/analyze-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: base64, task: "waste-segregation" }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.result) {
        return {
          ...data.result,
          analyzedAt: new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.error("Real waste analysis failed, falling back to mock:", err);
  }

  await simulateAIProcessing(1500, 3000);
  const categories: WasteCategory[] = ["Organic", "Plastic", "Metal", "Paper", "Electronic", "Hazardous"];
  const randomCategory = categories[Math.floor(Math.random() * categories.length)];
  return WASTE_RESULTS[randomCategory];
}

export async function getMockWeatherData(location: string): Promise<WeatherData> {
  await simulateAIProcessing(800, 1500);
  return {
    location,
    current: {
      temp: 28 + Math.round(Math.random() * 8),
      feelsLike: 31,
      humidity: 65 + Math.round(Math.random() * 20),
      windSpeed: 12 + Math.round(Math.random() * 10),
      uvIndex: 7,
      condition: "Partly Cloudy",
      conditionIcon: "⛅",
      rainfall: 0,
      pressure: 1012,
      visibility: 10,
    },
    forecast: [
      { day: "Mon", date: "Jun 10", high: 34, low: 24, condition: "Sunny", rainfall: 0, humidity: 60, windSpeed: 10 },
      { day: "Tue", date: "Jun 11", high: 32, low: 25, condition: "Partly Cloudy", rainfall: 2, humidity: 68, windSpeed: 14 },
      { day: "Wed", date: "Jun 12", high: 29, low: 23, condition: "Rain Showers", rainfall: 18, humidity: 85, windSpeed: 20 },
      { day: "Thu", date: "Jun 13", high: 31, low: 24, condition: "Cloudy", rainfall: 5, humidity: 75, windSpeed: 12 },
      { day: "Fri", date: "Jun 14", high: 33, low: 25, condition: "Sunny", rainfall: 0, humidity: 58, windSpeed: 8 },
      { day: "Sat", date: "Jun 15", high: 35, low: 26, condition: "Hot & Sunny", rainfall: 0, humidity: 52, windSpeed: 6 },
      { day: "Sun", date: "Jun 16", high: 30, low: 22, condition: "Thunderstorm", rainfall: 35, humidity: 90, windSpeed: 25 },
    ],
    farmingAlerts: [
      { type: "irrigation", title: "Skip Irrigation Wednesday", message: "18mm rain expected — natural irrigation sufficient", severity: "Low" },
      { type: "harvest", title: "Harvest Window: Thursday–Saturday", message: "Dry spell with low humidity ideal for harvesting", severity: "Low" },
      { type: "risk", title: "Storm Warning Sunday", message: "Heavy thunderstorm expected — secure equipment and young plants", severity: "High" },
      { type: "pest", title: "High Aphid Risk", message: "Warm and humid conditions favor aphid population explosion", severity: "Medium" },
    ],
    lastUpdated: new Date().toISOString(),
  };
}

export async function getMockEnvironmentalData(location: string): Promise<EnvironmentalData> {
  await simulateAIProcessing(800, 1500);
  const aqi = 45 + Math.round(Math.random() * 80);
  return {
    location,
    airQuality: {
      aqi,
      aqiCategory: aqi <= 50 ? "Good" : aqi <= 100 ? "Moderate" : "Unhealthy for Sensitive Groups",
      pm25: 12 + Math.round(Math.random() * 25),
      pm10: 30 + Math.round(Math.random() * 40),
      no2: 15 + Math.round(Math.random() * 20),
      so2: 5 + Math.round(Math.random() * 15),
      co: 0.4 + Math.random() * 0.6,
      o3: 30 + Math.round(Math.random() * 30),
    },
    waterQuality: {
      score: 72,
      ph: 7.1,
      turbidity: 3.2,
      dissolvedOxygen: 8.4,
      status: "Good",
    },
    environmentalHealthScore: 68,
    pollutionLevel: aqi <= 50 ? "Good" : aqi <= 100 ? "Moderate" : "Unhealthy",
    recommendations: [
      "Use organic farming practices to reduce chemical runoff into water bodies",
      "Plant windbreaks and tree rows to reduce dust pollution",
      "Avoid open burning of crop residues — use mulching or composting instead",
      "Install rainwater harvesting systems to reduce groundwater depletion",
      "Monitor irrigation drainage to prevent waterlogging and soil salinization",
    ],
    lastUpdated: new Date().toISOString(),
  };
}

// ---- Chat AI ----
const CHAT_RESPONSES = {
  en: [
    "Based on your description, I recommend checking your crops for early signs of infection. Early detection is key to preventing major crop loss.",
    "For soil with pH below 6.0, lime application at 2–3 tonnes per hectare can help restore optimal growing conditions.",
    "Drip irrigation can reduce water usage by 30–40% compared to flood irrigation while maintaining crop yields.",
    "The symptoms you describe are consistent with nutrient deficiency. A soil test would help identify the specific deficiency.",
    "During monsoon season, ensure proper field drainage to prevent waterlogging, which can damage crop roots.",
    "I recommend using neem-based pesticides as an organic alternative — they are effective against most soft-bodied insects.",
  ],
  te: [
    "మీరు వివరించిన లక్షణాలు పోషక లోపానికి సంబంధించినవిగా కనిపిస్తున్నాయి. మట్టి పరీక్ష చేయించుకోవడం మంచిది.",
    "మీ పంటలను తరచూ తనిఖీ చేయండి. వ్యాధి ముందుగా గుర్తిస్తే, పంట నష్టాన్ని నివారించవచ్చు.",
    "వేప ఆధారిత పురుగుమందులు మృదువైన కీటకాలకు వ్యతిరేకంగా సమర్థవంతంగా పనిచేస్తాయి.",
    "నీటి పారుదల మెరుగుపరచడానికి నీటి బిందు సేద్యం ఉపయోగించండి — ఇది 30-40% నీటిని ఆదా చేస్తుంది.",
  ],
  hi: [
    "आपके लक्षण पोषक तत्वों की कमी के संकेत देते हैं। मिट्टी परीक्षण कराना उचित होगा।",
    "अपनी फसलों की नियमित जांच करें — शुरुआती पहचान से फसल हानि को रोका जा सकता है।",
    "नीम आधारित कीटनाशक कोमल कीटों के खिलाफ प्रभावी हैं और पर्यावरण के अनुकूल हैं।",
    "ड्रिप सिंचाई का उपयोग करें — यह 30-40% पानी बचाती है और उत्पादकता बनाए रखती है।",
  ],
};

export async function getChatResponse(message: string, language: "en" | "te" | "hi" = "en"): Promise<string> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, language }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.reply) {
        return data.reply;
      }
    }
  } catch (err) {
    console.error("Real chat API failed, falling back to mock:", err);
  }

  await simulateAIProcessing(800, 2000);
  const responses = CHAT_RESPONSES[language];
  
  const m = message.toLowerCase();
  if (m.includes("disease") || m.includes("leaf") || m.includes("spot") || m.includes("blight")) {
    return language === "en"
      ? "Based on your description, I recommend inspecting the affected leaves for fungal spores. Apply Mancozeb 75 WP at 2.5g/L if you see circular brown spots with yellow halos. Ensure good field drainage and avoid overhead irrigation."
      : responses[Math.floor(Math.random() * responses.length)];
  }
  if (m.includes("soil") || m.includes("ph") || m.includes("fertilizer") || m.includes("nutrient")) {
    return language === "en"
      ? "For optimal crop growth, maintain soil pH between 6.0–7.5. If your soil is acidic, apply agricultural lime at 2–3 tonnes/ha. Add compost or farmyard manure to improve organic matter content above 3%."
      : responses[Math.floor(Math.random() * responses.length)];
  }
  if (m.includes("water") || m.includes("irrigat") || m.includes("rain") || m.includes("drought")) {
    return language === "en"
      ? "For efficient water management, switch to drip irrigation which reduces water use by 30–40%. Irrigate in the early morning to minimize evaporation. Monitor soil moisture — most crops need 25–30mm of water per week."
      : responses[Math.floor(Math.random() * responses.length)];
  }
  if (m.includes("pest") || m.includes("insect") || m.includes("aphid") || m.includes("worm")) {
    return language === "en"
      ? "For pest management, I recommend the Integrated Pest Management (IPM) approach: Start with biological controls like encouraging natural predators. Use neem oil spray (2%) as first-line treatment. Reserve chemical pesticides for when pest populations exceed economic threshold."
      : responses[Math.floor(Math.random() * responses.length)];
  }
  if (m.includes("weather") || m.includes("temperature") || m.includes("monsoon") || m.includes("season")) {
    return language === "en"
      ? "Current weather patterns suggest increased moisture. Ensure proper field drainage to prevent waterlogging. During high humidity periods, fungal disease risk increases — prophylactic fungicide application every 14 days is recommended for susceptible crops."
      : responses[Math.floor(Math.random() * responses.length)];
  }

  return responses[Math.floor(Math.random() * responses.length)];
}
