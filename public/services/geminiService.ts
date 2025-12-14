import { GoogleGenAI, Type } from "@google/genai";
import { BouquetDesign, UserPreferences, Language } from "../types";

// --- CONFIGURATION ---
// Initialize Gemini Client
// The API key must be obtained exclusively from the environment variable process.env.API_KEY.
// We assume process.env.API_KEY is pre-configured and accessible.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getLanguageName = (code: Language): string => {
  const map: Record<Language, string> = {
    ja: 'Japanese',
    en: 'English',
    fr: 'French',
    it: 'Italian',
    es: 'Spanish',
    de: 'German',
    pl: 'Polish',
    zh: 'Simplified Chinese',
    ko: 'Korean',
    hi: 'Hindi',
    ar: 'Arabic'
  };
  return map[code] || 'English';
};

/**
 * Helper to clean JSON string from Markdown code blocks
 */
const cleanJsonString = (text: string): string => {
  if (!text) return "{}";
  // Remove ```json and ``` wrapping if present
  let clean = text.replace(/```json/g, "").replace(/```/g, "");
  return clean.trim();
};

/**
 * Generates the text-based bouquet plan using Gemini 2.5 Flash
 */
export const generateBouquetPlan = async (prefs: UserPreferences): Promise<BouquetDesign> => {
  // Use gemini-2.5-flash for text tasks
  const modelId = "gemini-2.5-flash";
  const langName = getLanguageName(prefs.language);
  
  // Construct a rich context based on inputs
  let contextString = `Occasion/Request: ${prefs.situation}`;
  if (prefs.gender) contextString += `, Recipient Gender: ${prefs.gender}`;
  if (prefs.ageGroup) contextString += `, Recipient Age Group: ${prefs.ageGroup}`;
  contextString += `, Target Output Language: ${langName}`;

  const systemInstruction = `
    You are a world-renowned floral artist and designer (Florist) with deep expertise in 'Hanakotoba' (Flower Language), color psychology, and global aesthetics.
    
    Your task is to design a bespoke flower bouquet based on the user's requirements, specifically tailored for a speaker of ${langName}.
    
    Inputs:
    - Recipient Gender: ${prefs.gender || "Not specified"}
    - Recipient Age: ${prefs.ageGroup || "Not specified"}
    - Situation: ${prefs.situation}
    - Target Language: ${langName}
    
    CRITICAL CULTURAL & AVAILABILITY CHECKS:
    1. **Cultural Sensitivity**: Analyze if the user's request (flowers or colors) has negative connotations in the culture associated with ${langName}.
       - If taboo: **DO NOT USE IT**. Choose a culturally appropriate substitute.
       - **MUST** populate the 'safetyAdvice' field explaining nicely (in ${langName}) why a specific flower was avoided due to cultural reasons if relevant.
    
    2. **Local Availability**: Prioritize flowers that are generally available and culturally recognized in regions where ${langName} is spoken, unless the user specifically asks for exotic flowers.
    
    Design Guidelines:
    1. **Personalization**: Tailor the flower choice and color palette to the age and gender.
    2. **Meaning**: Use flower meanings (Hanakotoba/Language of Flowers) relevant to the culture or universal meanings.
    3. **Visual Description**: Write a highly evocative, artistic description for the visual generation (English). Mention lighting, texture, and specifically the elegant wrapping paper and ribbon.
       - **CRITICAL**: The visual description MUST describe a hand-tied bouquet with wrapping. DO NOT describe it in a vase. DO NOT include any people, hands, or human figures.
    
    Ensure all output fields (title, concept, flowers, advice) are written in natural, poetic ${langName}.

    Output strictly in JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: contextString,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: `A poetic, artistic title for the bouquet (${langName})` },
            concept: { type: Type.STRING, description: `The design philosophy and mood (${langName})` },
            visualDescription: { type: Type.STRING, description: "Detailed prompt for image generation. Focus on the bouquet and wrapping details. STRICTLY NO VASE, NO HUMANS in the description. (English)" },
            flowers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: `Flower name (${langName})` },
                  color: { type: Type.STRING, description: `Specific color tone (${langName})` },
                  hanakotoba: { type: Type.STRING, description: `Flower meaning (${langName})` },
                  reason: { type: Type.STRING, description: `Why this fits (${langName})` },
                },
                required: ["name", "color", "hanakotoba", "reason"]
              }
            },
            occasionAdvice: { type: Type.STRING, description: `Stylist advice on how to present or preserve it (${langName})` },
            safetyAdvice: { type: Type.STRING, description: "If the user requested a taboo flower, explain here why it was rejected. Otherwise leave empty." }
          },
          required: ["title", "concept", "visualDescription", "flowers", "occasionAdvice"]
        }
      }
    });

    if (!response.text) {
      throw new Error("Empty response from AI service.");
    }

    const cleanedText = cleanJsonString(response.text);
    return JSON.parse(cleanedText) as BouquetDesign;

  } catch (error) {
    console.error("Gemini API Error (Plan):", error);
    throw new Error("Failed to generate bouquet plan. Please try again.");
  }
};

/**
 * Translates an existing BouquetDesign to a new language
 */
export const translateBouquetPlan = async (currentDesign: BouquetDesign, targetLang: Language): Promise<BouquetDesign> => {
  const modelId = "gemini-2.5-flash";
  const langName = getLanguageName(targetLang);

  const systemInstruction = `
    You are an expert translator and florist. 
    Translate the provided flower bouquet design JSON into natural, poetic ${langName}.
    
    Rules:
    1. Translate 'title', 'concept', 'occasionAdvice', 'safetyAdvice'.
    2. For 'flowers': Translate 'name', 'color', 'hanakotoba' (find the equivalent meaning in ${langName} culture if possible, or translate the meaning), and 'reason'.
    3. Keep 'visualDescription' exactly as is (do not translate).
    
    Maintain the JSON structure exactly.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: JSON.stringify(currentDesign),
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            concept: { type: Type.STRING },
            visualDescription: { type: Type.STRING },
            flowers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  color: { type: Type.STRING },
                  hanakotoba: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
                required: ["name", "color", "hanakotoba", "reason"]
              }
            },
            occasionAdvice: { type: Type.STRING },
            safetyAdvice: { type: Type.STRING }
          },
          required: ["title", "concept", "visualDescription", "flowers", "occasionAdvice"]
        }
      }
    });

    if (!response.text) {
      throw new Error("Empty response from translation service.");
    }

    const cleanedText = cleanJsonString(response.text);
    return JSON.parse(cleanedText) as BouquetDesign;

  } catch (error) {
    console.error("Gemini API Error (Translate):", error);
    throw new Error("Failed to translate bouquet plan.");
  }
};

/**
 * Generates an image of the bouquet
 */
export const generateBouquetImage = async (visualDescription: string): Promise<string> => {
  // Use gemini-2.5-flash-image for image generation
  const modelId = "gemini-2.5-flash-image"; 

  const imagePrompt = `
    Masterpiece floral photography.
    Subject: A beautiful hand-tied flower bouquet wrapped in elegant paper and ribbon. ${visualDescription}.
    Composition: Wide angle full shot. The entire bouquet must be fully visible from top to bottom, including the wrapping and stems. Center the subject with generous negative space around it to ensure no part is cropped. The bouquet is lying on a neutral surface. STRICTLY NO VASE, NO GLASS CONTAINER, NO hands, NO people.
    Style: Kinfolk magazine style, high-end commercial floral photography, soft window light, ethereal atmosphere.
    Tech Specs: 8k resolution, highly detailed, macro details visible, depth of field, neutral aesthetic background (stone, linen, or blurred studio).
    No text, no watermark.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: imagePrompt,
      config: {
        imageConfig: {
            aspectRatio: "1:1"
        }
      }
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("No content generated.");
    }

    const parts = candidates[0].content.parts;
    for (const part of parts) {
      // Check for inline data (image bytes)
      if (part.inlineData && part.inlineData.data) {
        return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
      }
    }

    // If we reached here, the model probably returned text (describing the image) instead of an image.
    console.warn("Model returned text instead of image data. Image generation might not be supported by the selected model.");
    throw new Error("Image data not found in response.");

  } catch (error) {
    console.error("Gemini API Error (Image):", error);
    throw error;
  }
};
