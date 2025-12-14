import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check } from 'lucide-react';
import { Language } from '../types';

interface LanguageSelectorProps {
  currentLanguage: Language;
  onChange: (lang: Language) => void;
}

const languages: { code: Language; name: string; native: string }[] = [
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'en', name: 'English', native: 'English' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'it', name: 'Italian', native: 'Italiano' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'pl', name: 'Polish', native: 'Polski' },
  { code: 'zh', name: 'Chinese', native: '简体中文' },
  { code: 'ko', name: 'Korean', native: '한국어' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ar', name: 'Arabic', native: 'العربية' },
];

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ currentLanguage, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: Language) => {
    onChange(code);
    setIsOpen(false);
  };

  return (
    <div className="relative z-50 pointer-events-auto" ref={containerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-sm border border-white/20 rounded-full hover:bg-black/60 hover:shadow-md transition-all duration-300"
        aria-label="Select Language"
      >
        <Globe className="w-4 h-4 text-white" />
        <span className="text-xs font-sans font-bold tracking-widest text-white uppercase">
          {languages.find(l => l.code === currentLanguage)?.native}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-stone-100 shadow-xl rounded-lg overflow-hidden py-2 max-h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-stone-200 animate-fade-in">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleSelect(lang.code)}
              className="w-full text-left px-5 py-3 text-sm hover:bg-stone-50 flex items-center justify-between group transition-colors"
            >
              <div className="flex flex-col">
                <span className={`font-sans ${currentLanguage === lang.code ? 'font-bold text-stone-900' : 'text-stone-600'}`}>
                  {lang.native}
                </span>
                <span className="text-[10px] text-stone-400 font-english uppercase tracking-wider">
                  {lang.name}
                </span>
              </div>
              {currentLanguage === lang.code && (
                <Check className="w-4 h-4 text-stone-800" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;