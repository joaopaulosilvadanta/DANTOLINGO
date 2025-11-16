import React, { useState, useCallback, useRef } from 'react';
import { analyzeImage } from '../services/geminiService';
import type { TargetLanguage, ImageAnalysisResult } from '../types';

// --- ICONS ---
const CloseIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M5.47 5.47a.75.75 0 0 1 1.06 0L12 10.94l5.47-5.47a.75.75 0 1 1 1.06 1.06L13.06 12l5.47 5.47a.75.75 0 1 1-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 0 1-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" /></svg>;
const PhotoIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25-2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06l4.47-4.47a.75.75 0 0 1 1.06 0l3.97 3.97L15.97 12a.75.75 0 0 1 1.06 0l4.47 4.47v.94a.75.75 0 0 1-.75.75H3.75a.75.75 0 0 1-.75-.75v-.94Z" clipRule="evenodd" /></svg>;


// --- Helper to convert file to base64 ---
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const base64String = (reader.result as string).split(',')[1];
            resolve(base64String);
        };
        reader.onerror = error => reject(error);
    });
};

interface ImageAnalyzerProps {
    targetLanguage: TargetLanguage;
    onClose: () => void;
}

const ImageAnalyzer: React.FC<ImageAnalyzerProps> = ({ targetLanguage, onClose }) => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [analysisResult, setAnalysisResult] = useState<ImageAnalysisResult | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (file: File | null) => {
        if (file && file.type.startsWith('image/')) {
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setError(null);
            setAnalysisResult(null);
        } else {
            setError("Por favor, selecione um arquivo de imagem válido.");
        }
    };

    const handleAnalyze = async () => {
        if (!imageFile) return;
        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);
        try {
            const base64Data = await fileToBase64(imageFile);
            const result = await analyzeImage(base64Data, targetLanguage);
            setAnalysisResult(result);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Ocorreu um erro desconhecido durante a análise.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const resetState = () => {
        setImageFile(null);
        if(previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setIsLoading(false);
        setError(null);
        setAnalysisResult(null);
    }

    const onDragOver = (e: React.DragEvent) => e.preventDefault();
    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        handleFileChange(e.dataTransfer.files[0]);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-slate-50 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                <header className="p-4 border-b flex justify-between items-center flex-shrink-0">
                    <h2 className="text-xl font-bold text-slate-800">Analisador de Imagens</h2>
                    <button onClick={onClose} className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors">
                        <CloseIcon />
                    </button>
                </header>

                <div className="flex-grow p-4 md:p-6 overflow-y-auto">
                    {!previewUrl ? (
                        <div
                            onDragOver={onDragOver}
                            onDrop={onDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full h-64 border-2 border-dashed border-slate-300 rounded-lg flex flex-col justify-center items-center text-center text-slate-500 hover:bg-slate-100 hover:border-violet-400 cursor-pointer transition-colors"
                        >
                            <PhotoIcon className="w-16 h-16 text-slate-400 mb-4" />
                            <p className="font-bold">Arraste uma imagem aqui</p>
                            <p className="text-sm">ou clique para selecionar um arquivo</p>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                                accept="image/*"
                                className="hidden"
                            />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="relative">
                                <img src={previewUrl} alt="Pré-visualização" className="w-full max-h-80 object-contain rounded-lg" />
                                {isLoading && (
                                    <div className="absolute inset-0 bg-white/70 flex flex-col justify-center items-center rounded-lg">
                                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
                                        <p className="mt-4 font-semibold text-slate-600">Analisando...</p>
                                    </div>
                                )}
                            </div>

                            {analysisResult ? (
                                <div className="space-y-3">
                                    <h3 className="font-bold text-lg text-slate-800">Objetos Identificados:</h3>
                                    {analysisResult.identified_objects.length > 0 ? (
                                        analysisResult.identified_objects.map((item, index) => (
                                            <div key={index} className="bg-white p-3 rounded-lg border border-slate-200">
                                                <p className="font-bold text-violet-700 capitalize text-lg">{item.object_name}</p>
                                                <p className="text-slate-600 text-sm">Ex: "{item.example_sentence}"</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-slate-500 text-center p-4 bg-slate-100 rounded-lg">Nenhum objeto foi identificado claramente. Tente outra imagem.</p>
                                    )}
                                </div>
                            ) : !isLoading && (
                                <button
                                    onClick={handleAnalyze}
                                    className="w-full py-3 bg-violet-600 text-white font-bold rounded-lg text-lg hover:bg-violet-700 transition-colors shadow-md"
                                >
                                    Analisar Imagem
                                </button>
                            )}
                            <button onClick={resetState} className="w-full text-sm text-slate-500 hover:underline mt-2">
                                Enviar outra imagem
                            </button>
                        </div>
                    )}
                     {error && (
                        <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
                            <p>{error}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImageAnalyzer;