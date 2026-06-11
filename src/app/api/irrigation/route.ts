import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { cropType, soilType, growthStage, fieldSizeHectares, location, latitude, longitude, weatherForecast } = await req.json();
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      // Return a realistic mock response with localized/custom-crop intelligence if no API key is provided
      console.warn("GROQ_API_KEY is not configured. Falling back to dynamic mock generation.");
      const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
      
      // Basic weather awareness in fallback
      const hasRain = weatherForecast?.precipitation_sum?.some((p: number) => p > 5) ?? false;
      const rainIndex = weatherForecast?.precipitation_sum?.findIndex((p: number) => p > 5) ?? -1;
      
      const schedule = days.map((day, i) => {
        const isRainyDay = i === rainIndex;
        const shouldIrrigate = !isRainyDay && i !== 5; // skip rest day and rainy day
        return {
          day,
          shouldIrrigate,
          amountMM: shouldIrrigate ? (soilType === "Sandy" ? 25 : soilType === "Clay" ? 15 : 20) : 0,
          timeOfDay: "6:00 AM – 8:00 AM",
          reason: isRainyDay 
            ? `Weather forecast: Rain expected (${weatherForecast.precipitation_sum[i]}mm)` 
            : i === 5 ? "Rest day — soil moisture adequate" : "Normal irrigation cycle",
        };
      });

      const totalWater = schedule.reduce((sum, d) => sum + d.amountMM, 0);

      return NextResponse.json({
        result: {
          weeklySchedule: schedule,
          totalWaterNeededMM: totalWater,
          waterSavingTips: [
            `For ${cropType} in ${soilType} soil, use drip irrigation to save 30–40% water.`,
            "Irrigate in the early morning to minimize evapotranspiration losses.",
            "Apply organic mulch to retain soil moisture and reduce surface run-off.",
            "Avoid irrigation within 24 hours of any significant rainfall event.",
          ],
          droughtWarning: false,
          overwateringAlert: hasRain && totalWater > 80,
          alerts: hasRain ? ["Rain expected this week — schedule adjusted accordingly."] : ["Stable dry weather — follow regular watering routine."],
          recommendation: {
            recommendation: `Irrigate ${cropType} on active days with soil-specific doses. Skip days with forecast rain.`,
            reasoning: `${cropType} in ${growthStage} stage has moderate water demands. Field size is ${fieldSizeHectares} ha.`,
            confidenceScore: 75,
            limitations: "Simulated fallback calculation. Configure GROQ_API_KEY for precise AI recommendations.",
            riskLevel: "Low",
            expertWarning: false,
          },
          generatedAt: new Date().toISOString(),
        }
      });
    }

    // Prepare weather context for the AI
    let weatherContext = "No weather forecast available.";
    if (weatherForecast && weatherForecast.time) {
      weatherContext = weatherForecast.time.map((date: string, i: number) => {
        const tempMax = weatherForecast.temperature_2m_max?.[i] ?? "N/A";
        const tempMin = weatherForecast.temperature_2m_min?.[i] ?? "N/A";
        const rain = weatherForecast.precipitation_sum?.[i] ?? 0;
        return `${date}: Max Temp ${tempMax}°C, Min Temp ${tempMin}°C, Expected Rainfall ${rain}mm`;
      }).join("\n");
    }

    const prompt = `You are a professional agricultural advisor and agronomist AI.
Create a detailed, scientifically accurate weekly irrigation plan for:
- Crop Type: ${cropType}
- Growth Stage: ${growthStage}
- Soil Type: ${soilType}
- Field Size: ${fieldSizeHectares} hectares
- Location: ${location} (Lat: ${latitude ?? "N/A"}, Lon: ${longitude ?? "N/A"})

Here is the 7-day weather forecast for this location:
${weatherContext}

Analyze the water requirements of "${cropType}" during its "${growthStage}" stage in "${soilType}" soil. Sandy soils drain fast, while clay retains water. Make sure the schedule aligns with the weather forecast: if significant rain (e.g. > 5mm) is expected on a day, skip irrigation or reduce it drastically, and mention this in the "reason" field.

Return your response as a valid JSON object matching this TypeScript schema:
{
  "weeklySchedule": [
    {
      "day": "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday",
      "shouldIrrigate": boolean,
      "amountMM": number, // amount of water in millimeters (0 if shouldIrrigate is false)
      "timeOfDay": "6:00 AM – 8:00 AM" | "5:00 PM – 7:00 PM" | "N/A" | string,
      "reason": "Scientific justification based on crop needs, soil evaporation, and weather forecast"
    }
  ],
  "totalWaterNeededMM": number, // total millimeters of irrigation for the week
  "waterSavingTips": string[], // 3 to 5 highly specific tips for this crop, stage, and soil
  "droughtWarning": boolean, // true if temperatures are extremely high and water is critically low
  "overwateringAlert": boolean, // true if rainfall is very heavy and irrigation should be shut off
  "alerts": string[], // any alerts about pests, fungal risk, or weather impacts
  "recommendation": {
    "recommendation": "Main summary of the irrigation recommendation",
    "reasoning": "Short scientific justification explaining the crop's water usage (Evapotranspiration/Crop Coefficient Kc) for this stage/soil/weather",
    "confidenceScore": number, // 0-100 score of plan accuracy
    "limitations": "Assumptions or limitations of the AI prediction (e.g., requires soil sensor validation)",
    "riskLevel": "Low" | "Medium" | "High",
    "expertWarning": boolean,
    "expertWarningMessage": "Optional warning if risk level is Medium/High"
  }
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
            content: "You are a professional agronomist AI specialized in smart irrigation scheduling. You must output valid JSON only."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2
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
        ...parsedResult,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error: any) {
    console.error("Irrigation plan generation failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
