import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { AiResponse, ContentItem, MultipleChoiceData, FillInTheBlankData, TranslationData, ListeningData, MatchPairsData, MatchPair, SpeakingPromptData, TextExplanationData, PronunciationTip, ImagePromptData, DialogueTurnData, GroundingMetadata, FreeWritingData, WritingFeedback } from '../types';
import { FeedbackBanner } from './Chrome';
import { getTextToSpeech, generateImage, analyzeUserText } from '../services/geminiService';

// --- ICONS ---
const SpeakerWaveIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.348 2.595.341 1.24 1.518 1.905 2.66 1.905H6.44l4.5 4.5c.944.945 2.56.276 2.56-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 0 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06Z" /><path d="M15.932 7.757a.75.75 0 0 1 1.061 0 6 6 0 0 1 0 8.486.75.75 0 0 1-1.06-1.061 4.5 4.5 0 0 0 0-6.364.75.75 0 0 1 0-1.06Z" /></svg>;
const MicrophoneIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path d="M8.25 4.5a3.75 3.75 0 1 1 7.5 0v8.25a3.75 3.75 0 1 1-7.5 0V4.5Z" /><path d="M6 10.5a.75.75 0 0 1 .75.75v1.5a5.25 5.25 0 1 0 10.5 0v-1.5a.75.75 0 0 1 1.5 0v1.5a6.75 6.75 0 1 1-13.5 0v-1.5A.75.75 0 0 1 6 10.5Z" /></svg>;
const PhotoIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25-2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06l4.47-4.47a.75.75 0 0 1 1.06 0l3.97 3.97L15.97 12a.75.75 0 0 1 1.06 0l4.47 4.47v.94a.75.75 0 0 1-.75.75H3.75a.75.75 0 0 1-.75-.75v-.94Z" clipRule="evenodd" /></svg>;
const PencilIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path d="M21.731 2.269a2.625 2.625 0 0 0-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 0 0 0-3.712ZM19.513 8.199l-3.712-3.712-8.4 8.4a5.25 5.25 0 0 0-1.32 2.214l-.8 2.685a.75.75 0 0 0 .933.933l2.685-.8a5.25 5.25 0 0 0 2.214-1.32l8.4-8.4Z" /><path d="M5.25 5.25a3 3 0 0 0-3 3v10.5a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3V13.5a.75.75 0 0 0-1.5 0v5.25a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5V8.25a1.5 1.5 0 0 1 1.5-1.5h5.25a.75.75 0 0 0 0-1.5H5.25Z" /></svg>;
const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M12 2.25a.75.75 0 0 1 .75.75v11.69l3.22-3.22a.75.75 0 1 1 1.06 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0l-4.5-4.5a.75.75 0 1 1 1.06-1.06l3.22 3.22V3a.75.75 0 0 1 .75-.75Zm-9 13.5a.75.75 0 0 1 .75.75v2.25a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V16.5a.75.75 0 0 1 1.5 0v2.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V16.5a.75.75 0 0 1 .75-.75Z" clipRule="evenodd" /></svg>;


// --- HELPERS ---
const getOptionText = (option: any): string => {
    if (typeof option === 'string') {
        return option;
    }
    if (option && typeof option === 'object' && typeof option.text === 'string') {
        return option.text;
    }
    return '';
};

// --- AUDIO HOOK ---
const useAudioPlayer = () => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const playAudio = useCallback(async (text: string) => {
        setIsLoading(true);
        setError(null);
        try {
            const base64Audio = await getTextToSpeech(text);
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            
            const binaryString = atob(base64Audio);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }

            const dataInt16 = new Int16Array(bytes.buffer);
            const frameCount = dataInt16.length;
            const buffer = audioContext.createBuffer(1, frameCount, 24000);
            const channelData = buffer.getChannelData(0);
            for (let i = 0; i < frameCount; i++) {
                channelData[i] = dataInt16[i] / 32768.0;
            }
            
            const source = audioContext.createBufferSource();
            source.buffer = buffer;
            source.connect(audioContext.destination);
            
            source.onended = () => { setIsPlaying(false); audioContext.close(); };
            source.start();
            setIsPlaying(true);
        } catch (err) {
            console.error(err);
            setError("Não foi possível tocar o áudio.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { playAudio, isPlaying, isLoading, error };
};

// --- READ ALOUD BUTTON ---
const ReadAloudButton: React.FC<{ textToRead: string; className?: string }> = ({ textToRead, className }) => {
    const { playAudio, isPlaying, isLoading } = useAudioPlayer();
    
    // Simple HTML stripper for TTS
    const cleanText = textToRead.replace(/<[^>]*>?/gm, '');

    return (
        <button
            onClick={() => playAudio(cleanText)}
            disabled={isPlaying || isLoading}
            className={`p-2 text-violet-500 rounded-full hover:bg-violet-100 disabled:text-slate-400 disabled:bg-transparent transition-colors flex-shrink-0 ${className}`}
            aria-label={`Ouvir texto`}
        >
            {isLoading ? (
                 <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-violet-500"></div>
            ) : (
                <SpeakerWaveIcon className="w-6 h-6" />
            )}
        </button>
    );
};


// --- PRONUNCIATION TIPS ---

const PronunciationTipItem: React.FC<{ tip: PronunciationTip }> = ({ tip }) => {
    return (
        <div className="flex items-center justify-between p-3 bg-slate-100 rounded-lg">
            <div>
                <span className="font-bold text-slate-700">{tip.word}</span>
                <span className="text-sm text-slate-500 ml-2">({tip.phonetic_guide})</span>
            </div>
            <ReadAloudButton textToRead={tip.word} />
        </div>
    );
};

const PronunciationTips: React.FC<{ tips: PronunciationTip[] }> = ({ tips }) => (
    <div className="mt-8 pt-6 border-t-2 border-slate-200">
        <h3 className="text-lg font-bold text-slate-700 mb-3">Dicas de Pronúncia</h3>
        <div className="space-y-2">
            {tips.map((tip, index) => (
                <PronunciationTipItem key={index} tip={tip} />
            ))}
        </div>
    </div>
);

// --- GROUNDING SOURCES ---
const GroundingSources: React.FC<{ metadata: GroundingMetadata }> = ({ metadata }) => {
    if (!metadata?.groundingChunks || metadata.groundingChunks.length === 0) {
        return null;
    }

    const sources = metadata.groundingChunks.map(chunk => {
        if (chunk.web && chunk.web.uri) {
            return { type: 'web', uri: chunk.web.uri, title: chunk.web.title || chunk.web.uri };
        }
        if (chunk.maps && chunk.maps.uri) {
            return { type: 'maps', uri: chunk.maps.uri, title: chunk.maps.title || 'Ver no mapa' };
        }
        return null;
    }).filter((source): source is { type: 'web' | 'maps', uri: string, title: string } => source !== null);

    if (sources.length === 0) {
        return null;
    }

    return (
        <div className="mt-8 pt-6 border-t-2 border-slate-200">
            <h3 className="text-lg font-bold text-slate-700 mb-3">Fontes e Locais Relevantes</h3>
            <ul className="space-y-2 list-disc list-inside">
                {sources.map((source, index) => (
                    <li key={index}>
                        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-violet-600 hover:underline">
                            {source.type === 'maps' && '📍 '}
                            {source.title}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};


// --- ACTIVITY RENDERERS ---

const TextExplanation: React.FC<{ data: TextExplanationData }> = ({ data }) => (
    <div className="bg-white p-6 rounded-lg shadow-md prose relative">
         <div className="absolute top-2 right-2">
             <ReadAloudButton textToRead={data.text} />
        </div>
        <div dangerouslySetInnerHTML={{ __html: data.text.replace(/\n/g, '<br/>') }}></div>
    </div>
);

const DialogueTurn: React.FC<{ data: DialogueTurnData }> = ({ data }) => (
    <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-violet-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0" aria-hidden="true">AI</div>
        <div className="bg-white p-4 rounded-lg rounded-tl-none shadow-md flex-grow flex items-center justify-between">
            <p className="text-lg">{data.text}</p>
            <ReadAloudButton textToRead={data.text} />
        </div>
    </div>
);

const MultipleChoice: React.FC<{ data: MultipleChoiceData; userAnswer: number | null; setUserAnswer: (answer: number) => void; }> = ({ data, userAnswer, setUserAnswer }) => (
    <div>
        <div className="flex items-center gap-2 mb-4">
            <p className="text-xl flex-grow">{data.question}</p>
             <ReadAloudButton textToRead={data.question} />
        </div>
        <div className="space-y-3">
            {data.options.filter(Boolean).map((option, index) => (
                <button
                    key={index}
                    onClick={() => setUserAnswer(index)}
                    className={`w-full text-left p-4 border-2 rounded-lg text-lg transition-all duration-200 ${userAnswer === index ? 'bg-violet-200 border-violet-500' : 'bg-white border-slate-200 hover:border-violet-300'}`}
                >
                    {getOptionText(option)}
                </button>
            ))}
        </div>
    </div>
);

const FillInTheBlank: React.FC<{ data: FillInTheBlankData; userAnswer: string; setUserAnswer: (answer: string) => void; }> = ({ data, userAnswer, setUserAnswer }) => {
    const parts = data.sentence_with_blank.split('___');
    const sentenceForTts = data.sentence_with_blank.replace('___', '...');

    return (
        <div className="p-8 bg-white rounded-lg shadow-md">
            <div className="flex items-center justify-center gap-4">
                <div className="text-2xl text-center">
                    <span>{parts[0]}</span>
                    <input
                        type="text"
                        value={userAnswer || ''}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        placeholder="digite"
                        className="inline-block w-32 mx-2 p-1 border-b-2 border-slate-300 focus:border-violet-500 outline-none text-center bg-transparent"
                        autoCapitalize="none"
                    />
                    <span>{parts[1]}</span>
                </div>
                <ReadAloudButton textToRead={sentenceForTts} />
            </div>
            {data.hint && <p className="text-sm mt-4 text-slate-500 text-center">Dica: {data.hint}</p>}
        </div>
    );
};

const Translation: React.FC<{ data: TranslationData; userAnswer: string; setUserAnswer: (answer: string) => void; }> = ({ data, userAnswer, setUserAnswer }) => (
    <div>
        <div className="bg-white p-6 rounded-lg shadow-md mb-4">
            <p className="text-slate-500 text-sm">Traduza esta frase:</p>
            <div className="flex items-center justify-between mt-2">
                <p className="text-xl font-bold">{data.text}</p>
                <ReadAloudButton textToRead={data.text} />
            </div>
        </div>
        <textarea
            value={userAnswer || ''}
            onChange={(e) => setUserAnswer(e.target.value)}
            rows={3}
            className="w-full p-4 border-2 rounded-lg text-lg border-slate-200 focus:border-violet-500 focus:ring-violet-500"
            placeholder="Sua tradução..."
        />
        {data.tip && <p className="text-sm mt-2 text-slate-500">Dica: {data.tip}</p>}
    </div>
);

const Listening: React.FC<{ data: ListeningData; userAnswer: number | null; setUserAnswer: (answer: number) => void; }> = ({ data, userAnswer, setUserAnswer }) => {
    const { playAudio, isPlaying, isLoading } = useAudioPlayer();
    return (
        <div>
            <div className="flex justify-center mb-6">
                <button
                    onClick={() => playAudio(data.text_to_read_aloud)}
                    disabled={isPlaying || isLoading}
                    className="p-6 bg-violet-500 text-white rounded-full shadow-lg hover:bg-violet-600 disabled:bg-slate-400 transition-transform transform hover:scale-105"
                >
                    <SpeakerWaveIcon className="w-12 h-12" />
                </button>
            </div>
            <p className="text-xl mb-4">{data.question}</p>
            <div className="space-y-3">
                {data.options.filter(Boolean).map((option, index) => (
                    <button
                        key={index}
                        onClick={() => setUserAnswer(index)}
                        className={`w-full text-left p-4 border-2 rounded-lg text-lg transition-all duration-200 ${userAnswer === index ? 'bg-violet-200 border-violet-500' : 'bg-white border-slate-200 hover:border-violet-300'}`}
                    >
                        {getOptionText(option)}
                    </button>
                ))}
            </div>
        </div>
    );
};

const Speaking: React.FC<{ data: SpeakingPromptData; userAnswer: string; setUserAnswer: (answer: string) => void; }> = ({ data, userAnswer, setUserAnswer }) => (
     <div>
        <div className="bg-white p-6 rounded-lg shadow-md mb-4 text-center">
            <MicrophoneIcon className="w-12 h-12 mx-auto text-violet-500 mb-4" />
            <p className="text-slate-500 text-sm">Fale esta frase (ou digite sua resposta):</p>
            <p className="text-xl font-bold">{data.prompt_text}</p>
        </div>
        <textarea
            value={userAnswer || ''}
            onChange={(e) => setUserAnswer(e.target.value)}
            rows={3}
            className="w-full p-4 border-2 rounded-lg text-lg border-slate-200 focus:border-violet-500 focus:ring-violet-500"
            placeholder="Sua resposta..."
        />
        <p className="text-xs text-center mt-2 text-slate-500">Nota: A entrada de voz real seria implementada aqui.</p>
    </div>
);

const MatchPairs: React.FC<{ data: MatchPairsData; userAnswer: { completed: boolean } | null; setUserAnswer: (answer: any) => void; }> = ({ data, userAnswer, setUserAnswer }) => {
    const [left, setLeft] = useState<MatchPair[]>(() => [...data.pairs].sort(() => Math.random() - 0.5));
    const [right, setRight] = useState<MatchPair[]>(() => [...data.pairs].sort(() => Math.random() - 0.5));
    const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
    const [matchedPairs, setMatchedPairs] = useState<string[]>([]);

    const handleSelect = (side: 'left' | 'right', item: MatchPair) => {
        if (side === 'left') {
            setSelectedLeft(item.id);
        } else if (selectedLeft) {
            const leftItem = left.find(p => p.id === selectedLeft);
            if (leftItem && leftItem.left === item.left) { // Correct match
                setMatchedPairs(prev => [...prev, item.id]);
                setSelectedLeft(null);
                const currentMatches = [...matchedPairs, item.id];
                if (currentMatches.length === data.pairs.length) {
                    setUserAnswer({ completed: true }); // Signal completion
                }
            } else {
                setSelectedLeft(null); // Incorrect match, reset
            }
        }
    };
    
    const isMatched = (id: string) => matchedPairs.includes(id);

    return (
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
                {left.map(item => (
                    <button key={item.id} onClick={() => handleSelect('left', item)} disabled={isMatched(item.id)}
                        className={`w-full p-4 border-2 rounded-lg text-lg transition-all duration-200 
                        ${selectedLeft === item.id ? 'bg-violet-200 border-violet-500' : 'bg-white border-slate-200'} 
                        ${isMatched(item.id) ? 'opacity-50 bg-slate-100' : 'hover:border-violet-300'}`}>
                        {item.left}
                    </button>
                ))}
            </div>
            <div className="space-y-3">
                {right.map(item => (
                    <button key={item.id} onClick={() => handleSelect('right', item)} disabled={isMatched(item.id)}
                        className={`w-full p-4 border-2 rounded-lg text-lg transition-all duration-200 bg-white border-slate-200 
                        ${isMatched(item.id) ? 'opacity-50 bg-slate-100' : 'hover:border-violet-300'}`}>
                        {item.right}
                    </button>
                ))}
            </div>
        </div>
    );
};

const ImagePrompt: React.FC<{ data: ImagePromptData }> = ({ data }) => {
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerateImage = async () => {
        setIsGenerating(true);
        setError(null);
        try {
            const base64Image = await generateImage(data.prompt);
            setImageSrc(`data:image/jpeg;base64,${base64Image}`);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Ocorreu um erro desconhecido ao gerar a imagem.");
            }
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handleDownloadImage = () => {
        if (!imageSrc) return;
        const link = document.createElement('a');
        link.href = imageSrc;
        const safeFilename = data.vocabulary_word.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        link.download = `linguamaster_${safeFilename}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };


    return (
        <div className="p-4 bg-white rounded-lg shadow-md text-center">
            <div className="flex items-center justify-center gap-3 text-slate-700 mb-3">
                <PhotoIcon className="w-8 h-8 text-violet-500" />
                <h4 className="font-bold text-xl">Ilustração para "{data.vocabulary_word}"</h4>
                 <ReadAloudButton textToRead={data.vocabulary_word} />
            </div>

            {isGenerating && (
                 <div className="w-full aspect-square bg-slate-200 rounded-lg animate-pulse flex flex-col justify-center items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500 mb-4"></div>
                    <p className="text-slate-600 font-semibold">Gerando imagem...</p>
                 </div>
            )}
            
            {error && (
                <div className="w-full aspect-square bg-red-100 rounded-lg flex flex-col justify-center items-center p-4">
                    <p className="text-red-600 font-bold">Falha ao gerar</p>
                    <p className="text-red-500 text-sm mb-4">{error}</p>
                    <button onClick={handleGenerateImage} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
                        Tentar Novamente
                    </button>
                </div>
            )}

            {imageSrc && !isGenerating && (
                <div className="space-y-4">
                    <img src={imageSrc} alt={`Generated image for ${data.vocabulary_word}`} className="w-full aspect-square object-cover rounded-lg shadow-inner" />
                    <button 
                        onClick={handleDownloadImage}
                        className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-green-600 text-white font-bold rounded-lg text-md hover:bg-green-700 transition-colors shadow"
                    >
                        <DownloadIcon className="w-5 h-5"/> Baixar Imagem
                    </button>
                </div>
            )}

            {!imageSrc && !isGenerating && !error && (
                <div className="w-full aspect-square bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg flex flex-col justify-center items-center p-4">
                     <p className="text-md text-slate-600 italic mb-4">"{data.prompt}"</p>
                    <button
                        onClick={handleGenerateImage}
                        className="py-3 px-6 bg-violet-500 text-white font-bold rounded-lg hover:bg-violet-600 transition-colors shadow-md"
                    >
                        Gerar Imagem
                    </button>
                </div>
            )}
        </div>
    );
};


const FreeWriting: React.FC<{ data: FreeWritingData; userAnswer: string; setUserAnswer: (answer: string) => void; }> = ({ data, userAnswer, setUserAnswer }) => (
    <div>
        <div className="bg-white p-6 rounded-lg shadow-md mb-4">
             <div className="flex justify-between items-start">
                <div>
                    <p className="text-slate-500 text-sm flex items-center gap-2 mb-2"><PencilIcon className="w-5 h-5" /> Escreva livremente:</p>
                    <p className="text-xl font-bold">{data.prompt}</p>
                </div>
                <ReadAloudButton textToRead={data.prompt} />
            </div>
        </div>
        <textarea
            value={userAnswer || ''}
            onChange={(e) => setUserAnswer(e.target.value)}
            rows={5}
            className="w-full p-4 border-2 rounded-lg text-lg border-slate-200 focus:border-violet-500 focus:ring-violet-500"
            placeholder={`Escreva pelo menos ${data.min_sentences} frases...`}
        />
    </div>
);

const WritingFeedbackDisplay: React.FC<{ feedback: WritingFeedback }> = ({ feedback }) => {
    const tagColors: { [key: string]: string } = {
        Grammar: "bg-blue-100 text-blue-800",
        Vocabulary: "bg-green-100 text-green-800",
        Spelling: "bg-orange-100 text-orange-800",
        Style: "bg-purple-100 text-purple-800",
        Punctuation: "bg-pink-100 text-pink-800",
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-bold text-slate-700 mb-2">Texto Corrigido:</h3>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <p className="text-slate-800 whitespace-pre-wrap">{feedback.corrected_text}</p>
                </div>
            </div>
            {feedback.feedback_points.length > 0 && (
                <div>
                    <h3 className="text-lg font-bold text-slate-700 mb-3">Pontos de Feedback:</h3>
                    <div className="space-y-4">
                        {feedback.feedback_points.map((point, index) => (
                            <div key={index} className="bg-white p-4 rounded-lg shadow-md border-l-4 border-violet-400">
                                <div className="flex justify-between items-start mb-2">
                                    <p className="text-slate-500 italic">"{point.original_phrase}"</p>
                                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${tagColors[point.type] || 'bg-gray-100 text-gray-800'}`}>{point.type}</span>
                                </div>
                                <p className="mb-2"><span className="font-bold text-green-600">Correção:</span> {point.correction}</p>
                                <p className="text-sm"><span className="font-bold text-slate-600">Explicação:</span> {point.explanation}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};


// --- MAIN LESSON COMPONENT ---
interface LessonProps {
  screenData: AiResponse;
  onContinue: (result: 'correct' | 'incorrect' | 'partial' | null, answer?: string | null) => void;
}

const Lesson: React.FC<LessonProps> = ({ screenData, onContinue }) => {
    const [userAnswer, setUserAnswer] = useState<any>(null);
    const [activityIndex, setActivityIndex] = useState(0);
    const [feedback, setFeedback] = useState<{isCorrect: boolean; explanation: string} | null>(null);
    const [writingFeedback, setWritingFeedback] = useState<WritingFeedback | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    
    useEffect(() => {
        // Reset state when a new lesson/screen is loaded
        setUserAnswer(null);
        setFeedback(null);
        setActivityIndex(0);
        setWritingFeedback(null);
        setIsAnalyzing(false);
        
        // Safeguard: If the new lesson has no content, automatically continue.
        if (!screenData || !screenData.content || screenData.content.length === 0) {
            console.warn("Lesson received empty or invalid content. Continuing automatically.");
            onContinue('correct', null);
        }
    }, [screenData, onContinue]);
    
    // Make sure we don't try to render content that doesn't exist
    if (!screenData || !screenData.content || screenData.content.length === 0 || activityIndex >= screenData.content.length) {
        return <div className="p-8 text-center text-slate-600">Finalizando lição...</div>;
    }

    const currentContent = screenData.content[activityIndex];
    
    const handleCheck = async () => {
        if (currentContent.type === 'free_writing') {
            setIsAnalyzing(true);
            try {
                const analysisResult = await analyzeUserText(userAnswer, screenData.target_language);
                setWritingFeedback(analysisResult);
                setFeedback({ isCorrect: true, explanation: "Sua análise está pronta! Veja o feedback abaixo." });
            } catch (err) {
                 if (err instanceof Error) {
                    // This will be displayed in the main feedback banner
                    setFeedback({ isCorrect: false, explanation: err.message });
                 }
            } finally {
                setIsAnalyzing(false);
            }
            return;
        }

        let isCorrect = false;
        let explanation = "Tente novamente.";
        
        switch (currentContent.type) {
            case 'multiple_choice':
                const mcData = currentContent.data as MultipleChoiceData;
                isCorrect = userAnswer === mcData.correct_option_index;
                explanation = mcData.explanation_after_answer;
                break;
            case 'fill_in_the_blank':
                const fitbData = currentContent.data as FillInTheBlankData;
                isCorrect = fitbData.correct_answers.map(a => a.toLowerCase().trim()).includes((userAnswer as string)?.toLowerCase().trim());
                explanation = fitbData.explanation_after_answer;
                break;
            case 'translation':
                 const tData = currentContent.data as TranslationData;
                 const acceptable = [tData.expected_answer, ...tData.acceptable_variations].map(a => a.toLowerCase().trim());
                 isCorrect = acceptable.includes((userAnswer as string)?.toLowerCase().trim());
                 explanation = `A resposta correta é: "${tData.expected_answer}"`;
                 break;
            case 'listening':
                const lData = currentContent.data as ListeningData;
                isCorrect = userAnswer === lData.correct_option_index;
                const correctOptionText = getOptionText(lData.options[lData.correct_option_index]);
                explanation = `A resposta correta era: "${correctOptionText}"`;
                break;
            case 'speaking_prompt':
                const spData = currentContent.data as SpeakingPromptData;
                const answer = (userAnswer as string)?.toLowerCase() || '';
                isCorrect = spData.expected_keywords.some(kw => answer.includes(kw.toLowerCase()));
                explanation = isCorrect ? "Boa resposta!" : `Tente usar palavras como: ${spData.expected_keywords.join(', ')}.`;
                break;
            case 'match_pairs':
                 isCorrect = true;
                 explanation = "Ótimo trabalho combinando os pares!";
                 break;
            default:
                isCorrect = true; 
                explanation = screenData.gamification.motivational_message;
        }
        
        setFeedback({ isCorrect, explanation });
    };

    const handleNext = () => {
        const result = feedback?.isCorrect ? 'correct' : 'incorrect';
        let answerForAI: string | null = null;
        // Only pass string-based answers to the AI to avoid confusion
        if (typeof userAnswer === 'string') {
            answerForAI = userAnswer;
        }

        if (activityIndex < screenData.content.length - 1) {
            setActivityIndex(activityIndex + 1);
            setFeedback(null);
            setUserAnswer(null);
            setWritingFeedback(null);
        } else {
            onContinue(result, answerForAI);
        }
    };
    
    const renderActivity = () => {
        if (currentContent.type === 'free_writing' && writingFeedback) {
            return <WritingFeedbackDisplay feedback={writingFeedback} />;
        }
        if (isAnalyzing) {
            return (
                <div className="flex flex-col justify-center items-center h-full p-16">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-violet-500"></div>
                    <p className="mt-4 text-slate-600 font-semibold text-lg">Analisando seu texto...</p>
                </div>
            )
        }
        
        switch (currentContent.type) {
            case 'text_explanation': return <TextExplanation data={currentContent.data as TextExplanationData} />;
            case 'multiple_choice': return <MultipleChoice data={currentContent.data as MultipleChoiceData} userAnswer={userAnswer} setUserAnswer={setUserAnswer} />;
            case 'fill_in_the_blank': return <FillInTheBlank data={currentContent.data as FillInTheBlankData} userAnswer={userAnswer} setUserAnswer={setUserAnswer} />;
            case 'translation': return <Translation data={currentContent.data as TranslationData} userAnswer={userAnswer} setUserAnswer={setUserAnswer} />;
            case 'listening': return <Listening data={currentContent.data as ListeningData} userAnswer={userAnswer} setUserAnswer={setUserAnswer} />;
            case 'speaking_prompt': return <Speaking data={currentContent.data as SpeakingPromptData} userAnswer={userAnswer} setUserAnswer={setUserAnswer} />;
            case 'dialogue_turn': return <DialogueTurn data={currentContent.data as DialogueTurnData} />;
            case 'match_pairs': return <MatchPairs data={currentContent.data as MatchPairsData} userAnswer={userAnswer} setUserAnswer={setUserAnswer} />;
            case 'image_prompt': return <ImagePrompt data={currentContent.data as ImagePromptData} />;
            case 'free_writing': return <FreeWriting data={currentContent.data as FreeWritingData} userAnswer={userAnswer} setUserAnswer={setUserAnswer} />;
            default: return <p>Atividade "{currentContent.type}" não implementada.</p>;
        }
    };

    const canCheck = useMemo(() => {
        if (isAnalyzing) return false;
        if (userAnswer === null || userAnswer === undefined) return false;
        if (typeof userAnswer === 'string' && userAnswer.trim() === '') return false;
        if (currentContent.type === 'match_pairs' && !userAnswer?.completed) return false;
        return true;
    }, [userAnswer, currentContent.type, isAnalyzing]);
    
    const isSimpleContent = ['text_explanation', 'dialogue_turn', 'mini_story', 'image_prompt'].includes(currentContent.type);
    
    const getButtonText = () => {
        if (isSimpleContent) return 'CONTINUAR';
        if (currentContent.type === 'free_writing') return 'ANALISAR TEXTO';
        return 'VERIFICAR';
    };


    return (
        <div className="flex flex-col justify-between h-full pt-2 pb-24" style={{ minHeight: 'calc(100vh - 150px)'}}>
            <div className="flex-grow">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 mb-2">{screenData.title}</h1>
                <p className="text-slate-600 mb-6">{currentContent.instruction}</p>
                <div>
                    {renderActivity()}
                    
                    {currentContent.pronunciation_tips && currentContent.pronunciation_tips.length > 0 && (
                        <PronunciationTips tips={currentContent.pronunciation_tips} />
                    )}

                    {activityIndex === screenData.content.length - 1 && screenData.groundingMetadata && (
                        <GroundingSources metadata={screenData.groundingMetadata} />
                    )}
                </div>
            </div>
            
            {!feedback && (
                <div className="fixed bottom-0 left-0 right-0 bg-white p-4 border-t-2">
                    <div className="max-w-2xl mx-auto">
                        <button 
                            onClick={isSimpleContent ? () => onContinue('correct', null) : handleCheck}
                            className="w-full py-3 bg-violet-500 text-white font-bold rounded-xl text-lg hover:bg-violet-600 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shadow-md"
                            disabled={!isSimpleContent && !canCheck}
                        >
                            {getButtonText()}
                        </button>
                    </div>
                </div>
            )}
            
            {feedback && (
                <FeedbackBanner 
                    isCorrect={feedback.isCorrect}
                    explanation={feedback.explanation}
                    onContinue={handleNext}
                />
            )}
        </div>
    );
};

export default Lesson;