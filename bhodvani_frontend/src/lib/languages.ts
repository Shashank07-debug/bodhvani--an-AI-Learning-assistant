export type LanguageCode =
  | "en-IN"
  | "hi-IN"
  | "mr-IN"
  | "bn-IN"
  | "ta-IN"
  | "te-IN"
  | "kn-IN"
  | "ml-IN"
  | "gu-IN"
  | "pa-IN"
  | "od-IN";

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  fontFamily: string;
  googleFontParam?: string;
  isIndic: boolean;
  samplePhrase: string;
}

/**
 * Ek Type's variable Anek family unifies Latin and all 9 Indian scripts.
 * `Anek Latin` loads in index.html; each Indian script font loads only when chosen.
 */
export const LANGUAGES: readonly LanguageOption[] = [
  {
    code: "en-IN",
    nativeName: "English",
    englishName: "English (India)",
    fontFamily: "Anek Latin",
    isIndic: false,
    samplePhrase: "Leaves take in sunlight and water to make sugar.",
  },
  {
    code: "hi-IN",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    fontFamily: "Anek Devanagari",
    googleFontParam: "Anek+Devanagari:wdth,wght@100..125,400..800",
    isIndic: true,
    samplePhrase: "पत्तियाँ धूप और पानी की मदद से अपना भोजन बनाती हैं।",
  },
  {
    code: "mr-IN",
    nativeName: "मराठी",
    englishName: "Marathi",
    fontFamily: "Anek Devanagari",
    googleFontParam: "Anek+Devanagari:wdth,wght@100..125,400..800",
    isIndic: true,
    samplePhrase: "पाने सूर्यप्रकाश आणि पाण्यापासून स्वतःचे अन्न तयार करतात.",
  },
  {
    code: "bn-IN",
    nativeName: "বাংলা",
    englishName: "Bengali",
    fontFamily: "Anek Bangla",
    googleFontParam: "Anek+Bangla:wdth,wght@100..125,400..800",
    isIndic: true,
    samplePhrase: "পাতা সূর্যের আলো আর জল দিয়ে নিজের খাবার তৈরি করে।",
  },
  {
    code: "ta-IN",
    nativeName: "தமிழ்",
    englishName: "Tamil",
    fontFamily: "Anek Tamil",
    googleFontParam: "Anek+Tamil:wdth,wght@100..125,400..800",
    isIndic: true,
    samplePhrase: "இலைகள் சூரிய ஒளியையும் நீரையும் கொண்டு உணவு தயாரிக்கின்றன.",
  },
  {
    code: "te-IN",
    nativeName: "తెలుగు",
    englishName: "Telugu",
    fontFamily: "Anek Telugu",
    googleFontParam: "Anek+Telugu:wdth,wght@100..125,400..800",
    isIndic: true,
    samplePhrase: "ఆకులు సూర్యకాంతి మరియు నీటితో ఆహారాన్ని తయారు చేస్తాయి.",
  },
  {
    code: "kn-IN",
    nativeName: "ಕನ್ನಡ",
    englishName: "Kannada",
    fontFamily: "Anek Kannada",
    googleFontParam: "Anek+Kannada:wdth,wght@100..125,400..800",
    isIndic: true,
    samplePhrase: "ಎಲೆಗಳು ಸೂರ್ಯನ ಬೆಳಕು ಮತ್ತು ನೀರಿನಿಂದ ಆಹಾರ ತಯಾರಿಸುತ್ತವೆ.",
  },
  {
    code: "ml-IN",
    nativeName: "മലയാളം",
    englishName: "Malayalam",
    fontFamily: "Anek Malayalam",
    googleFontParam: "Anek+Malayalam:wdth,wght@100..125,400..800",
    isIndic: true,
    samplePhrase: "ഇലകൾ സൂര്യപ്രകാശവും വെള്ളവും ഉപയോഗിച്ച് ഭക്ഷണം ഉണ്ടാക്കുന്നു.",
  },
  {
    code: "gu-IN",
    nativeName: "ગુજરાતી",
    englishName: "Gujarati",
    fontFamily: "Anek Gujarati",
    googleFontParam: "Anek+Gujarati:wdth,wght@100..125,400..800",
    isIndic: true,
    samplePhrase: "પાંદડાં સૂર્યપ્રકાશ અને પાણીની મદદથી પોતાનો ખોરાક બનાવે છે.",
  },
  {
    code: "pa-IN",
    nativeName: "ਪੰਜਾਬੀ",
    englishName: "Punjabi",
    fontFamily: "Anek Gurmukhi",
    googleFontParam: "Anek+Gurmukhi:wdth,wght@100..125,400..800",
    isIndic: true,
    samplePhrase: "ਪੱਤੇ ਧੁੱਪ ਅਤੇ ਪਾਣੀ ਨਾਲ ਆਪਣਾ ਭੋਜਨ ਬਣਾਉਂਦੇ ਹਨ।",
  },
  {
    code: "od-IN",
    nativeName: "ଓଡ଼ିଆ",
    englishName: "Odia",
    fontFamily: "Anek Odia",
    googleFontParam: "Anek+Odia:wdth,wght@100..125,400..800",
    isIndic: true,
    samplePhrase: "ପତ୍ର ସୂର୍ଯ୍ୟାଲୋକ ଓ ପାଣି ସାହାଯ୍ୟରେ ନିଜ ଖାଦ୍ୟ ତିଆରି କରେ।",
  },
] as const;

const loadedFonts = new Set<string>();

export function getLanguageOption(code: string): LanguageOption {
  return LANGUAGES.find((lang) => lang.code === code) ?? LANGUAGES[0]!;
}

/**
 * Loads ONLY the selected language's Anek variable font on demand and sets
 * document attributes so Indic scripts get generous line height without clipping.
 */
export function applyLanguageFont(code: string): void {
  if (typeof document === "undefined") return;
  const lang = getLanguageOption(code);
  const root = document.documentElement;
  root.setAttribute("lang", lang.code);
  root.setAttribute("data-script", lang.isIndic ? "indic" : "latin");

  if (!lang.googleFontParam) {
    root.style.setProperty(
      "--font-sans-active",
      `"Anek Latin", system-ui, -apple-system, sans-serif`,
    );
    return;
  }

  const href = `https://fonts.googleapis.com/css2?family=${lang.googleFontParam}&display=swap`;
  if (!loadedFonts.has(href)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.bodhvaniFont = lang.fontFamily;
    document.head.appendChild(link);
    loadedFonts.add(href);
  }

  root.style.setProperty(
    "--font-sans-active",
    `"${lang.fontFamily}", "Anek Latin", system-ui, -apple-system, sans-serif`,
  );
}
