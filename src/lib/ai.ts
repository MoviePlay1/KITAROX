import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function processImage(base64Image: string, instruction: string, mimeType: string = "image/png") {
  try {
    const textPart = {
      text: `Act as a professional AI image editor. The user wants to: "${instruction}". 
      Analyze the provided image and the instruction. 
      IMPORTANT: Since you are an LLM, you cannot directly edit the image binary and return it as a new binary file. 
      Instead, provide a detailed description of the edits to be made, or if you were connected to an image generation model, what prompt would you use?
      
      HOWEVER, for this application, if the instruction is one of the quick actions (like "Background removal", "Anime"), 
      explain exactly what changed in the image so the UI can simulate or describe the result.
      
      Output your response as JSON:
      {
        "description": "Explanation of the changes in Arabic",
        "detailedPrompt": "A detailed English prompt for an image generation model to achieve this effect",
        "suggestedTitle": "A short Arabic title for the result"
      }`,
    };

    const imagePart = {
      inlineData: {
        mimeType,
        data: base64Image.split(",")[1] || base64Image,
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Error:", error);
    throw error;
  }
}

export async function generateResultImage(base64Original: string, detailedPrompt: string) {
  // Use gemini-2.5-flash-image for image-to-image tasks
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Original.split(",")[1] || base64Original,
              mimeType: "image/png",
            },
          },
          {
            text: `Apply the following transformation strictly: ${detailedPrompt}. Return only the modified image.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image Gen Error:", error);
    throw error;
  }
}
