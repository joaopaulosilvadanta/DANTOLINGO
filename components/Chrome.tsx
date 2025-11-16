import React from 'react';
import { LANGUAGES } from '../constants';
import type { TargetLanguage } from '../types';

// --- ICONS ---
export const HeadsetIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path d="M12 3.75a8.25 8.25 0 1 0 0 16.5 8.25 8.25 0 0 0 0-16.5Z" /><path d="M6 12a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1-.75-.75v-3Zm1.5 0h-1.5v3h1.5v-3Zm3.75-4.5a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v9a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1-.75-.75v-9Zm1.5 0h-1.5v9h1.5v-9Zm3.75-3a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v12a.75.75 0 0 1-.75-.75h-1.5a.75.75 0 0 1-.75-.75v-12Zm1.5 0h-1.5v12h1.5v-12Z" /></svg>;
export const BookOpenIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path d="M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.5c0 .338.216.643.533.74.258.078.533.078.791 0A9.707 9.707 0 0 0 6 21a9.735 9.735 0 0 0 3.25-.555.75.75 0 0 0 .5-.707V5.24a.75.75 0 0 0-.533-.707ZM12.75 4.533A9.707 9.707 0 0 1 18 3a9.735 9.735 0 0 1 3.25.555.75.75 0 0 1 .5.707v14.5c0 .338-.216.643-.533.74-.258.078-.533.078-.791 0A9.707 9.707 0 0 1 18 21a9.735 9.735 0 0 1-3.25-.555.75.75 0 0 1-.5-.707V5.24a.75.75 0 0 1 .533-.707Z" /></svg>;
export const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 0 1 .75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 0 1 9.75 22.5a.75.75 0 0 1-.75-.75v-4.131A15.838 15.838 0 0 1 6.382 15H2.25a.75.75 0 0 1-.75-.75 6.75 6.75 0 0 1 7.815-6.666ZM15 6.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Z" clipRule="evenodd" /><path d="M5.26 17.242a.75.75 0 1 0-.897-1.203 5.243 5.243 0 0 0-2.05 5.022.75.75 0 0 0 .625.627 5.243 5.243 0 0 0 5.022-2.051.75.75 0 1 0-1.202-.897 3.744 3.744 0 0 1-3.008 1.51c0-1.23.592-2.323 1.51-3.008Z" /></svg>;
export const StopCircleIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM9 8.25a.75.75 0 0 0-.75.75v6c0 .414.336.75.75.75h6a.75.75 0 0 0 .75-.75v-6a.75.75 0 0 0-.75-.75H9Z" clipRule="evenodd" /></svg>;
export const GlobeAltIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM8.25 7.5a.75.75 0 0 0 0 1.5h7.5a.75.75 0 0 0 0-1.5h-7.5ZM8.25 11.25a.75.75 0 0 0 0 1.5h7.5a.75.75 0 0 0 0-1.5h-7.5ZM7.5 15.75a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" /></svg>;
export const MapPinIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M11.54 22.35a.75.75 0 0 1-1.08 0l-6.75-6.75a.75.75 0 0 1 1.08-1.08L12 21.42l5.19-5.19a.75.75 0 1 1 1.08 1.08l-6.75 6.75ZM12 1.5a6.75 6.75 0 0 1 6.75 6.75c0 2.4-1.323 4.49-3.365 5.921a.75.75 0 0 1-1.07-.052L12 11.636l-2.315 2.502a.75.75 0 0 1-1.07.052C6.573 12.74 5.25 10.65 5.25 8.25A6.75 6.75 0 0 1 12 1.5Z" clipRule="evenodd" /></svg>;
export const ChatBubbleIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M4.848 2.771A49.144 49.144 0 0 1 12 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 0 1-3.476.383.39.39 0 0 0-.297.17l-2.755 4.133a.75.75 0 0 1-1.248 0l-2.755-4.133a.39.39 0 0 0-.297-.17 48.9 48.9 0 0 1-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97Z" clipRule="evenodd" /></svg>;
export const DocumentScannerIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path d="M3.375 3C2.339 3 1.5 3.84 1.5 4.875v.75c0 1.036.84 1.875 1.875 1.875h17.25c1.035 0 1.875-.84 1.875-1.875v-.75C22.5 3.839 21.66 3 20.625 3H3.375Z" /><path fillRule="evenodd" d="M3.087 9l.54 9.176A3 3 0 0 0 6.62 21h10.757a3 3 0 0 0 2.995-2.824L20.913 9H3.087Zm5.846 6.913a.75.75 0 0 1 .106-1.06l1.5-1.5a.75.75 0 1 1 1.06 1.06l-1.5 1.5a.75.75 0 0 1-1.06-.106Zm3.59.106a.75.75 0 0 0-1.06-1.06l-1.5 1.5a.75.75 0 1 0 1.06 1.06l1.5-1.5Z" clipRule="evenodd" /></svg>;
export const SpeechToTextIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path d="M8.25 4.5a3.75 3.75 0 1 1 7.5 0v8.25a3.75 3.75 0 1 1-7.5 0V4.5Z" /><path d="M6 10.5a.75.75 0 0 1 .75.75v1.5a5.25 5.25 0 1 0 10.5 0v-1.5a.75.75 0 0 1 1.5 0v1.5a6.75 6.75 0 1 1-13.5 0v-1.5A.75.75 0 0 1 6 10.5Z" /><path d="M16.5 13.5a.75.75 0 0 0 0 1.5h1.5a.75.75 0 0 0 0-1.5h-1.5Z" /><path d="M19.5 13.5a.75.75 0 0 0 0 1.5h.75a.75.75 0 0 0 0-1.5h-.75Z" /><path d="M16.5 10.5a.75.75 0 0 0 0 1.5h3.75a.75.75 0 0 0 0-1.5h-3.75Z" /><path d="M16.5 16.5a.75.75 0 0 0 0 1.5h3.75a.75.75 0 0 0 0-1.5h-3.75Z" /><path d="M16.5 7.5a.75.75 0 0 0 0 1.5h.75a.75.75 0 0 0 0-1.5h-.75Z" /><path d="M19.5 7.5a.75.75 0 0 0 0 1.5h1.5a.75.75 0 0 0 0-1.5h-1.5Z" /></svg>;
const ArrowLeftIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M7.72 12.53a.75.75 0 0 1 0-1.06l7.5-7.5a.75.75 0 1 1 1.06 1.06L9.31 12l6.97 6.97a.75.75 0 1 1-1.06 1.06l-7.5-7.5Z" clipRule="evenodd" /></svg>;
export const ReviewIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M4.755 10.059a7.5 7.5 0 0 1 12.548-3.364l1.903 1.903h-4.5a.75.75 0 0 1 0-1.5h6a.75.75 0 0 1 .75.75v6a.75.75 0 0 1-1.5 0v-4.5l-1.904 1.904a7.5 7.5 0 0 1-12.548 3.364.75.75 0 0 1-.582-.872l.496-2.727a.75.75 0 0 1 .872-.582Z" clipRule="evenodd" /><path fillRule="evenodd" d="M19.245 13.941a7.5 7.5 0 0 1-12.548 3.364l-1.903-1.903h4.5a.75.75 0 0 1 0 1.5h-6a.75.75 0 0 1-.75-.75v-6a.75.75 0 0 1 1.5 0v4.5l1.904-1.904a7.5 7.5 0 0 1 12.548-3.364.75.75 0 0 1 .582.872l-.496 2.727a.75.75 0 0 1-.872.582Z" clipRule="evenodd" /></svg>;


// LanguageSelector Component
interface LanguageSelectorProps {
  onSelect: (language: TargetLanguage) => void;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ onSelect }) => {
  return (
    <div className="text-center p-4 sm:p-8">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 mb-2">Bem-vindo ao LinguaMaster!</h1>
      <p className="text-lg text-slate-600 mb-8">Qual idioma você quer aprender?</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => onSelect(lang.code)}
            className="p-4 border-2 border-slate-200 rounded-xl hover:bg-violet-100 hover:border-violet-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500 shadow-sm"
          >
            <div className="text-5xl mb-2">{lang.flag}</div>
            <div className="font-bold text-slate-700">{lang.name}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

// LoadingSpinner Component
export const LoadingSpinner: React.FC = () => (
  <div className="flex flex-col justify-center items-center h-full p-16">
    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-violet-500"></div>
    <p className="mt-4 text-slate-600 font-semibold text-lg">Criando sua próxima lição...</p>
  </div>
);


// Header Component
interface HeaderProps {
    streak: number;
    xp: number;
    progress: number;
    onReturnToMenu?: () => void;
}
const ProgressBar: React.FC<{ progress: number }> = ({ progress }) => (
    <div className="w-full bg-slate-200 rounded-full h-4 relative overflow-hidden">
        <div
            className="bg-green-500 h-4 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
        ></div>
    </div>
);
export const Header: React.FC<HeaderProps> = ({ streak, xp, progress, onReturnToMenu }) => {
    return (
        <header className="w-full py-4">
            <div className="flex justify-between items-center mb-3 text-slate-600 font-bold">
                <div className="flex items-center gap-4">
                    {onReturnToMenu && (
                        <button onClick={onReturnToMenu} className="text-slate-500 hover:text-slate-800" title="Voltar ao Menu">
                            <ArrowLeftIcon className="w-6 h-6"/>
                        </button>
                    )}
                    <div className="flex items-center gap-2 text-orange-500">
                        <span className="text-xl">🔥</span>
                        <span>{streak}</span>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-yellow-500">
                    <span className="text-xl">⭐</span>
                    <span>{xp} XP</span>
                </div>
            </div>
            <ProgressBar progress={progress} />
        </header>
    );
};

// FeedbackBanner Component
interface FeedbackBannerProps {
  isCorrect: boolean;
  explanation: string;
  onContinue: () => void;
}

export const FeedbackBanner: React.FC<FeedbackBannerProps> = ({ isCorrect, explanation, onContinue }) => {
  const baseClasses = "fixed bottom-0 left-0 right-0 p-4 sm:p-6 border-t-4 shadow-2xl";
  const colorClasses = isCorrect 
    ? 'bg-green-100 border-green-500 text-green-800' 
    : 'bg-red-100 border-red-500 text-red-800';
  const buttonClasses = isCorrect 
    ? 'bg-green-500 hover:bg-green-600' 
    : 'bg-red-500 hover:bg-red-600';
  const title = isCorrect ? 'Excelente!' : 'Estudo Concluído!';

  return (
    <div className={`${baseClasses} ${colorClasses}`}>
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-2">{title}</h2>
        {explanation && <p className="mb-4 text-base">{explanation}</p>}
        <button
          onClick={onContinue}
          className={`w-full py-3 text-white font-bold rounded-lg text-lg transition-colors ${buttonClasses}`}
        >
          CONTINUAR
        </button>
      </div>
    </div>
  );
};