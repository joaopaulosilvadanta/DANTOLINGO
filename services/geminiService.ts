import { GoogleGenAI, Modality, LiveServerMessage, Session, Blob, Chat, Type, CloseEvent } from "@google/genai";
import { SYSTEM_INSTRUCTION, CONVERSATION_SYSTEM_INSTRUCTION, ANALYSIS_SYSTEM_INSTRUCTION, CHATBOT_SYSTEM_INSTRUCTION, IMAGE_ANALYSIS_SYSTEM_INSTRUCTION, AUDIO_TRANSCRIPTION_INSTRUCTION } from '../constants';
import type { AiRequest, AiResponse, TargetLanguage, UserLevel, WritingFeedback, ImageAnalysisResult, MatchPairsData } from '../types';

const checkApiKey = () => {
    if (!process.env.API_KEY) {
        throw new Error("A chave de API do Gemini não foi configurada. Verifique as configurações do ambiente.");
    }
    return true;
}

const getAiInstance = () => {
    checkApiKey();
    return new GoogleGenAI({ apiKey: process.env.API_KEY as string });
}

// --- Lesson Generation Service ---

export async function getAiResponse(request: AiRequest): Promise<AiResponse> {
    const ai = getAiInstance();
    try {
        const isCulturalDive = request.focus_skill === 'cultural_dive';
        const isVirtualTrip = request.focus_skill === 'virtual_trip';
        
        // Use flash for general speed, but allow grounding to override. Pro is used for specific analysis tasks.
        const model = isCulturalDive || isVirtualTrip ? 'gemini-2.5-flash' : 'gemini-2.5-flash';
        const config: any = {
            systemInstruction: SYSTEM_INSTRUCTION,
        };

        if (isCulturalDive) {
            config.tools = [{ googleSearch: {} }];
        } else if (isVirtualTrip) {
            config.tools = [{ googleMaps: {} }];
        } else {
            config.responseMimeType = "application/json";
            // No thinking budget for flash model by default
        }

        const geminiResponse = await ai.models.generateContent({
            model: model,
            contents: JSON.stringify(request),
            config: config,
        });

        const jsonText = geminiResponse.text.trim();
        const cleanedJson = jsonText.replace(/^```json\s*|```\s*$/g, '');
        const parsedResponse = JSON.parse(cleanedJson) as AiResponse;

        // Attach grounding metadata if it exists
        const groundingMetadata = geminiResponse.candidates?.[0]?.groundingMetadata;
        if (groundingMetadata) {
            parsedResponse.groundingMetadata = groundingMetadata;
        }
        
        // Add unique IDs to match pairs and sanitize content
        if (parsedResponse.content && Array.isArray(parsedResponse.content)) {
            // Filter out any nullish or malformed items to prevent runtime errors.
            parsedResponse.content = parsedResponse.content.filter(item => item && item.type && item.data);

            parsedResponse.content.forEach(item => {
                if (item.type === 'match_pairs') {
                    const data = item.data as MatchPairsData;
                     // Ensure data and pairs exist and pairs is an array before trying to map.
                    if (data && Array.isArray(data.pairs)) {
                        data.pairs = data.pairs.map((p, i) => ({ ...p, id: `${Date.now()}-${i}`}));
                    } else if (data) {
                        // If pairs are missing or not an array for a match_pairs activity, default to an empty array.
                        (data as any).pairs = [];
                    }
                }
            });
        } else {
            // Ensure content is at least an empty array
            parsedResponse.content = [];
        }


        return parsedResponse;
    } catch (error) {
        console.error("Error fetching or parsing AI response:", error);
        if (error instanceof Error && error.message.includes('API key not valid')) {
             throw new Error("Sua chave de API não é válida. Verifique e tente novamente.");
        }
        throw new Error("Falha ao obter uma resposta válida da IA. Verifique sua conexão de rede.");
    }
}


// --- Writing Analysis Service ---
export async function analyzeUserText(text: string, targetLanguage: TargetLanguage): Promise<WritingFeedback> {
    const ai = getAiInstance();
    const prompt = `Idioma do texto: ${targetLanguage}. Texto do aluno para análise: "${text}"`;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro', // Use Pro for complex analysis
            contents: prompt,
            config: {
                systemInstruction: ANALYSIS_SYSTEM_INSTRUCTION,
                responseMimeType: 'application/json',
                thinkingConfig: { thinkingBudget: 32768 },
            },
        });
        
        const jsonText = response.text.trim();
        const cleanedJson = jsonText.replace(/^```json\s*|```\s*$/g, '');
        return JSON.parse(cleanedJson) as WritingFeedback;

    } catch (error) {
        console.error("Error analyzing user text:", error);
        throw new Error("Não foi possível analisar o texto. Tente novamente.");
    }
}


// --- Image Generation Service ---
export async function generateImage(prompt: string): Promise<string> {
    const ai = getAiInstance();
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '1:1',
            },
        });

        const base64ImageBytes = response.generatedImages?.[0]?.image?.imageBytes;
        if (!base64ImageBytes) {
            throw new Error("Nenhuma imagem foi retornada pela API.");
        }
        return base64ImageBytes;
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Não foi possível gerar a imagem. Tente novamente mais tarde.");
    }
}

// --- Image Analysis Service ---
export async function analyzeImage(base64ImageData: string, targetLanguage: TargetLanguage): Promise<ImageAnalysisResult> {
    const ai = getAiInstance();
    const languageName = new Intl.DisplayNames(['pt-BR'], { type: 'language' }).of(targetLanguage) || targetLanguage;

    const imagePart = {
        inlineData: {
            mimeType: 'image/jpeg',
            data: base64ImageData,
        },
    };
    const textPart = {
        text: `O idioma alvo é ${languageName}.`
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                systemInstruction: IMAGE_ANALYSIS_SYSTEM_INSTRUCTION,
                responseMimeType: 'application/json',
                 responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        identified_objects: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    object_name: { type: Type.STRING },
                                    example_sentence: { type: Type.STRING },
                                }
                            }
                        }
                    }
                 }
            },
        });

        const jsonText = response.text.trim();
        const cleanedJson = jsonText.replace(/^```json\s*|```\s*$/g, '');
        return JSON.parse(cleanedJson) as ImageAnalysisResult;

    } catch (error) {
        console.error("Error analyzing image:", error);
        throw new Error("Não foi possível analisar a imagem. Tente novamente com uma imagem diferente.");
    }
}

// --- Audio Transcription Service ---
export async function transcribeAudio(base64audioData: string, mimeType: string, targetLanguage: TargetLanguage): Promise<string> {
    const ai = getAiInstance();
    const languageName = new Intl.DisplayNames(['pt-BR'], { type: 'language' }).of(targetLanguage) || targetLanguage;

    const audioPart = {
        inlineData: {
            mimeType: mimeType,
            data: base64audioData,
        },
    };
    const textPart = {
        text: `Por favor, transcreva este áudio. O idioma falado é ${languageName}.`,
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [audioPart, textPart] },
            config: {
                systemInstruction: AUDIO_TRANSCRIPTION_INSTRUCTION,
            },
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error transcribing audio:", error);
        throw new Error("Não foi possível transcrever o áudio. Tente novamente.");
    }
}


// --- Text-to-Speech Service ---

export async function getTextToSpeech(text: string): Promise<string> {
    const ai = getAiInstance();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' }, 
                    },
                },
            },
        });
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
            throw new Error("No audio data received from TTS API.");
        }
        return base64Audio;
    } catch (error) {
        console.error("Error with Text-to-Speech API:", error);
        throw new Error("Falha ao gerar o áudio.");
    }
}


// --- Chatbot Service ---
export function startChat(targetLanguage: TargetLanguage): Chat {
    const ai = getAiInstance();
    const languageContext = `O aluno está aprendendo o seguinte idioma: ${targetLanguage}.`;
    
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash-lite',
        config: {
            systemInstruction: `${CHATBOT_SYSTEM_INSTRUCTION}\n\n${languageContext}`,
        },
    });
    return chat;
}

// --- Live Conversation Service ---

// Audio Encoding & Decoding Utilities (MUST be implemented manually)
export function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export async function startConversationSession(
    callbacks: {
        onOpen: () => void;
        onMessage: (message: LiveServerMessage) => Promise<void>;
        onError: (e: ErrorEvent) => void;
        onClose: (e: CloseEvent) => void;
    },
    targetLanguage: TargetLanguage,
    userLevel: UserLevel
): Promise<Session> {
    const ai = getAiInstance();
    const languageName = new Intl.DisplayNames(['pt-BR'], { type: 'language' }).of(targetLanguage) || targetLanguage;

    try {
        const sessionPromise = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            callbacks: {
                onopen: callbacks.onOpen,
                onmessage: callbacks.onMessage,
                onerror: callbacks.onError,
                onclose: callbacks.onClose,
            },
            config: {
                systemInstruction: `${CONVERSATION_SYSTEM_INSTRUCTION}\n\nO idioma alvo para a conversa é ${languageName}. O nível do aluno é ${userLevel}.`,
                responseModalities: [Modality.AUDIO],
                inputAudioTranscription: {},
                outputAudioTranscription: {},
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
                },
            },
        });
        return sessionPromise;
    } catch (error) {
        console.error("Error starting conversation session:", error);
        if (error instanceof Error && error.message.includes('API key')) {
            throw new Error("Sua chave de API não é válida ou está faltando.");
        }
        throw new Error("Não foi possível iniciar a sessão de conversação.");
    }
}