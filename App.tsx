import React, { useState, useCallback } from 'react';
import type { AiRequest, AiResponse, TargetLanguage, UserLevel } from './types';
import { getAiResponse } from './services/geminiService';
import { LanguageSelector, LoadingSpinner, Header, HeadsetIcon, BookOpenIcon, SparklesIcon, GlobeAltIcon, MapPinIcon, ChatBubbleIcon, DocumentScannerIcon, SpeechToTextIcon, ReviewIcon } from './components/Chrome';
import { LANGUAGES } from './constants';
import Lesson from './components/Lesson';
import Conversation from './components/Conversation';
import Chatbot from './components/Chatbot';
import ImageAnalyzer from './components/ImageAnalyzer';
import AudioTranscriber from './components/AudioTranscriber';


export default function App() {
  const [targetLanguage, setTargetLanguage] = useState<TargetLanguage | null>(null);
  const [userLevel] = useState<UserLevel>('beginner');
  const [xpTotal, setXpTotal] = useState<number>(0);
  const [streakDays, setStreakDays] = useState<number>(1);
  const [weakTopics, setWeakTopics] = useState<string[]>([]);
  
  const [currentScreen, setCurrentScreen] = useState<AiResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'lesson' | 'conversation'>('lesson');
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isImageAnalyzerOpen, setIsImageAnalyzerOpen] = useState<boolean>(false);
  const [isTranscriberOpen, setIsTranscriberOpen] = useState<boolean>(false);


  const fetchNextScreen = useCallback(async (request: AiRequest) => {
    setIsLoading(true);
    setError(null);
    setCurrentScreen(null); // Clear previous screen
    try {
      const response = await getAiResponse(request);
      setCurrentScreen(response);
      setXpTotal(prevXp => prevXp + (response.xp_reward || 0));

      if (response.weak_topics_identified && response.weak_topics_identified.length > 0) {
        setWeakTopics(prev => [...new Set([...prev, ...response.weak_topics_identified!])]);
      }

    } catch (err) {
       if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido. Tente novamente.');
      }
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleLanguageSelect = (language: TargetLanguage) => {
    setTargetLanguage(language);
    setCurrentScreen(null);
    setError(null);
    setMode('lesson');
  };

  const handleReturnToCourseHome = () => {
    setCurrentScreen(null);
    setError(null);
    setMode('lesson');
  };

  const handleGoBackToLanguageSelect = () => {
    setTargetLanguage(null);
    setCurrentScreen(null);
    setError(null);
    setWeakTopics([]);
  };


  const startCourse = (focus: 'mixed' | 'alphabet' | 'cultural_dive' | 'virtual_trip' | 'review') => {
    if (!targetLanguage) return;
    const request: AiRequest = {
      command: 'start_course',
      native_language: 'pt-BR',
      target_language: targetLanguage,
      user_level: userLevel,
      focus_skill: focus,
      streak_days: streakDays,
      xp_total: xpTotal,
    };
    if (focus === 'review') {
        request.command = 'review';
        request.weak_topics = weakTopics;
    }
    fetchNextScreen(request);
  };

  const handleContinueLesson = (last_activity_result: 'correct' | 'incorrect' | 'partial' | null, last_user_answer?: string | null) => {
    if (!targetLanguage) return;
    if(last_activity_result === 'correct') {
      setStreakDays(prev => prev + 1);
    }
    fetchNextScreen({
      command: 'next',
      native_language: 'pt-BR',
      target_language: targetLanguage,
      user_level: userLevel,
      focus_skill: 'mixed', // Continuing always goes to mixed content for now
      streak_days: streakDays,
      xp_total: xpTotal,
      last_activity_result: last_activity_result,
      last_user_answer: last_user_answer,
    });
  };
  
  const renderContent = () => {
    if (isLoading && !currentScreen) {
      return <LoadingSpinner />;
    }
    if (error) {
      return (
        <div className="text-center p-8 flex flex-col items-center justify-center h-full" style={{ minHeight: 'calc(100vh - 150px)'}}>
            <div className="w-16 h-16 text-red-500 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Ops! Algo deu errado.</h2>
            <p className="text-slate-700 bg-red-100 border border-red-200 rounded-md p-3 mb-6 max-w-md">{error}</p>
            <div className="flex gap-4">
                <button 
                    onClick={handleReturnToCourseHome}
                    className="py-2 px-5 bg-violet-600 text-white font-bold rounded-lg hover:bg-violet-700 transition-colors"
                >
                    Voltar ao Início
                </button>
                <button 
                    onClick={() => window.location.reload()} 
                    className="py-2 px-5 bg-white border-2 border-slate-300 text-slate-700 font-bold rounded-lg hover:bg-slate-100 transition-colors"
                >
                    Recarregar Página
                </button>
            </div>
        </div>
      );
    }
    if (!targetLanguage) {
      return <LanguageSelector onSelect={handleLanguageSelect} />;
    }
    
    // Course Home Screen
    if (targetLanguage && !currentScreen && !isLoading) {
        const langInfo = LANGUAGES.find(l => l.code === targetLanguage);
        return (
            <div className="text-center p-4 sm:p-8 flex flex-col items-center justify-center h-full">
                <div className="text-7xl mb-4">{langInfo?.flag}</div>
                <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Aprendendo {langInfo?.name}</h2>
                <p className="text-lg text-slate-600 mb-8">O que você gostaria de fazer primeiro?</p>
                <div className="space-y-4 w-full max-w-xs">
                    <button 
                        onClick={() => startCourse('mixed')}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-violet-600 text-white font-bold rounded-xl text-lg hover:bg-violet-700 transition-colors shadow-lg"
                    >
                        <SparklesIcon /> Iniciar Lição
                    </button>
                     <button 
                        onClick={() => startCourse('review')}
                        disabled={weakTopics.length === 0}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white border-2 border-slate-300 text-slate-700 font-bold rounded-xl text-lg hover:bg-slate-100 hover:border-slate-400 transition-colors disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                    >
                        <ReviewIcon /> Revisar Tópicos ({weakTopics.length})
                    </button>
                    <button 
                        onClick={() => startCourse('virtual_trip')}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white border-2 border-slate-300 text-slate-700 font-bold rounded-xl text-lg hover:bg-slate-100 hover:border-slate-400 transition-colors"
                    >
                        <MapPinIcon /> Passeio Virtual
                    </button>
                     <button 
                        onClick={() => startCourse('cultural_dive')}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white border-2 border-slate-300 text-slate-700 font-bold rounded-xl text-lg hover:bg-slate-100 hover:border-slate-400 transition-colors"
                    >
                        <GlobeAltIcon /> Mergulho Cultural
                    </button>
                    <button 
                        onClick={() => startCourse('alphabet')}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white border-2 border-slate-300 text-slate-700 font-bold rounded-xl text-lg hover:bg-slate-100 hover:border-slate-400 transition-colors"
                    >
                        <BookOpenIcon /> Aprender o Alfabeto
                    </button>
                </div>
                 <div className="mt-8 pt-4 border-t border-slate-200 w-full max-w-xs">
                    <button 
                        onClick={handleGoBackToLanguageSelect}
                        className="text-sm text-slate-500 hover:underline"
                    >
                        Trocar Idioma
                    </button>
                </div>
            </div>
        );
    }
    
    if (mode === 'conversation') {
        return <Conversation 
                    targetLanguage={targetLanguage} 
                    userLevel={userLevel} 
                    onEndConversation={handleReturnToCourseHome}
                />;
    }
    
    if (mode === 'lesson' && currentScreen) {
        if(isLoading) {
            return <div className="opacity-50 pointer-events-none"><Lesson screenData={currentScreen} onContinue={handleContinueLesson} /></div>;
        }
      return <Lesson screenData={currentScreen} onContinue={handleContinueLesson} />;
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col items-center p-2 sm:p-4">
      <div className="w-full max-w-2xl mx-auto flex flex-col flex-grow h-full">
        {targetLanguage && currentScreen && (
            <Header
                streak={streakDays}
                xp={xpTotal}
                progress={mode === 'lesson' ? currentScreen.gamification.progress_percent : 100}
                onReturnToMenu={handleReturnToCourseHome}
            />
        )}
        <main className="flex-grow w-full relative">
          {renderContent()}
          {isLoading && currentScreen && <div className="absolute inset-0 bg-white/50 flex justify-center items-center"><LoadingSpinner /></div>}
          
          {/* Floating Action Buttons */}
          {targetLanguage && !isChatOpen && !isImageAnalyzerOpen && !isTranscriberOpen &&(
             <div className="fixed bottom-5 right-4 z-20 flex flex-col gap-4">
                {currentScreen && !isLoading && mode === 'lesson' && (
                  <button 
                    onClick={() => setMode('conversation')}
                    className="bg-violet-600 text-white rounded-full p-4 shadow-lg hover:bg-violet-700 transition-transform transform hover:scale-110"
                    title="Praticar Conversação"
                    aria-label="Praticar Conversação"
                  >
                    <HeadsetIcon />
                  </button>
                )}
                 <button 
                  onClick={() => setIsTranscriberOpen(true)}
                  className="bg-orange-500 text-white rounded-full p-4 shadow-lg hover:bg-orange-600 transition-transform transform hover:scale-110"
                  title="Transcritor de Áudio"
                  aria-label="Abrir transcritor de áudio"
                >
                  <SpeechToTextIcon />
                </button>
                <button 
                  onClick={() => setIsImageAnalyzerOpen(true)}
                  className="bg-teal-500 text-white rounded-full p-4 shadow-lg hover:bg-teal-600 transition-transform transform hover:scale-110"
                  title="Analisador de Imagem"
                  aria-label="Abrir analisador de imagem"
                >
                  <DocumentScannerIcon />
                </button>
                <button 
                  onClick={() => setIsChatOpen(true)}
                  className="bg-blue-600 text-white rounded-full p-4 shadow-lg hover:bg-blue-700 transition-transform transform hover:scale-110"
                  title="Pergunte ao LinguaBot"
                  aria-label="Abrir chat de ajuda"
                >
                  <ChatBubbleIcon />
                </button>
            </div>
          )}

        </main>
        
        {isTranscriberOpen && targetLanguage && (
            <AudioTranscriber 
                targetLanguage={targetLanguage}
                onClose={() => setIsTranscriberOpen(false)}
            />
        )}

        {isImageAnalyzerOpen && targetLanguage && (
            <ImageAnalyzer 
                targetLanguage={targetLanguage}
                onClose={() => setIsImageAnalyzerOpen(false)}
            />
        )}

        {isChatOpen && targetLanguage && (
            <Chatbot 
                targetLanguage={targetLanguage}
                onClose={() => setIsChatOpen(false)}
            />
        )}
        
        <footer className="text-center py-4 text-xs text-slate-500">
            Desenvolvido por Prof. Me. João Paulo Silva Dantas
        </footer>

      </div>
    </div>
  );
}