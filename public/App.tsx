import React, { useState } from 'react';
import InputSection from './components/InputSection';
import BouquetDisplay from './components/BouquetDisplay';
import AdSenseBanner from './components/AdSenseBanner';
import LanguageSelector from './components/LanguageSelector';
import { BouquetDesign, GenerationState, UserPreferences, Language } from './types';
import { generateBouquetPlan, generateBouquetImage, translateBouquetPlan } from './services/geminiService';
import { Flower } from 'lucide-react';
import { translations } from './translations';
import { ASSETS } from './themeAssets';

const App: React.FC = () => {
  const [generationState, setGenerationState] = useState<GenerationState>({ status: 'idle' });
  const [bouquetData, setBouquetData] = useState<BouquetDesign | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('ja');
  
  const t = translations[language];
  const isRTL = language === 'ar';

  const handleLanguageChange = async (newLang: Language) => {
    setLanguage(newLang);
    
    // If we have an active design, translate it immediately
    if (bouquetData && generationState.status !== 'generating_plan' && generationState.status !== 'generating_image') {
      const prevState = generationState.status;
      setGenerationState({ status: 'translating' });
      try {
        const translatedPlan = await translateBouquetPlan(bouquetData, newLang);
        if (translatedPlan) {
            setBouquetData(translatedPlan);
        }
        setGenerationState({ status: prevState });
      } catch (error) {
        console.error("Translation failed:", error);
        // Fallback to previous state, keep old data
        setGenerationState({ status: prevState });
      }
    }
  };

  const handleGenerate = async (prefs: UserPreferences) => {
    setGenerationState({ status: 'generating_plan' });
    setBouquetData(null);
    setImageUrl(null);

    try {
      // Step 1: Generate the plan details
      const plan = await generateBouquetPlan(prefs);
      
      if (!plan) {
        throw new Error("Received empty plan");
      }

      setBouquetData(plan);
      setGenerationState({ status: 'generating_image' });

      // Step 2: Generate the image based on the detailed visual description from Step 1
      try {
        const image = await generateBouquetImage(plan.visualDescription);
        setImageUrl(image);
        setGenerationState({ status: 'complete' });
      } catch (imgError) {
        console.error("Image generation failed:", imgError);
        // Do not fail the whole process if image fails, just show the plan
        setGenerationState({ status: 'complete', error: t.image_failed });
      }

    } catch (error) {
      console.error("Plan generation failed:", error);
      setGenerationState({ 
        status: 'error', 
        error: t.error_gen
      });
    }
  };

  const handleReset = () => {
    setBouquetData(null);
    setImageUrl(null);
    setGenerationState({ status: 'idle' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div 
      className={`min-h-screen bg-latte-100 text-stone-900 selection:bg-stone-300 selection:text-stone-900 ${isRTL ? 'font-arabic' : ''}`} 
      dir={isRTL ? 'rtl' : 'ltr'}
      style={{
        backgroundImage: ASSETS.MAIN_BACKGROUND ? `url(${ASSETS.MAIN_BACKGROUND})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      
      {/* Side Banners (Controlled via themeAssets.ts) */}
      {ASSETS.LEFT_BANNER && (
        <div 
          className="fixed top-0 left-0 bottom-0 w-[15%] max-w-[300px] z-0 hidden lg:block bg-no-repeat bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url(${ASSETS.LEFT_BANNER})` }}
        />
      )}
      {ASSETS.RIGHT_BANNER && (
        <div 
          className="fixed top-0 right-0 bottom-0 w-[15%] max-w-[300px] z-0 hidden lg:block bg-no-repeat bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url(${ASSETS.RIGHT_BANNER})` }}
        />
      )}

      {/* Navigation - Absolute positioning makes it scroll away */}
      <nav className="absolute w-full z-50 top-0 left-0 px-6 py-4 md:py-6 flex justify-between items-center mix-blend-difference text-stone-600 hover:text-stone-900 transition-colors pointer-events-none">
        {/* Logo Section */}
        <div className="pointer-events-auto flex items-center gap-3 relative group">
           {/* Link to Home/Reset */}
           <div 
             onClick={handleReset} 
             className="cursor-pointer flex items-center gap-2"
           >
              {ASSETS.LOGO ? (
                <img src={ASSETS.LOGO} alt="Logo" className="h-10 object-contain" />
              ) : (
                <>
                  {ASSETS.NAV_ICON ? (
                    <img src={ASSETS.NAV_ICON} alt="Nav Icon" className="w-5 h-5 object-contain" />
                  ) : (
                    <Flower className="w-5 h-5 text-stone-800" strokeWidth={1.5} />
                  )}
                  <h1 className="font-english font-medium tracking-[0.3em] text-xl uppercase text-stone-800">HANATABA</h1>
                </>
              )}
           </div>
        </div>
        
        <div className="flex items-center gap-2 md:gap-4 pointer-events-auto">
          <div className="hidden md:block font-english text-xs tracking-[0.2em] uppercase text-stone-700 font-bold mix-blend-hard-light ml-2">
            {t.nav_subtitle}
          </div>
          
          <LanguageSelector currentLanguage={language} onChange={handleLanguageChange} />
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-20 md:pt-32 pb-10 md:pb-20 px-4 md:px-8 relative z-10">
        
        {/* Translating Overlay */}
        {generationState.status === 'translating' && (
          <div className="fixed inset-0 z-40 bg-white/60 backdrop-blur-[2px] flex items-center justify-center animate-fade-in">
             <div className="flex flex-col items-center">
                <div className="w-10 h-10 border-2 border-stone-400 border-t-stone-900 rounded-full animate-spin mb-3"></div>
                <p className="font-english text-stone-900 tracking-widest text-xs uppercase animate-pulse">{t.translating}</p>
             </div>
          </div>
        )}

        {/* Intro */}
        <div className={`transition-all duration-1000 ease-in-out ${bouquetData ? 'opacity-0 h-0 overflow-hidden' : 'opacity-100 flex flex-col justify-center min-h-[calc(100vh-120px)] md:min-h-[70vh]'}`}>
           <InputSection 
             onGenerate={handleGenerate} 
             isLoading={generationState.status === 'generating_plan' || generationState.status === 'generating_image'}
             language={language}
           />
        </div>

        {/* Error Message */}
        {generationState.status === 'error' && (
          <div className="max-w-md mx-auto bg-white border border-red-200 p-6 text-center shadow-lg mb-12">
            <p className="font-serif text-red-900">{generationState.error}</p>
            <button onClick={() => setGenerationState({status: 'idle'})} className="mt-4 text-xs font-bold underline uppercase tracking-widest text-red-500">
              {t.try_again}
            </button>
          </div>
        )}

        {/* Results */}
        {bouquetData && (
          <BouquetDisplay 
            data={bouquetData} 
            imageUrl={imageUrl} 
            isGeneratingImage={generationState.status === 'generating_image'} 
            onBack={handleReset}
            language={language}
          />
        )}

        {/* AdSense Unit */}
        <AdSenseBanner />

      </main>
    </div>
  );
};

export default App;
