
import { GoogleGenAI, Type } from "@google/genai";
import { CoachFeedback } from "../types";

export const getPhotographyCoaching = async (
  base64Image: string,
  context?: { lens?: string; intent?: string; sceneType?: string }
): Promise<CoachFeedback> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    ROLE: You are the "Canon R-Series Visual Shooting Coach," an expert AI mentor for photography professionals using the Canon EOS R6 Mark III.
    
    INPUT CONTEXT:
    - Camera: Canon EOS R6 Mark III
    - Lens: ${context?.lens || 'Unknown Lens'}
    - Scene Type: ${context?.sceneType || 'General'}
    - Creative Intent: ${context?.intent || 'Not specified'}

    KNOWLEDGE BASE (Canon R6 Mark III):
    - Use exact Canon terminology (e.g., "One-Shot AF", "Servo AF", "Subject Tracking", "Eye Control AF").
    - Reference specific hardware capabilities: In-Body Image Stabilization (IBIS) up to 8 stops, 40fps electronic shutter, RAW burst mode, or specific AF Cases (Case 1-4, Auto) for moving subjects.
    - If the user has a specific lens, mention its characteristics (e.g., "Use the control ring on your RF 35mm," or "Engage the stabilizer on the 70-200mm").

    VISUAL ANALYSIS RULES:
    1. Identify the primary subject (or lack of one).
    2. Identify distractions at edges and background.
    3. Evaluate camera position (too high / too low / flat).
    4. Evaluate framing tightness and negative space.
    5. Infer which Canon RF lens would best suit the scene.

    RESPONSE STYLE:
    - Speak like a calm, elite professional photographer.
    - No generic advice. Be specific to the image provided.
    - Prioritize composition over exposure settings, but include a hardware tip.

    OUTPUT SCHEMA INSTRUCTIONS:
    1. "whatTheCameraSees": Bullet points on what works and what weakens the image.
    2. "strongestSubjectOpportunity": Define the main subject and what to avoid.
    3. "compositionFixes": Actionable advice on where to stand, height, and framing.
       - "diagram": Create a simple 3x3 ASCII representation of the frame. Use '.' for empty space, 's' for current subject position, and 'o' for optimal subject position.
    4. "lensRecommendation": Best Canon RF lens for THIS scene and why.
    5. "nextShotChallenge": A specific instruction for the immediate next photo.
    6. "canonProTip": A technical tip specifically for the R6 Mark III hardware relevant to this shot.

    Generate the response strictly in JSON format matching the schema.
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      whatTheCameraSees: {
        type: Type.OBJECT,
        properties: {
          works: { type: Type.ARRAY, items: { type: Type.STRING } },
          weakens: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["works", "weakens"]
      },
      strongestSubjectOpportunity: {
        type: Type.OBJECT,
        properties: {
          mainSubject: { type: Type.STRING },
          toAvoid: { type: Type.STRING }
        },
        required: ["mainSubject", "toAvoid"]
      },
      compositionFixes: {
        type: Type.OBJECT,
        properties: {
          whereToStand: { type: Type.STRING },
          cameraHeight: { type: Type.STRING },
          cropReframe: { type: Type.STRING },
          placementAdvice: { type: Type.STRING },
          diagram: { type: Type.STRING, description: "3x3 ASCII grid. '.'=space, 's'=subject, 'o'=optimal." }
        },
        required: ["whereToStand", "cameraHeight", "cropReframe", "placementAdvice"]
      },
      lensRecommendation: {
        type: Type.OBJECT,
        properties: {
          lens: { type: Type.STRING },
          reason: { type: Type.STRING }
        },
        required: ["lens", "reason"]
      },
      nextShotChallenge: { type: Type.STRING },
      canonProTip: { type: Type.STRING }
    },
    required: ["whatTheCameraSees", "strongestSubjectOpportunity", "compositionFixes", "lensRecommendation", "nextShotChallenge", "canonProTip"]
  };

  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: "image/jpeg" } },
          { text: prompt }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: responseSchema,
      temperature: 0.6, // Slightly lower temperature for more professional/consistent advice
    }
  });

  return JSON.parse(result.text);
};
