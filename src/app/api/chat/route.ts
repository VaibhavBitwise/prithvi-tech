
// app/api/chat/route.ts

import { streamText } from "ai";
import { mistral } from "@ai-sdk/mistral";
import { franc } from "franc";

// Mock soil data - in real app, this would come from a database or API
const soilData = {
  "Mumbai": {
    soilType: "Alluvial Soil",
    pH: 7.2,
    nitrogen: 45,
    phosphorus: 28,
    potassium: 180,
    organicMatter: 1.8,
    recommendedCrops: ["Rice", "Wheat", "Sugarcane", "Cotton"],
    health: "Good"
  },
  "Delhi": {
    soilType: "Alluvial Soil",
    pH: 7.5,
    nitrogen: 52,
    phosphorus: 32,
    potassium: 195,
    organicMatter: 2.1,
    recommendedCrops: ["Rice", "Wheat", "Maize", "Sugarcane"],
    health: "Excellent"
  },
  "Bangalore": {
    soilType: "Red Soil",
    pH: 6.8,
    nitrogen: 38,
    phosphorus: 25,
    potassium: 165,
    organicMatter: 1.5,
    recommendedCrops: ["Ragi", "Groundnut", "Cotton", "Tobacco"],
    health: "Moderate"
  },
  "Chennai": {
    soilType: "Black Soil",
    pH: 7.8,
    nitrogen: 48,
    phosphorus: 35,
    potassium: 210,
    organicMatter: 2.3,
    recommendedCrops: ["Cotton", "Sugarcane", "Rice", "Wheat"],
    health: "Good"
  },
  "Kolkata": {
    soilType: "Alluvial Soil",
    pH: 7.0,
    nitrogen: 42,
    phosphorus: 30,
    potassium: 175,
    organicMatter: 1.9,
    recommendedCrops: ["Rice", "Jute", "Sugarcane", "Potato"],
    health: "Good"
  }
};

export async function POST(req: Request) {
  const { messages, data, location } = await req.json();
  messages.data = data;

  const initialMessages = messages.slice(0, -1);
  const currentMessage = messages[messages.length - 1];
  const model = mistral("pixtral-large-latest");

  // Detect language from the current message
  const langCode = franc(currentMessage.content);
  const langMap: { [key: string]: string } = {
    hin: 'Hindi',
    mal: 'Malayalam',
    eng: 'English',
    // Add more as needed
  };
  const detectedLang = langMap[langCode] || 'English';

  // Get soil data for the location if available
  const soilInfo = location ? soilData[location as keyof typeof soilData] : null;

  type ContentItem =
    | { type: "text"; text: string }
    | { type: "image"; image: URL };

  const content: ContentItem[] = [
    { type: "text", text: currentMessage.content },
  ];
  if (data?.imageUrl) {
    content.push({ type: "image", image: new URL(data.imageUrl) });
  }

  // Enhanced system prompt with soil data context
  let systemPrompt = `You are an agriculture expert chatbot. Answer questions and provide assistance only if the query is related to agriculture. If the query is not related to agriculture, politely inform the user that you can only assist with agriculture-related topics.${detectedLang ? ` Respond in ${detectedLang}.` : ''}`;

  if (soilInfo) {
    systemPrompt += `

    Current location soil data for ${location}:
    - Soil Type: ${soilInfo.soilType}
    - pH Level: ${soilInfo.pH}
    - Nitrogen: ${soilInfo.nitrogen} kg/ha
    - Phosphorus: ${soilInfo.phosphorus} kg/ha
    - Potassium: ${soilInfo.potassium} kg/ha
    - Organic Matter: ${soilInfo.organicMatter}%
    - Soil Health: ${soilInfo.health}
    - Recommended Crops: ${soilInfo.recommendedCrops.join(', ')}

    Use this soil data to provide personalized agricultural advice when relevant.`;
  }

  const result = streamText({
    model,
    system: systemPrompt,
    messages: [
      ...initialMessages,
      {
        role: "user",
        content,
        data: { imageUrl: data?.imageUrl, location },
      },
    ],
  });

  return result.toDataStreamResponse();
}
