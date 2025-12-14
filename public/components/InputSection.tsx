import React, { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { UserPreferences, Gender, AgeGroup, Language } from '../types';
import { translations } from '../translations';

interface InputSectionProps {
  onGenerate: (prefs: UserPreferences) => void;
  isLoading: boolean;
  language: Language;
}

const InputSection: React.FC<InputSectionProps> = ({ onGenerate, isLoading, language }) => {
  const [gender, setGender] = useState<Gender>('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('');
  const [situation, setSituation] = useState('');
  
  const t = translations[language];
  const isRTL = language === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (situation.trim()) {
      onGenerate({ gender, ageGroup, situation, language });
    }
  };

  const handleScenarioClick = (scenarioText: string) => {
    setSituation(prev => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${scenarioText}` : scenarioText;
    });
  };

  const isFormValid = situation.trim().length > 0;

  // Age display mapping: teens -> 10, 20s -> 20 (Removed 's' as requested)
  const ageDisplay: Record<string, string> = {
    'teens': '10',
    '20s': '20',
    '30s': '30',
    '40s': '40',
    '50s': '50',
    '60s+': '60+'
  };

  // Scenarios for presets
  const scenarios = [
    t.scene_wedding,
    t.scene_proposal,
    t.scene_concert,
    t.scene_birthday,
    t.scene_anniversary,
    t.scene_business
  ];

  // Helper for Gender Label (JP then EN)
  const renderGenderLabel = (g: Gender) => {
    const main = g === 'female' ? t.gender_female : 
                 g === 'male' ? t.gender_male : 
                 g === 'pair' ? t.gender_pair : t.gender_other;
    
    // English mapping
    const sub = g === 'female' ? 'FEMALE' : 
                g === 'male' ? 'MALE' : 
                g === 'pair' ? 'PAIR' : 'OTHER';
                
    return (
      <div className="flex flex-col items-center leading-tight">
        <span className="text-sm font-medium">{main}</span>
        <span className="text-[9px] font-english tracking-widest opacity-60">{sub}</span>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto mb-4 md:mb-16 px-0 md:px-4">
      <div className="bg-white/80 backdrop-blur-sm p-5 md:p-12 border border-stone-200/60 shadow-xl shadow-stone-200/40 rounded-sm">
        
        <div className="text-center mb-8 md:mb-12">
          <p className="font-english text-stone-500 font-bold text-sm md:text-lg tracking-widest uppercase mb-2 md:mb-3">{t.hero_subtitle}</p>
          <h2 className="text-2xl md:text-4xl font-serif text-black leading-relaxed whitespace-pre-line font-medium">
            {t.hero_title}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 md:space-y-12">
          
          {/* Step 1: Profile Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            {/* Gender */}
            <div className="space-y-3">
              <label className="block text-xs font-bold tracking-widest text-black uppercase font-sans mb-1">
                {t.label_recipient} <span className="font-english font-normal text-stone-500 ms-1">{t.label_recipient_sub}</span>
              </label>
              <div className="flex gap-2">
                {(['female', 'male', 'pair', 'other'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`flex-1 py-3 px-2 font-serif border transition-all duration-300
                      ${gender === g 
                        ? 'bg-[#4a3f35] text-white border-[#4a3f35] shadow-md' 
                        : 'bg-transparent text-black border-stone-300 hover:border-[#4a3f35] hover:bg-stone-50'
                      }`}
                  >
                    {renderGenderLabel(g)}
                  </button>
                ))}
              </div>
            </div>

            {/* Age */}
            <div className="space-y-3">
              <label className="block text-xs font-bold tracking-widest text-black uppercase font-sans mb-1">
                {t.label_age} <span className="font-english font-normal text-stone-500 ms-1">{t.label_age_sub}</span>
              </label>
              <div className="grid grid-cols-6 gap-1 md:gap-2">
                {(['teens', '20s', '30s', '40s', '50s', '60s+'] as AgeGroup[]).map((age) => (
                  <button
                    key={age}
                    type="button"
                    onClick={() => setAgeGroup(age)}
                    className={`py-3 md:py-2 flex flex-col items-center justify-center transition-all duration-300 border
                      ${ageGroup === age 
                        ? 'bg-[#4a3f35] text-white border-[#4a3f35] shadow-md' 
                        : 'bg-transparent text-black border-stone-300 hover:border-[#4a3f35] hover:bg-stone-50'
                      }`}
                  >
                    <span className="font-english text-lg leading-none">{ageDisplay[age] || age}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Step 2: Situation */}
          <div className="space-y-3">
            <label className="block text-xs font-bold tracking-widest text-black uppercase font-sans mb-1">
              {t.label_occasion} <span className="font-english font-normal text-stone-500 ms-1">{t.label_occasion_sub}</span>
            </label>
            
            {/* Scenario Chips */}
            <div className="flex flex-wrap gap-2 mb-3">
              {scenarios.map((s, idx) => (
                <button 
                  key={idx} 
                  type="button"
                  onClick={() => handleScenarioClick(s)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-stone-300 bg-white hover:bg-stone-100 hover:border-black text-black text-xs font-medium transition-colors"
                >
                  <Plus size={12} className="text-stone-500" /> {s}
                </button>
              ))}
            </div>

            <textarea
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder={t.placeholder_occasion}
              className="w-full p-4 md:p-6 h-32 bg-[#faf9f6] border border-stone-300 focus:border-black focus:outline-none focus:ring-1 focus:ring-black transition-colors font-serif text-black placeholder-stone-400 text-base md:text-lg resize-none shadow-inner"
              disabled={isLoading}
            />
          </div>

          {/* Submit */}
          <div className="flex justify-center pt-2 md:pt-4">
            <button
              type="submit"
              disabled={!isFormValid || isLoading}
              className={`group relative overflow-hidden px-12 py-4 flex items-center justify-center gap-4 transition-all duration-500 min-w-[240px] border-2
                ${!isFormValid || isLoading 
                  ? 'bg-stone-100 text-stone-400 cursor-not-allowed border-stone-200' 
                  : 'bg-white text-black border-black hover:bg-stone-50 hover:shadow-xl'
                }`}
            >
              {isLoading ? (
                <span className="flex items-center gap-3 font-english tracking-widest text-sm text-black">
                  <div className="w-4 h-4 border-2 border-stone-400 border-t-black rounded-full animate-spin" />
                  DESIGNING... <span className="text-xs">{t.designing}</span>
                </span>
              ) : (
                <div className="flex items-center gap-3">
                  <div className={`flex flex-col items-center leading-none ${isRTL ? 'items-end' : ''}`}>
                     {/* Explicitly set text-black for both lines as requested */}
                     <span className="font-sans font-bold tracking-widest text-sm mb-0.5 text-black">{t.btn_design}</span>
                     <span className="font-english tracking-widest text-[9px] text-black opacity-80">{t.btn_design_sub}</span>
                  </div>
                  <ArrowRight size={16} className={`transition-transform text-black ${isRTL ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
                </div>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InputSection;