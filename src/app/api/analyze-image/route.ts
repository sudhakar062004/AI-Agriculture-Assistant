import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { image, task } = await req.json();
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "Groq API Key not configured" }, { status: 500 });
    }

    let prompt = "";
    if (task === "crop-disease") {
      prompt = `You are an expert plant pathologist AI specializing in agriculture and crops grown in India. Analyze the uploaded plant leaf image. Identify the crop and any disease present. Be highly accurate. If the image is not a plant leaf, state that in the diseaseName field. Return your response as a valid JSON object matching this schema:
{
  "diseaseName": "Disease Name (Common Name and Scientific Name in brackets)",
  "confidenceScore": 85,
  "severityLevel": "Mild" | "Moderate" | "Severe" | "Critical",
  "symptoms": ["symptom 1", "symptom 2"],
  "causes": ["cause 1", "cause 2"],
  "treatmentRecommendations": ["treatment 1", "treatment 2"],
  "preventiveMeasures": ["preventive 1", "preventive 2"],
  "fertilizerRecommendations": ["fertilizer 1"],
  "pesticideRecommendations": ["pesticide 1"],
  "affectedRegionDescription": "Description of the affected area visible on the leaf",
  "recommendation": {
    "recommendation": "General summary recommendation",
    "reasoning": "Why this recommendation is made",
    "confidenceScore": 85,
    "limitations": "Visual limitation disclaimer",
    "riskLevel": "Low" | "Medium" | "High",
    "expertWarning": true | false,
    "expertWarningMessage": "Optional warning if risk is High"
  }
}`;
    } else if (task === "pest-identification") {
      prompt = `You are an entomologist AI. Identify the pest/insect in the uploaded image. Return your response as a valid JSON object matching this schema:
{
  "pestName": "Common Name of the Pest",
  "scientificName": "Scientific Name of the Pest",
  "confidenceScore": 85,
  "behavior": "Describe the behavior and habits of this pest",
  "cropDamageRisk": "Low" | "Medium" | "High",
  "damageDescription": "What damage it causes to crops",
  "treatmentMethods": ["organic/chemical treatment 1", "treatment 2"],
  "ipmPractices": ["IPM practice 1", "IPM practice 2"],
  "recommendation": {
    "recommendation": "General recommendation",
    "reasoning": "Reasoning",
    "confidenceScore": 85,
    "limitations": "Limitations disclaimer",
    "riskLevel": "Low" | "Medium" | "High",
    "expertWarning": true | false,
    "expertWarningMessage": "Optional warning if risk is High"
  }
}`;
    } else {
      prompt = `You are an expert waste classification AI trained on recycling and waste management guidelines. Carefully analyze the uploaded image and classify the waste material.

IMPORTANT CLASSIFICATION RULES:
- "Organic": Food waste, vegetable/fruit peels, banana peel, orange peel, leftover food, rotten food, plant leaves, garden waste, tea/coffee waste, egg shells, food scraps. If the image shows ANY food item, fruit, vegetable peel, or biological/garden waste — classify as Organic.
- "Plastic": Plastic bottles, plastic bags, plastic containers, PET bottles, polythene, food packaging, plastic wrappers.
- "Metal": Tin cans, aluminium foil, iron, steel, copper wire, metal containers, bottle caps.
- "Paper": Newspapers, cardboard, paper bags, books, magazines, paper packaging.
- "Electronic": Circuit boards, mobile phones, laptops, chargers, batteries, cables, electrical equipment.
- "Hazardous": Paint, chemicals, pesticides, medicines, syringes, motor oil, bleach.

Be very precise. Look carefully at the image colours, textures, and materials. Do NOT guess Electronic unless you clearly see electronic components.

Return ONLY a valid JSON object with this exact schema:
{
  "category": "Organic" | "Plastic" | "Metal" | "Paper" | "Electronic" | "Hazardous",
  "subCategory": "Specific description e.g. Vegetable peels, Banana peel, PET bottle, Tin can",
  "confidenceScore": 90,
  "disposalGuidance": ["Step 1", "Step 2", "Step 3", "Step 4"],
  "recyclingRecommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"],
  "environmentalImpact": "Detailed environmental impact explanation",
  "localFacilities": ["Facility 1", "Facility 2", "Facility 3"],
  "recommendation": {
    "recommendation": "Main actionable advice",
    "reasoning": "Why this classification and recommendation",
    "confidenceScore": 90,
    "limitations": "Any limitations of visual classification",
    "riskLevel": "Low" | "Medium" | "High",
    "expertWarning": false,
    "expertWarningMessage": "Only if Hazardous or Electronic"
  }
}`;
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "meta-llama/llama-4-scout-17b-16e-instruct",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              { type: "image_url", image_url: { url: image } }
            ]
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.0,
        max_tokens: 1024
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({ error: `Groq Vision API error: ${errText}` }, { status: response.status });
    }

    const data = await response.json();
    const resultText = data.choices?.[0]?.message?.content;
    const parsedResult = JSON.parse(resultText);

    return NextResponse.json({ result: parsedResult });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
