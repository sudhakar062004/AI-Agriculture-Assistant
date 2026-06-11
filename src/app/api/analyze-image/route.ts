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
      prompt = `You are a plant pathologist AI. Analyze the uploaded plant leaf image. Identify any disease. Return your response as a valid JSON object matching this schema:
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
      prompt = `You are a recycling and waste management AI. Analyze the uploaded waste image. Classify it into one of these 6 categories: Organic, Plastic, Metal, Paper, Electronic, Hazardous. Return your response as a valid JSON object matching this schema:
{
  "category": "Organic" | "Plastic" | "Metal" | "Paper" | "Electronic" | "Hazardous",
  "subCategory": "E.g., PET bottle, banana peel, copper wire",
  "confidenceScore": 85,
  "disposalGuidance": ["Disposal step 1", "Disposal step 2"],
  "recyclingRecommendations": ["Recycling recommendation 1", "Recycling recommendation 2"],
  "environmentalImpact": "Explanation of the environmental impact of recycling or improper disposal of this material",
  "localFacilities": ["Generic facilities like municipal recycling, scrap dealer, compost bin"],
  "recommendation": {
    "recommendation": "Main advice",
    "reasoning": "Reasoning",
    "confidenceScore": 85,
    "limitations": "Limitations description",
    "riskLevel": "Low" | "Medium" | "High",
    "expertWarning": true | false,
    "expertWarningMessage": "Optional warning if category is Hazardous/Electronic"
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
        model: "llama-3.2-11b-vision-preview",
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
        temperature: 0.1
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
