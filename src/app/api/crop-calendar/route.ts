import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { cropName, location, latitude, longitude } = await req.json();
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      console.warn("GROQ_API_KEY is not configured. Falling back to dynamic mock generation.");
      
      const isCustom = !["Rice", "Wheat", "Maize", "Cotton"].includes(cropName);
      
      return NextResponse.json({
        result: {
          cropName,
          location,
          optimalSowing: "Late June to Mid-July",
          optimalHarvesting: "October to November",
          durationDays: 120,
          idealSoil: "Well-drained loam or sandy loam",
          waterRequirements: "Moderate to High",
          schedule: [
            { phase: "Land Preparation", duration: "Week 1-2", details: "Deep plowing and adding organic manure." },
            { phase: "Sowing / Transplanting", duration: "Week 3", details: "Maintain proper spacing and seed depth." },
            { phase: "Vegetative Growth", duration: "Week 4-8", details: "Apply first dose of NPK. Ensure consistent moisture." },
            { phase: "Flowering & Fruiting", duration: "Week 9-13", details: "Critical stage for irrigation. Watch out for pests." },
            { phase: "Harvesting", duration: "Week 14-16", details: "Harvest when mature and moisture content drops." }
          ],
          proTips: [
            `For ${cropName} in ${location}, ensure timely sowing before the monsoon peaks.`,
            "Practice crop rotation to maintain soil fertility.",
            "Use pest-resistant varieties suited for local climate."
          ],
          confidenceScore: isCustom ? 65 : 85,
          generatedAt: new Date().toISOString(),
        }
      });
    }

    const prompt = `You are a professional agronomist AI.
Create a detailed, scientifically accurate crop calendar and growing schedule for:
- Crop Name: ${cropName}
- Location: ${location} (Lat: ${latitude ?? "N/A"}, Lon: ${longitude ?? "N/A"})

Analyze the climate of the given location and the requirements of the crop. Provide the optimal sowing window, harvesting window, and a phase-by-phase schedule.

Return your response as a valid JSON object matching this schema:
{
  "optimalSowing": "e.g. Mid-June to Early July",
  "optimalHarvesting": "e.g. October to November",
  "durationDays": number,
  "idealSoil": "e.g. Clay Loam",
  "waterRequirements": "e.g. High (1500mm)",
  "schedule": [
    {
      "phase": "e.g. Germination / Land Prep",
      "duration": "e.g. Week 1-2",
      "details": "Specific tasks and conditions"
    }
  ], // Provide exactly 4-6 phases
  "proTips": [
    "3 specific, actionable tips for this crop in this specific location"
  ],
  "confidenceScore": number // 0-100 based on certainty of data for this location/crop
}`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "You are a professional agronomist AI specialized in crop calendars. You must output valid JSON only."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({ error: `Groq API error: ${errText}` }, { status: response.status });
    }

    const data = await response.json();
    const resultText = data.choices?.[0]?.message?.content;
    const parsedResult = JSON.parse(resultText);

    return NextResponse.json({
      result: {
        cropName,
        location,
        ...parsedResult,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error: any) {
    console.error("Crop calendar generation failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
