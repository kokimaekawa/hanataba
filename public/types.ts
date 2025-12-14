
export interface Flower {
  name: string;
  color: string;
  hanakotoba: string; // Flower language/meaning
  reason: string; // Why this flower was chosen
}

export interface BouquetDesign {
  title: string;
  concept: string;
  visualDescription: string; // For the image generator
  flowers: Flower[];
  occasionAdvice: string; // Specific advice for the occasion
  safetyAdvice?: string; // Warnings about cultural taboos if applicable
}

export interface GenerationState {
  status: 'idle' | 'generating_plan' | 'generating_image' | 'translating' | 'complete' | 'error';
  error?: string;
}

export type Gender = 'female' | 'male' | 'pair' | 'other' | '';
export type AgeGroup = 'teens' | '20s' | '30s' | '40s' | '50s' | '60s+' | '';
// ja: Japanese, en: English, fr: French, it: Italian, es: Spanish, de: German, pl: Polish, zh: Chinese, ko: Korean, hi: Hindi, ar: Arabic
export type Language = 'ja' | 'en' | 'fr' | 'it' | 'es' | 'de' | 'pl' | 'zh' | 'ko' | 'hi' | 'ar';

export interface UserPreferences {
  gender: Gender;
  ageGroup: AgeGroup;
  situation: string;
  language: Language;
}
