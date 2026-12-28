import type { LanguageCode } from "@/lib/languages";

export interface MockPathNode {
  id: string;
  kind: "completed" | "current" | "revise" | "locked";
  label?: string;
  sublabel?: string;
  offsetX: number;
}

export interface MockBadge {
  code:
    | "FIRST_SESSION"
    | "SESSIONS_10"
    | "STREAK_3"
    | "STREAK_7"
    | "MASTER"
    | "EXPLORER"
    | "POLYGLOT"
    | "CURIOUS";
  title: string;
  current: number;
  target: number;
  unlocked: boolean;
}

export interface GameMockupCopy {
  sampleBanner: string;
  /* Home */
  streakLabel: string;
  levelLabel: string;
  xpToNext: string;
  startBtn: string;
  revisionQuestTitle: string;
  revisionQuestMeta: string;
  revisionQuestAction: string;
  pathTitle: string;
  doneTag: string;
  dueTag: string;
  nextTag: string;
  navHome: string;
  navRevise: string;
  navTeach: string;
  navMe: string;
  /* Real-data-backed path labels */
  completedSessionTitle: string;
  completedConceptSub: string;
  dueReviewConcept: string;
  nextTopicTitle: string;
  nextTopicSub: string;
  /* Interview */
  exitLabel: string;
  finishLabel: string;
  finishHint: string;
  finishDialogTitle: string;
  finishDialogBody: string;
  keepGoingLabel: string;
  sendLabel: string;
  youLabel: string;
  hintLabel: string;
  stopRecordingLabel: string;
  bossRoundTag: string;
  turnText: string;
  interviewConcepts: readonly string[];
  activeConcept: string;
  question: string;
  simulatedAnswer: string;
  hintReply: string;
  dontKnowReply: string;
  hintBtn: string;
  dontKnowBtn: string;
  typeInsteadBtn: string;
  closeTextBtn: string;
  typePlaceholder: string;
  micIdle: string;
  micListening: string;
  micProcessing: string;
  /* Reward */
  rewardTitle: string;
  levelUpTitle: string;
  skipLabel: string;
  replayLabel: string;
  afterXpToNext: string;
  xpAnswersLabel: string;
  xpCompleteLabel: string;
  xpUnderstoodLabel: string;
  understoodHeading: string;
  reviewLaterHeading: string;
  evidenceItems: readonly { concept: string; quote: string }[];
  reviewLaterConcept: string;
  badgesHeading: string;
  nextActionBtn: string;
}

export const REAL_XP_DEMO = {
  beforeXp: 340,
  beforeLevel: 2,
  beforeInLevel: 140,
  answersCount: 3,
  answersXp: 30, // 3 * 10
  completionXp: 30, // +30 per COMPLETED session
  understoodCount: 2,
  understoodXp: 100, // 2 * 50
  earnedXp: 160, // 30 + 30 + 100
  afterXp: 500, // 340 + 160
  afterLevel: 3, // floor(500/200) + 1 = 3
  afterInLevel: 100, // 500 % 200 = 100
  afterToNext: 100, // 200 - 100 = 100
  streak: 3,
} as const;

/**
 * ONLY the 8 real badge codes & titles from backend ProgressService.java.
 */
export const REAL_BADGES_DEMO: readonly MockBadge[] = [
  { code: "FIRST_SESSION", title: "First step", current: 1, target: 1, unlocked: true },
  { code: "STREAK_3", title: "3-day streak", current: 3, target: 3, unlocked: true },
  { code: "SESSIONS_10", title: "Regular learner", current: 2, target: 10, unlocked: false },
  { code: "EXPLORER", title: "Explorer: 5 topics", current: 2, target: 5, unlocked: false },
  { code: "POLYGLOT", title: "3 languages", current: 2, target: 3, unlocked: false },
  { code: "CURIOUS", title: "50 answers", current: 14, target: 50, unlocked: false },
  { code: "STREAK_7", title: "Week warrior", current: 3, target: 7, unlocked: false },
  { code: "MASTER", title: "Topic master", current: 0, target: 1, unlocked: false },
];

/**
 * Every item in `evidenceItems[].quote` is an EXACT verbatim substring of
 * `simulatedAnswer` in its own language (matching backend ReportService.java).
 */
const COPY_EN: GameMockupCopy = {
  sampleBanner: "Sample data",
  streakLabel: "3-day streak",
  levelLabel: "Level",
  xpToNext: "60 XP to Level 3",
  startBtn: "Start",
  revisionQuestTitle: "Today's revision",
  revisionQuestMeta: "1 concept due (Day 1)",
  revisionQuestAction: "Revise",
  pathTitle: "Your path",
  doneTag: "Done",
  dueTag: "Due",
  nextTag: "Next",
  navHome: "Home",
  navRevise: "Revise",
  navTeach: "Teach",
  navMe: "Me",
  completedSessionTitle: "Photosynthesis",
  completedConceptSub: "Past session",
  dueReviewConcept: "Stomata",
  nextTopicTitle: "Cellular respiration",
  nextTopicSub: "Suggested next",
  exitLabel: "Exit",
  finishLabel: "Finish",
  finishHint: "Answer once to unlock Finish",
  finishDialogTitle: "Finish this session?",
  finishDialogBody: "See your reward summary with XP earned from the real rules.",
  keepGoingLabel: "Keep going",
  sendLabel: "Send",
  youLabel: "You",
  hintLabel: "Hint",
  stopRecordingLabel: "Stop recording",
  bossRoundTag: "Round",
  turnText: "1 / 6",
  interviewConcepts: ["Glucose", "Oxygen", "Energy"],
  activeConcept: "Glucose",
  question:
    "When your body needs energy from food, what happens to glucose inside a cell?",
  simulatedAnswer: "The cell breaks down glucose with oxygen to release usable energy.",
  hintReply: "Think about what fuel you eat and what gas you breathe in.",
  dontKnowReply: "No problem. Cells use oxygen to break glucose down and release usable energy.",
  hintBtn: "Hint",
  dontKnowBtn: "Not sure yet",
  typeInsteadBtn: "Type instead",
  closeTextBtn: "Hide text",
  typePlaceholder: "Write your answer",
  micIdle: "Tap to speak",
  micListening: "Listening — tap to stop",
  micProcessing: "Transcribing",
  rewardTitle: "Session complete",
  levelUpTitle: "Level 3 reached",
  skipLabel: "Skip",
  replayLabel: "Replay",
  afterXpToNext: "100 XP to Level 4",
  xpAnswersLabel: "3 answers",
  xpCompleteLabel: "Completed",
  xpUnderstoodLabel: "2 understood",
  understoodHeading: "In your own words",
  reviewLaterHeading: "To revisit later",
  evidenceItems: [
    {
      concept: "Glucose",
      quote: "breaks down glucose",
    },
    {
      concept: "Oxygen",
      quote: "with oxygen to release usable energy",
    },
  ],
  reviewLaterConcept: "Carbon dioxide",
  badgesHeading: "Unlocked badges",
  nextActionBtn: "Start ATP basics",
};

const COPY_HI: GameMockupCopy = {
  sampleBanner: "नमूना डेटा",
  streakLabel: "3 दिन की लय",
  levelLabel: "स्तर",
  xpToNext: "स्तर 3 के लिए 60 XP",
  startBtn: "शुरू करें",
  revisionQuestTitle: "आज का दोहराव",
  revisionQuestMeta: "1 विषय बाकी (दिन 1)",
  revisionQuestAction: "दोहराएँ",
  pathTitle: "आपका रास्ता",
  doneTag: "पूर्ण",
  dueTag: "बाकी",
  nextTag: "अगला",
  navHome: "होम",
  navRevise: "दोहराएँ",
  navTeach: "सिखाएँ",
  navMe: "मैं",
  completedSessionTitle: "प्रकाश संश्लेषण",
  completedConceptSub: "पिछला सत्र",
  dueReviewConcept: "रंध्र",
  nextTopicTitle: "कोशिकीय श्वसन",
  nextTopicSub: "अगला सुझाव",
  exitLabel: "बाहर",
  finishLabel: "समाप्त",
  finishHint: "समाप्त के लिए 1 उत्तर दें",
  finishDialogTitle: "यह सत्र समाप्त करें?",
  finishDialogBody: "अपने XP और समझे गए विषय का सारांश देखें।",
  keepGoingLabel: "जारी रखें",
  sendLabel: "भेजें",
  youLabel: "आप",
  hintLabel: "संकेत",
  stopRecordingLabel: "रिकॉर्डिंग रोकें",
  bossRoundTag: "दौर",
  turnText: "1 / 6",
  interviewConcepts: ["ग्लूकोज़", "ऑक्सीजन", "ऊर्जा"],
  activeConcept: "ग्लूकोज़",
  question:
    "जब शरीर को भोजन से ऊर्जा चाहिए, तो कोशिका के अंदर ग्लूकोज़ के साथ क्या होता है?",
  simulatedAnswer: "कोशिका ऑक्सीजन की मदद से ग्लूकोज़ तोड़कर उपयोगी ऊर्जा बनाती है।",
  hintReply: "भोजन से मिलने वाले ईंधन और साँस की हवा के बारे में सोचें।",
  dontKnowReply: "कोई बात नहीं। कोशिकाएँ ऑक्सीजन से ग्लूकोज़ तोड़कर उपयोगी ऊर्जा निकालती हैं।",
  hintBtn: "संकेत",
  dontKnowBtn: "अभी पता नहीं",
  typeInsteadBtn: "लिखकर बताएँ",
  closeTextBtn: "बंद करें",
  typePlaceholder: "अपना उत्तर लिखें",
  micIdle: "बोलने को दबाएँ",
  micListening: "सुन रहे हैं — रोकने को दबाएँ",
  micProcessing: "लिखा जा रहा है",
  rewardTitle: "सत्र पूरा हुआ",
  levelUpTitle: "स्तर 3 पूरा",
  skipLabel: "छोड़ें",
  replayLabel: "फिर देखें",
  afterXpToNext: "स्तर 4 के लिए 100 XP",
  xpAnswersLabel: "3 उत्तर",
  xpCompleteLabel: "पूर्ण सत्र",
  xpUnderstoodLabel: "2 समझे",
  understoodHeading: "आपके अपने शब्दों में",
  reviewLaterHeading: "बाद में दोहराएँ",
  evidenceItems: [
    {
      concept: "ग्लूकोज़",
      quote: "ग्लूकोज़ तोड़कर उपयोगी ऊर्जा बनाती है",
    },
    {
      concept: "ऑक्सीजन",
      quote: "ऑक्सीजन की मदद से ग्लूकोज़",
    },
  ],
  reviewLaterConcept: "कार्बन डाइऑक्साइड",
  badgesHeading: "अनलॉक बैज",
  nextActionBtn: "ATP की शुरुआत करें",
};

const COPY_TA: GameMockupCopy = {
  sampleBanner: "மாதிரி தரவு",
  streakLabel: "3 நாள் தொடர்",
  levelLabel: "நிலை",
  xpToNext: "நிலை 3க்கு 60 XP",
  startBtn: "தொடங்கு",
  revisionQuestTitle: "இன்றைய திருத்தம்",
  revisionQuestMeta: "1 கருத்து நிலுவை (நாள் 1)",
  revisionQuestAction: "திருத்து",
  pathTitle: "உங்கள் பாதை",
  doneTag: "முடிந்தது",
  dueTag: "நிலுவை",
  nextTag: "அடுத்து",
  navHome: "முகப்பு",
  navRevise: "திருத்து",
  navTeach: "கற்பி",
  navMe: "நான்",
  completedSessionTitle: "ஒளிச்சேர்க்கை",
  completedConceptSub: "கடந்த அமர்வு",
  dueReviewConcept: "இலைத்துளை",
  nextTopicTitle: "செல் சுவாசம்",
  nextTopicSub: "அடுத்த பரிந்துரை",
  exitLabel: "வெளியேறு",
  finishLabel: "முடி",
  finishHint: "முடிக்க 1 பதில் அளிக்கவும்",
  finishDialogTitle: "இந்த அமர்வை முடிக்கவா?",
  finishDialogBody: "உங்கள் XP மற்றும் புரிந்த கருத்துகளின் சுருக்கத்தைப் பாருங்கள்.",
  keepGoingLabel: "தொடர்",
  sendLabel: "அனுப்பு",
  youLabel: "நீங்கள்",
  hintLabel: "குறிப்பு",
  stopRecordingLabel: "பதிவை நிறுத்து",
  bossRoundTag: "சுற்று",
  turnText: "1 / 6",
  interviewConcepts: ["குளுக்கோஸ்", "ஆக்சிஜன்", "ஆற்றல்"],
  activeConcept: "குளுக்கோஸ்",
  question:
    "உடலுக்கு உணவிலிருந்து ஆற்றல் தேவைப்படும்போது, செல்லுக்குள் குளுக்கோஸுக்கு என்ன நடக்கிறது?",
  simulatedAnswer: "ஆக்சிஜன் உதவியுடன் செல் குளுக்கோஸை உடைத்து ஆற்றலை வெளியிடுகிறது.",
  hintReply: "நாம் உண்ணும் உணவையும் சுவாசிக்கும் காற்றையும் நினைத்துப் பாருங்கள்.",
  dontKnowReply: "பரவாயில்லை. செல்கள் ஆக்சிஜனால் குளுக்கோஸை உடைத்து ஆற்றலைப் பெறுகின்றன.",
  hintBtn: "குறிப்பு",
  dontKnowBtn: "இன்னும் தெரியாது",
  typeInsteadBtn: "தட்டச்சு செய்",
  closeTextBtn: "மூடு",
  typePlaceholder: "உங்கள் பதிலை எழுதுங்கள்",
  micIdle: "பேச தட்டவும்",
  micListening: "கேட்கிறது — நிறுத்த தட்டவும்",
  micProcessing: "எழுத்துருவாக்கம்",
  rewardTitle: "அமர்வு முடிந்தது",
  levelUpTitle: "நிலை 3 அடைந்தீர்கள்",
  skipLabel: "தவிர்",
  replayLabel: "மீண்டும்",
  afterXpToNext: "நிலை 4க்கு 100 XP",
  xpAnswersLabel: "3 பதில்கள்",
  xpCompleteLabel: "நிறைவு",
  xpUnderstoodLabel: "2 புரிந்தவை",
  understoodHeading: "உங்கள் சொந்த வார்த்தைகளில்",
  reviewLaterHeading: "பின்னர் திருத்த",
  evidenceItems: [
    {
      concept: "குளுக்கோஸ்",
      quote: "செல் குளுக்கோஸை உடைத்து ஆற்றலை வெளியிடுகிறது",
    },
    {
      concept: "ஆக்சிஜன்",
      quote: "ஆக்சிஜன் உதவியுடன் செல்",
    },
  ],
  reviewLaterConcept: "கார்பன் டை ஆக்சைடு",
  badgesHeading: "திறக்கப்பட்ட பேட்ஜ்கள்",
  nextActionBtn: "ATP அடிப்படை தொடங்கு",
};

const COPY_OD: GameMockupCopy = {
  sampleBanner: "ନମୁନା ତଥ୍ୟ",
  streakLabel: "3 ଦିନର ଧାରା",
  levelLabel: "ସ୍ତର",
  xpToNext: "ସ୍ତର 3 ପାଇଁ 60 XP",
  startBtn: "ଆରମ୍ଭ କରନ୍ତୁ",
  revisionQuestTitle: "ଆଜିର ପୁନରାବୃତ୍ତି",
  revisionQuestMeta: "1 ବିଷୟ ବାକି (ଦିନ 1)",
  revisionQuestAction: "ପୁନରାବୃତ୍ତି",
  pathTitle: "ଆପଣଙ୍କ ପଥ",
  doneTag: "ସମ୍ପୂର୍ଣ୍ଣ",
  dueTag: "ବାକି",
  nextTag: "ପରବର୍ତ୍ତୀ",
  navHome: "ହୋମ୍",
  navRevise: "ଦୋହରାନ୍ତୁ",
  navTeach: "ଶିଖାନ୍ତୁ",
  navMe: "ମୁଁ",
  completedSessionTitle: "ଆଲୋକ ସଂଶ୍ଳେଷଣ",
  completedConceptSub: "ପୂର୍ବ ଅଧିବେଶନ",
  dueReviewConcept: "ରନ୍ଧ୍ର",
  nextTopicTitle: "କୋଷୀୟ ଶ୍ୱସନ",
  nextTopicSub: "ପରବର୍ତ୍ତୀ ପରାମର୍ଶ",
  exitLabel: "ବାହାର",
  finishLabel: "ସମାପ୍ତ",
  finishHint: "ସମାପ୍ତ ପାଇଁ 1 ଉତ୍ତର ଦିଅନ୍ତୁ",
  finishDialogTitle: "ଏହି ଅଧିବେଶନ ସମାପ୍ତ କରିବେ କି?",
  finishDialogBody: "ଆପଣଙ୍କ XP ଏବଂ ବୁଝିଥିବା ବିଷୟର ସାରାଂଶ ଦେଖନ୍ତୁ।",
  keepGoingLabel: "ଚାଲୁ ରଖନ୍ତୁ",
  sendLabel: "ପଠାନ୍ତୁ",
  youLabel: "ଆପଣ",
  hintLabel: "ସୂଚନା",
  stopRecordingLabel: "ରେକର୍ଡିଂ ବନ୍ଦ କରନ୍ତୁ",
  bossRoundTag: "ପାଳି",
  turnText: "1 / 6",
  interviewConcepts: ["ଗ୍ଲୁକୋଜ୍", "ଅମ୍ଳଜାନ", "ଶକ୍ତି"],
  activeConcept: "ଗ୍ଲୁକୋଜ୍",
  question:
    "ଶରୀରକୁ ଖାଦ୍ୟରୁ ଶକ୍ତି ଦରକାର ହେଲେ, କୋଷ ଭିତରେ ଗ୍ଲୁକୋଜ୍ ସହିତ କଣ ଘଟେ?",
  simulatedAnswer: "କୋଷ ଅମ୍ଳଜାନ ସାହାଯ୍ୟରେ ଗ୍ଲୁକୋଜ୍ ଭାଙ୍ଗି ଶକ୍ତି ବାହାର କରେ।",
  hintReply: "ଆମେ ଖାଉଥିବା ଖାଦ୍ୟ ଏବଂ ଶ୍ୱାସରେ ନେଉଥିବା ବାୟୁ ବିଷୟରେ ଭାବନ୍ତୁ।",
  dontKnowReply: "କିଛି ଅସୁବିଧା ନାହିଁ। କୋଷଗୁଡ଼ିକ ଅମ୍ଳଜାନରେ ଗ୍ଲୁକୋଜ୍ ଭାଙ୍ଗି ଶକ୍ତି ପାଆନ୍ତି।",
  hintBtn: "ସୂଚନା",
  dontKnowBtn: "ଏବେ ଜାଣିନାହିଁ",
  typeInsteadBtn: "ଲେଖି ଜଣାନ୍ତୁ",
  closeTextBtn: "ବନ୍ଦ କରନ୍ତୁ",
  typePlaceholder: "ଆପଣଙ୍କ ଉତ୍ତର ଲେଖନ୍ତୁ",
  micIdle: "କହିବାକୁ ଟାପ୍ କରନ୍ତୁ",
  micListening: "ଶୁଣୁଛି — ବନ୍ଦ କରିବାକୁ ଟାପ୍",
  micProcessing: "ଲେଖାଯାଉଛି",
  rewardTitle: "ଅଧିବେଶନ ସମ୍ପୂର୍ଣ୍ଣ",
  levelUpTitle: "ସ୍ତର 3 ହେଲା",
  skipLabel: "ଛାଡ଼ନ୍ତୁ",
  replayLabel: "ପୁଣି ଦେଖନ୍ତୁ",
  afterXpToNext: "ସ୍ତର 4 ପାଇଁ 100 XP",
  xpAnswersLabel: "3 ଉତ୍ତର",
  xpCompleteLabel: "ସମ୍ପୂର୍ଣ୍ଣ",
  xpUnderstoodLabel: "2 ବୁଝିଲେ",
  understoodHeading: "ଆପଣଙ୍କ ନିଜ ଶବ୍ଦରେ",
  reviewLaterHeading: "ପରେ ଦୋହରାନ୍ତୁ",
  evidenceItems: [
    {
      concept: "ଗ୍ଲୁକୋଜ୍",
      quote: "ଗ୍ଲୁକୋଜ୍ ଭାଙ୍ଗି ଶକ୍ତି ବାହାର କରେ",
    },
    {
      concept: "ଅମ୍ଳଜାନ",
      quote: "ଅମ୍ଳଜାନ ସାହାଯ୍ୟରେ ଗ୍ଲୁକୋଜ୍",
    },
  ],
  reviewLaterConcept: "ଅଙ୍ଗାରକାମ୍ଳ",
  badgesHeading: "ମିଳିଥିବା ବ୍ୟାଜ୍",
  nextActionBtn: "ATP ମୂଳତତ୍ତ୍ୱ ଆରମ୍ଭ",
};

export function getGameMockupCopy(lang: LanguageCode): GameMockupCopy {
  if (lang === "hi-IN") return COPY_HI;
  if (lang === "ta-IN") return COPY_TA;
  if (lang === "od-IN") return COPY_OD;
  return COPY_EN;
}

/**
 * Builds the winding path strictly from backend-available data:
 * completed session + due review + report.nextTopic + unnamed locked future nodes.
 */
export function buildHomePath(copy: GameMockupCopy): MockPathNode[] {
  return [
    {
      id: "past-1",
      kind: "completed",
      label: copy.completedSessionTitle,
      sublabel: copy.completedConceptSub,
      offsetX: -36,
    },
    {
      id: "due-1",
      kind: "revise",
      label: copy.dueReviewConcept,
      sublabel: copy.dueTag,
      offsetX: 40,
    },
    {
      id: "next-topic",
      kind: "current",
      label: copy.nextTopicTitle,
      sublabel: copy.nextTopicSub,
      offsetX: -28,
    },
    {
      id: "lock-1",
      kind: "locked",
      offsetX: 38,
    },
    {
      id: "lock-2",
      kind: "locked",
      offsetX: -12,
    },
  ];
}
