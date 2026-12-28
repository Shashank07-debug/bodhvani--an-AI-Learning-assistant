export type LanguageCode =
  | "en-IN"
  | "hi-IN"
  | "bn-IN"
  | "ta-IN"
  | "te-IN"
  | "kn-IN"
  | "ml-IN"
  | "mr-IN"
  | "gu-IN"
  | "pa-IN"
  | "od-IN";

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  scriptFamily: string;
  googleFont?: string;
  isIndic: boolean;
  sampleLine: string;
}

export const LANGUAGES: readonly LanguageOption[] = [
  {
    code: "en-IN",
    nativeName: "English",
    englishName: "English (India)",
    scriptFamily: "Latin",
    isIndic: false,
    sampleLine: "Every concept you understand lights up a star.",
  },
  {
    code: "hi-IN",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    scriptFamily: "Noto Sans Devanagari",
    googleFont: "Noto+Sans+Devanagari:wght@400;500;600;700",
    isIndic: true,
    sampleLine: "हर समझा हुआ विचार एक नया तारा जगाता है।",
  },
  {
    code: "mr-IN",
    nativeName: "मराठी",
    englishName: "Marathi",
    scriptFamily: "Noto Sans Devanagari",
    googleFont: "Noto+Sans+Devanagari:wght@400;500;600;700",
    isIndic: true,
    sampleLine: "समजलेली प्रत्येक संकल्पना एक तारा उजळवते.",
  },
  {
    code: "bn-IN",
    nativeName: "বাংলা",
    englishName: "Bengali",
    scriptFamily: "Noto Sans Bengali",
    googleFont: "Noto+Sans+Bengali:wght@400;500;600;700",
    isIndic: true,
    sampleLine: "প্রতিটি বোঝা ধারণা একটি করে তারা জ্বালায়।",
  },
  {
    code: "ta-IN",
    nativeName: "தமிழ்",
    englishName: "Tamil",
    scriptFamily: "Noto Sans Tamil",
    googleFont: "Noto+Sans+Tamil:wght@400;500;600;700",
    isIndic: true,
    sampleLine: "நீங்கள் புரிந்துகொள்ளும் ஒவ்வொரு கருத்தும் ஒரு நட்சத்திரம்.",
  },
  {
    code: "te-IN",
    nativeName: "తెలుగు",
    englishName: "Telugu",
    scriptFamily: "Noto Sans Telugu",
    googleFont: "Noto+Sans+Telugu:wght@400;500;600;700",
    isIndic: true,
    sampleLine: "మీరు అర్థం చేసుకున్న ప్రతి భావం ఒక నక్షత్రం.",
  },
  {
    code: "kn-IN",
    nativeName: "ಕನ್ನಡ",
    englishName: "Kannada",
    scriptFamily: "Noto Sans Kannada",
    googleFont: "Noto+Sans+Kannada:wght@400;500;600;700",
    isIndic: true,
    sampleLine: "ನೀವು ಅರ್ಥಮಾಡಿಕೊಂಡ ಪ್ರತಿಯೊಂದು ಕಲ್ಪನೆಯೂ ಒಂದು ನಕ್ಷತ್ರ.",
  },
  {
    code: "ml-IN",
    nativeName: "മലയാളം",
    englishName: "Malayalam",
    scriptFamily: "Noto Sans Malayalam",
    googleFont: "Noto+Sans+Malayalam:wght@400;500;600;700",
    isIndic: true,
    sampleLine: "നിങ്ങൾ മനസ്സിലാക്കുന്ന ഓരോ ആശയവും ഒരു നക്ഷത്രം.",
  },
  {
    code: "gu-IN",
    nativeName: "ગુજરાતી",
    englishName: "Gujarati",
    scriptFamily: "Noto Sans Gujarati",
    googleFont: "Noto+Sans+Gujarati:wght@400;500;600;700",
    isIndic: true,
    sampleLine: "તમે સમજેલો દરેક વિચાર એક તારો પ્રગટાવે છે.",
  },
  {
    code: "pa-IN",
    nativeName: "ਪੰਜਾਬੀ",
    englishName: "Punjabi",
    scriptFamily: "Noto Sans Gurmukhi",
    googleFont: "Noto+Sans+Gurmukhi:wght@400;500;600;700",
    isIndic: true,
    sampleLine: "ਹਰ ਸਮਝਿਆ ਵਿਚਾਰ ਇੱਕ ਤਾਰਾ ਰੌਸ਼ਨ ਕਰਦਾ ਹੈ।",
  },
  {
    code: "od-IN",
    nativeName: "ଓଡ଼ିଆ",
    englishName: "Odia",
    scriptFamily: "Noto Sans Oriya",
    googleFont: "Noto+Sans+Oriya:wght@400;500;600;700",
    isIndic: true,
    sampleLine: "ଆପଣ ବୁଝିଥିବା ପ୍ରତ୍ୟେକ ଧାରଣା ଗୋଟିଏ ତାରା।",
  },
] as const;

const loadedFonts = new Set<string>();

export function getLanguageOption(code: string): LanguageOption {
  return LANGUAGES.find((lang) => lang.code === code) ?? LANGUAGES[0]!;
}

/**
 * Loads ONLY the selected language's Noto script font on demand and updates
 * document font/script attributes so Indic matras and ascenders never clip.
 */
export function applyLanguageFont(code: string): void {
  if (typeof document === "undefined") return;
  const lang = getLanguageOption(code);
  const root = document.documentElement;
  root.setAttribute("lang", lang.code);
  root.setAttribute("data-script", lang.isIndic ? "indic" : "latin");

  if (!lang.googleFont) {
    root.style.setProperty("--font-script", `"Noto Sans", system-ui, -apple-system, sans-serif`);
    return;
  }

  const href = `https://fonts.googleapis.com/css2?family=${lang.googleFont}&display=swap`;
  if (!loadedFonts.has(href)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.bodhvaniFont = lang.scriptFamily;
    document.head.appendChild(link);
    loadedFonts.add(href);
  }

  root.style.setProperty(
    "--font-script",
    `"${lang.scriptFamily}", "Noto Sans", system-ui, -apple-system, sans-serif`,
  );
}
