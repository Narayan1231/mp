
import { GoogleGenAI, Type } from "@google/genai";
import type { ValidationResponse, FractureAnalysisResponse } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
        if (typeof reader.result === 'string') {
            resolve(reader.result.split(',')[1]);
        } else {
            resolve('');
        }
    };
    reader.readAsDataURL(file);
  });

  return {
    inlineData: {
      data: await base64EncodedDataPromise,
      mimeType: file.type,
    },
  };
};

export const validateXrayImage = async (file: File): Promise<ValidationResponse> => {
    const imagePart = await fileToGenerativePart(file);

    const prompt = `Is this image a medical X-ray of a bone? If it's a picture of something else, like a car or a cat, or not an X-ray, state that. Respond in JSON format.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, {text: prompt}] },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    is_xray: { type: Type.BOOLEAN, description: 'True if the image is a medical X-ray of a bone, otherwise false.' },
                    reason: { type: Type.STRING, description: 'A brief explanation for the decision.' },
                },
                required: ['is_xray', 'reason'],
            },
        },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};

export const analyzeFracture = async (file: File): Promise<FractureAnalysisResponse> => {
    const imagePart = await fileToGenerativePart(file);
    
    const prompt = `Analyze this X-ray image for bone fractures.
    1. Determine if a fracture is present.
    2. If a fracture is detected, identify its specific location on the bone.
    3. Suggest general, non-prescriptive treatment options or next steps. For example, "Immobilization and consultation with an orthopedic specialist is recommended."
    Respond in JSON format.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, {text: prompt}] },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    fracture_detected: { type: Type.BOOLEAN, description: 'True if a fracture is detected, otherwise false.' },
                    fracture_location: { type: Type.STRING, description: 'The specific location of the fracture if detected. Null if not detected.' },
                    suggested_treatment: { type: Type.STRING, description: 'General suggested treatment or next steps. Null if no fracture detected.' },
                },
                required: ['fracture_detected', 'fracture_location', 'suggested_treatment'],
            },
        },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};
