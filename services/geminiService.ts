
import { GoogleGenAI, Type } from "@google/genai";
import { ThumbnailConfig, StylePreset, SocialConfig, SocialTemplate } from '../types';
import { STYLE_PRESETS } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes the video title and channel to suggest a plan.
 */
export const analyzeVideoPlan = async (title: string, channel: string, url: string): Promise<Partial<ThumbnailConfig>> => {
  if (!process.env.API_KEY) throw new Error("Missing API Key");

  const prompt = `
    Analyze this YouTube video context:
    Title: "${title}"
    Channel Name: "${channel}"
    URL: "${url}"

    Tasks:
    1. Identify the most likely visual style for this channel (match one of these IDs: ${STYLE_PRESETS.filter(s => s.id !== 'custom').map(s => s.id).join(', ')}).
    2. Write 3 short, punchy text hook lines for a thumbnail (max 4 words each). varying emphasis.
    3. Describe the likely creator/presenter visually based on the Channel Name (e.g. "A young Indian man with a beard and glasses" or "A blonde woman in a studio"). If unknown, describe a generic professional presenter fitting the niche.
    
    Return JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                suggested_style_id: { type: Type.STRING },
                character_description: { type: Type.STRING },
                hook_lines: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            content: { type: Type.STRING },
                            emphasis: { type: Type.STRING, enum: ["strong", "medium", "light"] }
                        }
                    }
                }
            }
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    
    return {
        selected_style_id: data.suggested_style_id || 'cinematic',
        character_description: data.character_description || 'A content creator looking at the camera',
        hook_text_lines: data.hook_lines || []
    };
  } catch (error) {
    console.error("Analysis failed", error);
    return {
        selected_style_id: 'cinematic',
        character_description: 'A presenter facing the camera',
        hook_text_lines: [
            { content: "WATCH THIS", emphasis: "strong" },
            { content: "Before it's gone", emphasis: "medium" },
            { content: "Shocking Truth", emphasis: "light" }
        ]
    };
  }
};

/**
 * Refines a raw user concept into a polished video title.
 */
export const refineVideoConcept = async (rawInput: string): Promise<string> => {
  if (!process.env.API_KEY) throw new Error("Missing API Key");
  
  const prompt = `
    You are a YouTube viral expert.
    Refine this raw video idea/concept into a high-CTR, punchy Video Title/Topic string.
    Raw Input: "${rawInput}"
    
    Output ONLY the refined title string. No quotes.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });
    return response.text?.trim() || rawInput;
  } catch (error) {
    console.error("Refine failed", error);
    return rawInput;
  }
}

export const constructGeminiPrompt = (config: ThumbnailConfig): string => {
  const style = STYLE_PRESETS.find(s => s.id === config.selected_style_id) || STYLE_PRESETS[0];
  
  let styleModifier = style.prompt_modifier;
  if (style.id === 'custom') {
    styleModifier = config.custom_style_prompt || "High quality, clean composition, professional lighting";
  }

  const textContent = config.hook_text_lines
    .filter(l => l.content.trim() !== '')
    .map(l => `${l.content} (${l.emphasis} emphasis)`)
    .join(", ");

  const hasReferenceImage = config.reference_images && config.reference_images.length > 0;
  const hasStyleReference = config.style_reference_images && config.style_reference_images.length > 0;

  let identityInstruction = "";
  if (hasReferenceImage) {
    identityInstruction = `
    CRITICAL IDENTITY INSTRUCTION:
    - You have been provided with reference image(s) of a specific person. 
    - The generated character MUST match the facial features, hair style, eye shape, and skin tone of the person in the reference image(s) exactly.
    - Do not generate a generic person. Transfer the identity from the reference image to this new scene.
    - Maintain the person's key distinguishing features (e.g., beard, glasses, hair color, age) with maximum fidelity.
    `;
  }

  let styleInstruction = "";
  if (hasStyleReference) {
    styleInstruction = `
    VISUAL STYLE & BACKGROUND REFERENCE INSTRUCTION:
    - You have been provided with reference image(s) for the BACKGROUND and VISUAL STYLE.
    - IGNORE the human subjects/characters in these style reference images.
    - COPY the background environment, lighting scheme, color palette, texture, and mood of these style reference images.
    - The final image should look like it was taken in the exact same location/studio as the style reference images.
    `;
  }

  return `
    Create a high-CTR YouTube thumbnail image.
    
    CORE VISUAL STYLE: ${style.label}.
    STYLE MODIFIERS: ${styleModifier}.
    
    ${identityInstruction}
    ${styleInstruction}

    SUBJECT/CHARACTER DESCRIPTION: ${config.character_description}.
    POSE: Engaging, looking at viewer, emotion matching the title "${config.video_title}".
    
    TEXT OVERLAY ELEMENTS: The image must visually integrate space for text or implied text: "${textContent}".
    
    BACKGROUND: High quality, relevant to the video topic: "${config.video_title}".
    
    COMPOSITION: Rule of thirds, clear focal point, uncluttered, suitable for small screens.
    ASPECT RATIO: ${config.aspect_ratio}.
  `.trim();
};

export const generateThumbnailImage = async (
    prompt: string, 
    aspectRatio: string, 
    referenceImages: string[] = [], 
    styleReferenceImages: string[] = []
): Promise<string> => {
  if (!process.env.API_KEY) throw new Error("Missing API Key");

  try {
    const parts: any[] = [];

    // Add Character Reference images (Multimodal)
    referenceImages.forEach((imgDataUrl) => {
        const match = imgDataUrl.match(/^data:(.+);base64,(.+)$/);
        if (match) {
            parts.push({
                inlineData: {
                    mimeType: match[1],
                    data: match[2]
                }
            });
        }
    });

    // Add Style Reference images (Multimodal)
    styleReferenceImages.forEach((imgDataUrl) => {
        const match = imgDataUrl.match(/^data:(.+);base64,(.+)$/);
        if (match) {
            parts.push({
                inlineData: {
                    mimeType: match[1],
                    data: match[2]
                }
            });
        }
    });

    // Add prompt
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        imageConfig: { aspectRatio: aspectRatio }
      }
    });

    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Gemini Image Gen Error:", error);
    throw error;
  }
};

// --- SOCIAL CAROUSEL GENERATION ---

export const generateCarouselContent = async (config: SocialConfig): Promise<any> => {
  if (!process.env.API_KEY) throw new Error("Missing API Key");

  let schemaExplanation = "";
  if (config.selected_template === 'twitter_thread') {
      schemaExplanation = `
        Return a JSON object with a 'slides' array. 
        Each slide MUST follow this structure: { "id": 1, "type": "tweet_main_hook", "content": { "profile_name": "...", "tweet_body": "..." } }.
        Allowed types: 'tweet_main_hook', 'tweet_reply_chain', 'tweet_cta_profile_card'.
      `;
  } else if (config.selected_template === 'dark_mode_checklist') {
      schemaExplanation = `
        Return a JSON object with a 'slides' array.
        Each slide MUST follow this structure: { "id": 1, "type": "checklist_hook", "content": { "super_title": "...", "main_headline": "..." } }.
        Allowed types: 'checklist_hook', 'checklist_items', 'score_reveal_cta'.
      `;
  } else {
      schemaExplanation = `
        Return a JSON object with a 'slides' array.
        Each slide MUST follow this structure: { "id": 1, "type": "note_title", "content": { "folder_name": "...", "note_headline": "..." } }.
        Allowed types: 'note_title', 'note_body_highlighted', 'note_cta'.
      `;
  }

  const prompt = `
    You are a social media growth expert.
    Topic: "${config.topic}"
    Coach Name: "${config.coach_name}"
    Handle: "${config.coach_handle}"
    Template: "${config.selected_template}"

    Generate the content for a viral social media carousel.
    ${schemaExplanation}
    IMPORTANT: 
    1. ALL content data must be inside a nested "content" object within each slide.
    2. GENERATE AT LEAST 5-7 SLIDES to form a complete narrative arc. Do not stop at 1 or 2.
    
    Ensure the tone fits the requested template (e.g. Notepad = personal/raw, Dark Mode = strict/tech, Twitter = intellectual/value).
    Return ONLY the JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    return JSON.parse(response.text || "{}");
  } catch (error) {
      console.error("Social Gen Error", error);
      throw error;
  }
};
