import type { LanguageCode } from "@/lib/languages";

export interface ArenaQuoteItem {
  concept: string;
  quote: string;
}

export interface ArenaCopy {
  /* Shared */
  sampleTag: string;
  replay: string;
  skip: string;
  /* Round start */
  roundCode: string;
  roundSub: string;
  topicWords: readonly string[];
  concepts: readonly string[];
  activeConcept: string;
  promptLabel: string;
  promptBody: string;
  beginCue: string;
  /* Voice */
  voiceHeading: string;
  voiceSub: string;
  micStart: string;
  micStop: string;
  signalStart: string;
  signalStop: string;
  micLive: string;
  signalLive: string;
  micIdle: string;
  micDenied: string;
  peakLabel: string;
  levelLabel: string;
  noApiNote: string;
  /* Reward */
  rewardHeading: string;
  xpEarnedLabel: string;
  levelWord: string;
  levelUpTag: string;
  levelUpNext: string;
  toNextLevel: string;
  breakdownAnswers: string;
  breakdownComplete: string;
  breakdownUnderstood: string;
  quotesHeading: string;
  revisitHeading: string;
  revisitConcept: string;
  simulatedAnswer: string;
  quotes: readonly ArenaQuoteItem[];
  badgesHeading: string;
  nextRoundBtn: string;
}

export const ARENA_XP = {
  beforeXp: 340,
  beforeLevel: 2,
  beforeInLevel: 140,
  answersCount: 3,
  answersXp: 30,
  completionXp: 30,
  understoodCount: 2,
  understoodXp: 100,
  earnedXp: 160,
  afterXp: 500,
  afterLevel: 3,
  afterInLevel: 100,
  afterToNext: 100,
} as const;

export const ARENA_BADGES = [
  { code: "FIRST_SESSION", title: "First step", current: 1, target: 1 },
  { code: "STREAK_3", title: "3-day streak", current: 3, target: 3 },
] as const;

const COPY_EN: ArenaCopy = {
  sampleTag: "SAMPLE",
  replay: "Replay",
  skip: "Skip",
  roundCode: "ROUND 02 / 06",
  roundSub: "EXPLAIN IT ALOUD — NO HINTS SCORED",
  topicWords: ["CELLULAR", "RESPIRATION"],
  concepts: ["Glucose", "Oxygen", "Energy"],
  activeConcept: "Glucose",
  promptLabel: "PROMPT",
  promptBody:
    "When a cell runs low on fuel, walk through what happens to glucose once oxygen enters the chain.",
  beginCue: "TAP TO DROP PROMPT",
  voiceHeading: "VOICE INPUT",
  voiceSub: "Local Web Audio meter — zero API calls, zero latency on tap.",
  micStart: "Start mic",
  micStop: "Stop mic",
  signalStart: "Test signal",
  signalStop: "Stop signal",
  micLive: "MIC LIVE",
  signalLive: "TEST SIGNAL",
  micIdle: "STANDBY",
  micDenied: "Microphone access denied. Use Test signal to preview the waveform.",
  peakLabel: "PEAK",
  levelLabel: "RMS",
  noApiNote: "Processed 100% in browser via AudioContext AnalyserNode.",
  rewardHeading: "ROUND CLEARED",
  xpEarnedLabel: "XP EARNED",
  levelWord: "LEVEL",
  levelUpTag: "RANK UP",
  levelUpNext: "200 XP PER LEVEL",
  toNextLevel: "100 XP to Level 4",
  breakdownAnswers: "3 answers",
  breakdownComplete: "Completed",
  breakdownUnderstood: "2 understood",
  quotesHeading: "PROVEN IN YOUR WORDS",
  revisitHeading: "REVISIT",
  revisitConcept: "Carbon dioxide",
  simulatedAnswer: "The cell breaks down glucose with oxygen to release usable energy.",
  quotes: [
    { concept: "Glucose", quote: "breaks down glucose" },
    { concept: "Oxygen", quote: "with oxygen to release usable energy" },
  ],
  badgesHeading: "BADGES UNLOCKED",
  nextRoundBtn: "Next: ATP basics",
};

const COPY_HI: ArenaCopy = {
  sampleTag: "नमूना",
  replay: "फिर चलाएँ",
  skip: "छोड़ें",
  roundCode: "दौर 02 / 06",
  roundSub: "ज़ोर से समझाएँ — तुरंत कोई अंक नहीं",
  topicWords: ["कोशिकीय", "श्वसन"],
  concepts: ["ग्लूकोज़", "ऑक्सीजन", "ऊर्जा"],
  activeConcept: "ग्लूकोज़",
  promptLabel: "प्रश्न",
  promptBody:
    "जब शरीर को ऊर्जा चाहिए, तो ऑक्सीजन की मौजूदगी में कोशिका के अंदर ग्लूकोज़ के साथ क्या होता है?",
  beginCue: "सीधे प्रश्न देखें",
  voiceHeading: "आवाज़ इनपुट",
  voiceSub: "स्थानीय Web Audio मीटर — कोई API कॉल नहीं, तुरंत प्रतिक्रिया।",
  micStart: "माइक शुरू",
  micStop: "माइक रोकें",
  signalStart: "टेस्ट सिग्नल",
  signalStop: "सिग्नल रोकें",
  micLive: "माइक चालू",
  signalLive: "टेस्ट सिग्नल",
  micIdle: "तैयार",
  micDenied: "माइक अनुमति नहीं मिली। वेवफॉर्म देखने के लिए टेस्ट सिग्नल चलाएँ।",
  peakLabel: "पीक",
  levelLabel: "स्तर",
  noApiNote: "पूरी प्रोसेसिंग ब्राउज़र में AudioContext द्वारा।",
  rewardHeading: "दौर पूरा",
  xpEarnedLabel: "अर्जित XP",
  levelWord: "स्तर",
  levelUpTag: "नया स्तर",
  levelUpNext: "हर स्तर 200 XP",
  toNextLevel: "स्तर 4 के लिए 100 XP",
  breakdownAnswers: "3 उत्तर",
  breakdownComplete: "पूर्ण सत्र",
  breakdownUnderstood: "2 समझे",
  quotesHeading: "आपके अपने शब्दों में",
  revisitHeading: "दोहराएँ",
  revisitConcept: "कार्बन डाइऑक्साइड",
  simulatedAnswer: "कोशिका ऑक्सीजन की मदद से ग्लूकोज़ तोड़कर उपयोगी ऊर्जा बनाती है।",
  quotes: [
    { concept: "ग्लूकोज़", quote: "ग्लूकोज़ तोड़कर उपयोगी ऊर्जा बनाती है" },
    { concept: "ऑक्सीजन", quote: "ऑक्सीजन की मदद से ग्लूकोज़" },
  ],
  badgesHeading: "अनलॉक बैज",
  nextRoundBtn: "अगला: ATP मूल",
};

const COPY_TA: ArenaCopy = {
  sampleTag: "மாதிரி",
  replay: "மீண்டும்",
  skip: "தவிர்",
  roundCode: "சுற்று 02 / 06",
  roundSub: "சத்தமாக விளக்கவும் — மதிப்பீடு இறுதியில்",
  topicWords: ["செல்", "சுவாசம்"],
  concepts: ["குளுக்கோஸ்", "ஆக்சிஜன்", "ஆற்றல்"],
  activeConcept: "குளுக்கோஸ்",
  promptLabel: "கேள்வி",
  promptBody:
    "உடலுக்கு ஆற்றல் தேவைப்படும்போது, ஆக்சிஜன் உள்ளே வந்தவுடன் செல்லுக்குள் குளுக்கோஸுக்கு என்ன நடக்கிறது?",
  beginCue: "கேள்வியைத் திற",
  voiceHeading: "குரல் உள்ளீடு",
  voiceSub: "உள்ளூர் Web Audio மீட்டர் — API அழைப்பு இல்லை.",
  micStart: "மைக் தொடங்கு",
  micStop: "மைக் நிறுத்து",
  signalStart: "சோதனை சிக்னல்",
  signalStop: "சிக்னல் நிறுத்து",
  micLive: "மைக் நேரலை",
  signalLive: "சோதனை சிக்னல்",
  micIdle: "தயார்",
  micDenied: "மைக் அனுமதி மறுக்கப்பட்டது. சோதனை சிக்னலைப் பயன்படுத்தவும்.",
  peakLabel: "உச்சம்",
  levelLabel: "அளவு",
  noApiNote: "உலாவியில் AudioContext மூலம் மட்டுமே இயங்குகிறது.",
  rewardHeading: "சுற்று நிறைவு",
  xpEarnedLabel: "பெற்ற XP",
  levelWord: "நிலை",
  levelUpTag: "நிலை உயர்வு",
  levelUpNext: "ஒவ்வொரு நிலைக்கும் 200 XP",
  toNextLevel: "நிலை 4க்கு 100 XP",
  breakdownAnswers: "3 பதில்கள்",
  breakdownComplete: "நிறைவு",
  breakdownUnderstood: "2 புரிந்தவை",
  quotesHeading: "உங்கள் வார்த்தைகளில்",
  revisitHeading: "திருத்து",
  revisitConcept: "கார்பன் டை ஆக்சைடு",
  simulatedAnswer: "ஆக்சிஜன் உதவியுடன் செல் குளுக்கோஸை உடைத்து ஆற்றலை வெளியிடுகிறது.",
  quotes: [
    { concept: "குளுக்கோஸ்", quote: "செல் குளுக்கோஸை உடைத்து ஆற்றலை வெளியிடுகிறது" },
    { concept: "ஆக்சிஜன்", quote: "ஆக்சிஜன் உதவியுடன் செல்" },
  ],
  badgesHeading: "திறந்த பேட்ஜ்கள்",
  nextRoundBtn: "அடுத்து: ATP அடிப்படை",
};

const COPY_OD: ArenaCopy = {
  sampleTag: "ନମୁନା",
  replay: "ପୁଣି ଦେଖନ୍ତୁ",
  skip: "ଛାଡ଼ନ୍ତୁ",
  roundCode: "ପାଳି 02 / 06",
  roundSub: "ଜୋରରେ ବୁଝାନ୍ତୁ — ମୂଲ୍ୟାଙ୍କନ ଶେଷରେ",
  topicWords: ["କୋଷୀୟ", "ଶ୍ୱସନ"],
  concepts: ["ଗ୍ଲୁକୋଜ୍", "ଅମ୍ଳଜାନ", "ଶକ୍ତି"],
  activeConcept: "ଗ୍ଲୁକୋଜ୍",
  promptLabel: "ପ୍ରଶ୍ନ",
  promptBody:
    "ଶରୀରକୁ ଶକ୍ତି ଦରକାର ହେଲେ, ଅମ୍ଳଜାନ ଉପସ୍ଥିତିରେ କୋଷ ଭିତରେ ଗ୍ଲୁକୋଜ୍ ସହିତ କଣ ଘଟେ?",
  beginCue: "ପ୍ରଶ୍ନ ଦେଖନ୍ତୁ",
  voiceHeading: "ସ୍ୱର ଇନପୁଟ୍",
  voiceSub: "ସ୍ଥାନୀୟ Web Audio ମିଟର୍ — କୌଣସି API କଲ୍ ନାହିଁ।",
  micStart: "ମାଇକ୍ ଆରମ୍ଭ",
  micStop: "ମାଇକ୍ ବନ୍ଦ",
  signalStart: "ଟେଷ୍ଟ ସିଗନାଲ୍",
  signalStop: "ସିଗନାଲ୍ ବନ୍ଦ",
  micLive: "ମାଇକ୍ ଚାଲୁ",
  signalLive: "ଟେଷ୍ଟ ସିଗନାଲ୍",
  micIdle: "ପ୍ରସ୍ତୁତ",
  micDenied: "ମାଇକ୍ ଅନୁମତି ମିଳିଲା ନାହିଁ। ଟେଷ୍ଟ ସିଗନାଲ୍ ଚଲାନ୍ତୁ।",
  peakLabel: "ପିକ୍",
  levelLabel: "ସ୍ତର",
  noApiNote: "AudioContext ଦ୍ୱାରା ସମ୍ପୂର୍ଣ୍ଣ ବ୍ରାଉଜରରେ ଚାଲେ।",
  rewardHeading: "ପାଳି ସମ୍ପୂର୍ଣ୍ଣ",
  xpEarnedLabel: "ମିଳିଥିବା XP",
  levelWord: "ସ୍ତର",
  levelUpTag: "ନୂଆ ସ୍ତର",
  levelUpNext: "ପ୍ରତି ସ୍ତର 200 XP",
  toNextLevel: "ସ୍ତର 4 ପାଇଁ 100 XP",
  breakdownAnswers: "3 ଉତ୍ତର",
  breakdownComplete: "ସମ୍ପୂର୍ଣ୍ଣ",
  breakdownUnderstood: "2 ବୁଝିଲେ",
  quotesHeading: "ଆପଣଙ୍କ ନିଜ ଶବ୍ଦରେ",
  revisitHeading: "ଦୋହରାନ୍ତୁ",
  revisitConcept: "ଅଙ୍ଗାରକାମ୍ଳ",
  simulatedAnswer: "କୋଷ ଅମ୍ଳଜାନ ସାହାଯ୍ୟରେ ଗ୍ଲୁକୋଜ୍ ଭାଙ୍ଗି ଶକ୍ତି ବାହାର କରେ।",
  quotes: [
    { concept: "ଗ୍ଲୁକୋଜ୍", quote: "ଗ୍ଲୁକୋଜ୍ ଭାଙ୍ଗି ଶକ୍ତି ବାହାର କରେ" },
    { concept: "ଅମ୍ଳଜାନ", quote: "ଅମ୍ଳଜାନ ସାହାଯ୍ୟରେ ଗ୍ଲୁକୋଜ୍" },
  ],
  badgesHeading: "ମିଳିଥିବା ବ୍ୟାଜ୍",
  nextRoundBtn: "ପରବର୍ତ୍ତୀ: ATP ମୂଳ",
};

export function getArenaCopy(lang: LanguageCode): ArenaCopy {
  if (lang === "hi-IN") return COPY_HI;
  if (lang === "ta-IN") return COPY_TA;
  if (lang === "od-IN") return COPY_OD;
  return COPY_EN;
}
