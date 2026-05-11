import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisRecord, ContentType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const geminiService = {
  async analyzeContent(type: ContentType, input: { file?: File, text?: string }): Promise<Partial<AnalysisRecord>> {
    let prompt = "";
    let parts: any[] = [];

    if (type === 'text') {
      prompt = `You are an expert linguistics and AI content forensic analyst. Analyze this text for signs of AI generation, manipulation, or synthetic origin. 
      
      Examine specifically for:
      1. Perplexity and Burstiness: AI often has very uniform sentence lengths and predictable word choices.
      2. Linguistic Fingerprints: Look for "GPT-isms" like excessive use of transition words (e.g., "Furthermore", "In conclusion", "Moreover"), over-explaining simple concepts, or a lack of specific, earthy sensory details.
      3. Logical Consistency: Check for subtle contradictions or "hallucinations" of facts.
      4. Stylistic Markers: AI often writes in a neutral, corporate, or overly polite tone.

      Return a confidence score from 0-100 indicating how "Synthetic/Fake" the text appears. 
      If 0, it is definitely human. If 100, it is definitely AI.
      
      In the verdict field:
      - "fake" means AI-generated or highly synthetic.
      - "real" means human-written or authentic.
      - "uncertain" means a mix or hard to tell.
      
      TEXT TO ANALYZE:
      "${input.text}"`;
      parts.push({ text: prompt });
    } else {
      const mimeType = input.file?.type || (type === 'image' ? 'image/jpeg' : 'video/mp4');
      const base64Data = await fileToBase64(input.file!);
      
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });

      if (type === 'image') {
        prompt = `You are an expert AI forensic analyst. Analyze this image for signs of manipulation, AI generation, or deepfake. Examine: facial features, lighting/shadows, background consistency, edge blending, GAN artifacts, compression patterns. Be thorough. Return a confidence score between 0 and 100 representing how certain you are of the verdict.`;
      } else {
        prompt = `You are an expert deepfake and video forensics analyst. Analyze this video (provided as images/frames) for signs of manipulation, deepfake generation, or AI synthesis. Examine: facial consistency across frames, lip sync, temporal coherence, blending artifacts, lighting consistency, background stability, motion blur, and GAN signatures. Return a confidence score between 0 and 100 representing how certain you are of the verdict.`;
      }
      parts.push({ text: prompt });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: { type: Type.STRING, enum: ["real", "fake", "uncertain"] },
            confidence: { type: Type.NUMBER, description: "Confidence score from 0 to 100" },
            summary: { type: Type.STRING },
            indicators: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  status: { type: Type.STRING, enum: ["suspicious", "normal", "warning"] },
                  description: { type: Type.STRING }
                },
                required: ["name", "status", "description"]
              }
            },
            detailed_analysis: { type: Type.STRING },
            fact_check_suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["verdict", "confidence", "summary", "indicators", "detailed_analysis"]
        }
      }
    });

    const json = JSON.parse(response.text);
    
    // Normalize confidence: if AI returns 0-1 (e.g. 0.95), convert to 0-100
    let confidence = json.confidence;
    if (confidence <= 1 && confidence > 0 && !Number.isInteger(confidence)) {
      confidence = confidence * 100;
    }

    return {
      result: json.verdict,
      confidence: confidence,
      summary: json.summary,
      indicators: json.indicators,
      analysis_details: json.detailed_analysis,
      fact_check_suggestions: json.fact_check_suggestions || []
    };
  }
};

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = reader.result as string;
      resolve(base64String.split(',')[1]);
    };
    reader.onerror = error => reject(error);
  });
}
