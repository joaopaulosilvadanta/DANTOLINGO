import React, { useState, useRef, useEffect } from 'react';
import { transcribeAudio } from '../services/geminiService';
import type { TargetLanguage } from '../types';

// --- ICONS ---
const CloseIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M5.47 5.47a.75.75 0 0 1 1.06 0L12 10.94l5.47-5.47a.75.75 0 1 1 1.06 1.06L13.06 12l5.47 5.47a.75.75 0 1 1-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 0 1-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" /></svg>;
const MicrophoneIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path d="M8.25 4.5a3.75 3.75 0 1 1 7.5 0v8.25a3.75 3.75 0 1 1-7.5 0V4.5Z" /><path d="M6 10.5a.75.75 0 0 1 .75.75v1.5a5.25 5.25 0 1 0 10.5 0v-1.5a.75.75 0 0 1 1.5 0v1.5a6.75 6.75 0 1 1-13.5 0v-1.5A.75.75 0 0 1 6 10.5Z" /></svg>;
const StopIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><rect width="10" height="10" x="7" y="7" rx="1.5" /></svg>;


// --- Helper to convert Blob to base64 ---
const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onload = () => {
            const base64String = (reader.result as string).split(',')[1];
            resolve(base64String);
        };
        reader.onerror = error => reject(error);
    });
};

interface AudioTranscriberProps {
    targetLanguage: TargetLanguage;
    onClose: () => void;
}

const AudioTranscriber: React.FC<AudioTranscriberProps> = ({ targetLanguage, onClose }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [transcription, setTranscription] = useState<string | null>(null);
    const [recordingTime, setRecordingTime] = useState(0);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerIntervalRef = useRef<number | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);

    const cleanup = () => {
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }
    };
    
    useEffect(() => {
       return () => cleanup();
    },[]);

    const handleStartRecording = async () => {
        setError(null);
        setTranscription(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;
            mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            audioChunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };

            mediaRecorderRef.current.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                setIsLoading(true);
                try {
                    const base64Data = await blobToBase64(audioBlob);
                    const result = await transcribeAudio(base64Data, 'audio/webm', targetLanguage);
                    setTranscription(result);
                } catch (err) {
                    if (err instanceof Error) setError(err.message);
                    else setError("Erro desconhecido ao transcrever.");
                } finally {
                    setIsLoading(false);
                }
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            setRecordingTime(0);
            timerIntervalRef.current = window.setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (err) {
            console.error("Failed to start recording:", err);
            setError("Não foi possível acessar o microfone. Verifique as permissões.");
        }
    };

    const handleStopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            cleanup();
            setIsRecording(false);
        }
    };
    
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-slate-50 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                <header className="p-4 border-b flex justify-between items-center flex-shrink-0">
                    <h2 className="text-xl font-bold text-slate-800">Transcritor de Áudio</h2>
                    <button onClick={onClose} className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors">
                        <CloseIcon />
                    </button>
                </header>

                <div className="flex-grow p-4 md:p-6 overflow-y-auto flex flex-col items-center justify-center text-center">
                    
                    <div className="mb-6">
                    {isRecording ? (
                        <button 
                            onClick={handleStopRecording} 
                            className="w-24 h-24 bg-red-500 text-white rounded-full flex flex-col items-center justify-center shadow-lg hover:bg-red-600 transition-colors"
                        >
                            <StopIcon className="w-8 h-8"/>
                            <span className="text-sm font-bold">Parar</span>
                        </button>
                    ) : (
                        <button 
                            onClick={handleStartRecording} 
                            disabled={isLoading}
                            className="w-24 h-24 bg-violet-600 text-white rounded-full flex flex-col items-center justify-center shadow-lg hover:bg-violet-700 transition-colors disabled:bg-slate-400"
                        >
                            <MicrophoneIcon className="w-8 h-8"/>
                            <span className="text-sm font-bold">Gravar</span>
                        </button>
                    )}
                    </div>
                    
                    <div className="h-20">
                    {isRecording && (
                        <div className="flex items-center space-x-2 text-red-500 font-mono">
                            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                            <span>{formatTime(recordingTime)}</span>
                        </div>
                    )}
                    
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-500 mb-2"></div>
                            <p className="font-semibold text-slate-600">Transcrevendo...</p>
                        </div>
                    )}

                    {transcription && !isLoading && (
                        <div className="w-full text-left bg-white p-4 rounded-lg border">
                           <h3 className="font-bold mb-2 text-slate-700">Transcrição:</h3>
                           <p className="text-slate-800">{transcription}</p>
                        </div>
                    )}

                     {error && (
                        <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-center w-full">
                            <p>{error}</p>
                        </div>
                    )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AudioTranscriber;