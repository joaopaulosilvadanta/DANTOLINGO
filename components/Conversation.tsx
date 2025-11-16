import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Session, LiveServerMessage, Blob, CloseEvent } from '@google/genai';
import { startConversationSession, encode, decode, decodeAudioData } from '../services/geminiService';
import type { TargetLanguage, UserLevel, ConversationTurn } from '../types';
import { StopCircleIcon } from './Chrome';

// --- ICONS ---
const MicrophoneIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path d="M8.25 4.5a3.75 3.75 0 1 1 7.5 0v8.25a3.75 3.75 0 1 1-7.5 0V4.5Z" /><path d="M6 10.5a.75.75 0 0 1 .75.75v1.5a5.25 5.25 0 1 0 10.5 0v-1.5a.75.75 0 0 1 1.5 0v1.5a6.75 6.75 0 1 1-13.5 0v-1.5A.75.75 0 0 1 6 10.5Z" /></svg>;


// --- Transcript Display ---
const Transcript: React.FC<{ turns: ConversationTurn[] }> = ({ turns }) => (
    <div className="flex-grow p-4 space-y-4 overflow-y-auto">
        {turns.map((turn, index) => (
            <div key={index} className={`flex items-start gap-3 ${turn.role === 'user' ? 'justify-end' : ''}`}>
                {turn.role === 'ai' && (
                    <div className="w-8 h-8 rounded-full bg-violet-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0" aria-hidden="true">AI</div>
                )}
                <div className={`p-3 rounded-lg max-w-sm ${turn.role === 'user' ? 'bg-blue-500 text-white rounded-br-none' : 'bg-slate-200 text-slate-800 rounded-bl-none'} ${!turn.isFinal ? 'opacity-70' : ''}`}>
                    <p>{turn.text}</p>
                </div>
            </div>
        ))}
    </div>
);

// --- Status Indicator ---
const StatusIndicator: React.FC<{ status: 'listening' | 'speaking' | 'connecting' | 'error', error?: string | null }> = ({ status, error }) => {
    const statusMap = {
        connecting: { text: "Conectando ao Professor...", color: "text-slate-500", iconColor: "bg-slate-400" },
        listening: { text: "Ouvindo...", color: "text-blue-600", iconColor: "bg-blue-500" },
        speaking: { text: "Professor está falando...", color: "text-violet-600", iconColor: "bg-violet-500" },
        error: { text: error || "Erro de conexão.", color: "text-red-600", iconColor: "bg-red-500" },
    };
    const { text, color, iconColor } = statusMap[status];

    return (
        <div className="flex items-center justify-center p-3 border-t border-slate-200">
            <div className={`w-3 h-3 rounded-full mr-3 ${status !== 'error' ? 'animate-pulse' : ''} ${iconColor}`}></div>
            <p className={`font-semibold ${color}`}>{text}</p>
        </div>
    );
};

// --- Conversation Component ---
interface ConversationProps {
    targetLanguage: TargetLanguage;
    userLevel: UserLevel;
    onEndConversation: () => void;
}

const Conversation: React.FC<ConversationProps> = ({ targetLanguage, userLevel, onEndConversation }) => {
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [transcript, setTranscript] = useState<ConversationTurn[]>([]);
    const [connectionState, setConnectionState] = useState<'idle' | 'connecting' | 'connected' | 'closed' | 'error'>('idle');
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const sessionPromiseRef = useRef<Promise<Session> | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const nextStartTimeRef = useRef<number>(0);
    const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

    const updateTranscript = useCallback((newTurn: ConversationTurn) => {
        setTranscript(prev => {
            const lastTurn = prev[prev.length - 1];
            if (lastTurn && lastTurn.role === newTurn.role && !lastTurn.isFinal) {
                const updatedLastTurn = { ...lastTurn, text: lastTurn.text + newTurn.text };
                return [...prev.slice(0, -1), updatedLastTurn];
            }
            return [...prev, newTurn];
        });
    }, []);

    const finalizeLastTurn = useCallback((role: 'user' | 'ai') => {
        setTranscript(prev => {
            const lastTurn = prev[prev.length - 1];
            if(lastTurn && lastTurn.role === role && !lastTurn.isFinal) {
                return [...prev.slice(0, -1), { ...lastTurn, isFinal: true }];
            }
            return prev;
        });
    }, []);
    
    const handleMessage = useCallback(async (message: LiveServerMessage) => {
         if (message.serverContent?.outputTranscription) {
            const text = message.serverContent.outputTranscription.text;
            if(text) updateTranscript({ role: 'ai', text, isFinal: false });
        } else if (message.serverContent?.inputTranscription) {
            const text = message.serverContent.inputTranscription.text;
             if(text) updateTranscript({ role: 'user', text, isFinal: false });
        }

        if (message.serverContent?.turnComplete) {
            finalizeLastTurn('user');
            finalizeLastTurn('ai');
        }

        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
        if (base64Audio) {
            const outCtx = outputAudioContextRef.current;
            if (!outCtx) return;

            setIsSpeaking(true);
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), outCtx, 24000, 1);
            
            const source = outCtx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(outCtx.destination);

            const sources = audioSourcesRef.current;
            source.onended = () => {
                sources.delete(source);
                if(sources.size === 0) setIsSpeaking(false);
            };
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
            sources.add(source);
        }

        if (message.serverContent?.interrupted) {
            audioSourcesRef.current.forEach(source => source.stop());
            audioSourcesRef.current.clear();
            nextStartTimeRef.current = 0;
            setIsSpeaking(false);
        }

    }, [updateTranscript, finalizeLastTurn]);

    const stopAudio = useCallback(() => {
        audioSourcesRef.current.forEach(source => source.stop());
        audioSourcesRef.current.clear();
        nextStartTimeRef.current = 0;
        setIsSpeaking(false);
        
        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }
        if (mediaStreamSourceRef.current) {
            mediaStreamSourceRef.current.disconnect();
            mediaStreamSourceRef.current = null;
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close();
        }
        if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
            outputAudioContextRef.current.close();
        }
    }, []);

    const handleEndConversation = useCallback(() => {
        if (sessionPromiseRef.current) {
            sessionPromiseRef.current.then(session => session.close());
            sessionPromiseRef.current = null;
        }
        stopAudio();
        onEndConversation();
    }, [onEndConversation, stopAudio]);

    useEffect(() => {
        if (!isSessionActive) return;

        const setupAudio = async () => {
             try {
                setConnectionState('connecting');
                setError(null);
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

                const onOpen = () => {
                    setConnectionState('connected');
                    const inCtx = audioContextRef.current;
                    if (!inCtx) return;
                    
                    mediaStreamSourceRef.current = inCtx.createMediaStreamSource(stream);
                    scriptProcessorRef.current = inCtx.createScriptProcessor(4096, 1, 1);
                    scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                        const l = inputData.length;
                        const int16 = new Int16Array(l);
                        for (let i = 0; i < l; i++) {
                            int16[i] = inputData[i] * 32768;
                        }
                        const pcmBlob: Blob = {
                            data: encode(new Uint8Array(int16.buffer)),
                            mimeType: 'audio/pcm;rate=16000',
                        };
                        sessionPromiseRef.current?.then((session) => {
                            session.sendRealtimeInput({ media: pcmBlob });
                        });
                    };
                    mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
                    scriptProcessorRef.current.connect(inCtx.destination);
                };

                const callbacks = {
                    onMessage: handleMessage,
                    onError: (e: ErrorEvent) => { console.error(e); setError("Aconteceu um erro na conexão."); setConnectionState('error'); },
                    onClose: (e: CloseEvent) => setConnectionState('closed'),
                    onOpen: onOpen,
                };

                sessionPromiseRef.current = startConversationSession(callbacks, targetLanguage, userLevel);
             } catch (err) {
                 console.error("Failed to get microphone permissions or start session:", err);
                 if (err instanceof Error) {
                     setError(err.message);
                 } else {
                     setError("Falha ao obter permissão do microfone.");
                 }
                 setConnectionState('error');
             }
        };
        setupAudio();

        return () => {
            if (sessionPromiseRef.current) {
                sessionPromiseRef.current.then(session => session.close());
                sessionPromiseRef.current = null;
            }
            stopAudio();
        };
    }, [isSessionActive, targetLanguage, userLevel, handleMessage, stopAudio]);
    
    if (!isSessionActive) {
        return (
            <div className="flex flex-col h-full bg-white rounded-lg shadow-xl items-center justify-center p-8 text-center" style={{ minHeight: 'calc(100vh - 150px)'}}>
                <h2 className="text-2xl font-bold mb-4">Pronto para praticar?</h2>
                <p className="text-slate-600 mb-8 max-w-sm">Clique no botão abaixo para iniciar uma conversa por voz com o Professor Dantolingue. Seu microfone será ativado.</p>
                <div className="w-full max-w-xs space-y-4">
                    <button
                        onClick={() => setIsSessionActive(true)}
                        className="w-full py-4 px-6 bg-violet-600 text-white font-bold rounded-xl text-lg hover:bg-violet-700 transition-colors shadow-lg flex items-center justify-center gap-3"
                    >
                        <MicrophoneIcon />
                        Começar a Conversar
                    </button>
                     <button onClick={onEndConversation} className="w-full py-3 px-4 bg-white border-2 border-slate-300 text-slate-700 font-bold rounded-xl text-lg hover:bg-slate-100 hover:border-slate-400 transition-colors">
                        Voltar ao Menu
                    </button>
                </div>
            </div>
        );
    }
    
    let currentStatus: 'connecting' | 'listening' | 'speaking' | 'error' = 'connecting';
    if(connectionState === 'error' || connectionState === 'closed') currentStatus = 'error';
    else if(connectionState === 'connected') {
        currentStatus = isSpeaking ? 'speaking' : 'listening';
    }

    return (
        <div className="flex flex-col h-full bg-white rounded-lg shadow-xl" style={{ minHeight: 'calc(100vh - 150px)'}}>
            <div className="p-4 border-b text-center">
                <h2 className="text-xl font-bold">Conversando com o Professor</h2>
                <p className="text-sm text-slate-500">Pratique sua fala em tempo real</p>
            </div>
            <Transcript turns={transcript} />
            <StatusIndicator status={currentStatus} error={error} />
            <div className="p-4">
                <button
                    onClick={handleEndConversation}
                    className="w-full py-3 bg-red-500 text-white font-bold rounded-xl text-lg hover:bg-red-600 transition-colors shadow-md flex items-center justify-center gap-2"
                >
                    <StopCircleIcon />
                    Terminar Conversa
                </button>
            </div>
        </div>
    );
};

export default Conversation;