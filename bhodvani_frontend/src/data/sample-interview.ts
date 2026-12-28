import type { LanguageCode } from "@/lib/languages";

export interface SampleInterviewCopy {
  sampleNotice: string;
  topic: string;
  concepts: readonly string[];
  activeConcept: string;
  turnLabel: string;
  tutorLabel: string;
  learnerLabel: string;
  question: string;
  heardPrefix: string;
  heardPhrase: string;
  heardSuffix: string;
  hintText: string;
  dontKnowText: string;
  simulatedTranscript: string;
  exitLabel: string;
  finishLabel: string;
  hintLabel: string;
  dontKnowLabel: string;
  typeInsteadLabel: string;
  hideKeyboardLabel: string;
  tapToSpeakLabel: string;
  listeningLabel: string;
  transcribingLabel: string;
  micErrorLabel: string;
  placeholder: string;
  sendLabel: string;
}

const ENGLISH_SAMPLE: SampleInterviewCopy = {
  sampleNotice: "Sample transcript",
  topic: "Photosynthesis",
  concepts: ["Sunlight", "Chlorophyll", "Water", "Oxygen"],
  activeConcept: "Chlorophyll",
  turnLabel: "Turn 2 of 6",
  tutorLabel: "Tutor",
  learnerLabel: "You",
  question:
    "You mentioned leaves absorb sunlight. What gives a leaf its green colour, and which colours of light does it actually use?",
  heardPrefix: "It is ",
  heardPhrase: "chlorophyll inside the leaf that reflects green light",
  heardSuffix: " and takes in red and blue light to start making food.",
  hintText: "Think about what happens to light that is reflected versus absorbed.",
  dontKnowText: "That is okay. Chlorophyll acts like a pigment that traps red and blue light and bounces green back to your eyes.",
  simulatedTranscript: "So the green we see is the light the leaf does not absorb.",
  exitLabel: "Exit",
  finishLabel: "Finish",
  hintLabel: "Hint",
  dontKnowLabel: "Not sure yet",
  typeInsteadLabel: "Type instead",
  hideKeyboardLabel: "Close text",
  tapToSpeakLabel: "Tap to speak",
  listeningLabel: "Listening",
  transcribingLabel: "Transcribing",
  micErrorLabel: "Mic unavailable. Type instead.",
  placeholder: "Write or edit your answer",
  sendLabel: "Send",
};

const HINDI_SAMPLE: SampleInterviewCopy = {
  sampleNotice: "नमूना प्रतिलेख",
  topic: "प्रकाश संश्लेषण",
  concepts: ["धूप", "क्लोरोफिल", "पानी", "ऑक्सीजन"],
  activeConcept: "क्लोरोफिल",
  turnLabel: "प्रश्न 2 / 6",
  tutorLabel: "शिक्षक",
  learnerLabel: "आप",
  question:
    "आपने बताया कि पत्तियाँ धूप सोखती हैं। पत्तियाँ हरी क्यों दिखती हैं और वे रोशनी के किन रंगों का इस्तेमाल करती हैं?",
  heardPrefix: "पत्ती के अंदर मौजूद ",
  heardPhrase: "क्लोरोफिल हरी रोशनी को वापस लौटाता है",
  heardSuffix: " और लाल व नीली रोशनी को भोजन बनाने के लिए सोख लेता है।",
  hintText: "जो रंग वापस लौटता है और जो सोखा जाता है, उसके अंतर के बारे में सोचें।",
  dontKnowText: "कोई बात नहीं। क्लोरोफिल लाल और नीली रोशनी सोखता है, इसलिए हमें पत्तियाँ हरी दिखाई देती हैं।",
  simulatedTranscript: "मतलब जो हरा रंग हम देखते हैं, उसे पत्ती सोखती नहीं है।",
  exitLabel: "बाहर",
  finishLabel: "समाप्त",
  hintLabel: "संकेत",
  dontKnowLabel: "अभी पता नहीं",
  typeInsteadLabel: "लिखकर बताएँ",
  hideKeyboardLabel: "लिखना बंद करें",
  tapToSpeakLabel: "बोलने के लिए दबाएँ",
  listeningLabel: "सुन रहे हैं",
  transcribingLabel: "लिखा जा रहा है",
  micErrorLabel: "माइक उपलब्ध नहीं है। लिखकर बताएँ।",
  placeholder: "अपना उत्तर लिखें या बदलें",
  sendLabel: "भेजें",
};

const TAMIL_SAMPLE: SampleInterviewCopy = {
  sampleNotice: "மாதிரி உரையாடல்",
  topic: "ஒளிச்சேர்க்கை",
  concepts: ["சூரிய ஒளி", "பச்சையம்", "நீர்", "ஆக்சிஜன்"],
  activeConcept: "பச்சையம்",
  turnLabel: "சுற்று 2 / 6",
  tutorLabel: "ஆசிரியர்",
  learnerLabel: "நீங்கள்",
  question:
    "இலைகள் சூரிய ஒளியை உறிஞ்சுகின்றன என்றீர்கள். இலை பச்சையாகத் தெரிவதற்குக் காரணம் என்ன, அது எந்த நிறங்களைப் பயன்படுத்துகிறது?",
  heardPrefix: "இலையில் உள்ள ",
  heardPhrase: "பச்சையம் பச்சை ஒளியை பிரதிபலிக்கிறது",
  heardSuffix: " மேலும் சிவப்பு மற்றும் நீல ஒளியை உணவு தயாரிக்க உறிஞ்சுகிறது.",
  hintText: "பிரதிபலிக்கப்படும் ஒளிக்கும் உறிஞ்சப்படும் ஒளிக்கும் உள்ள வேறுபாட்டை யோசியுங்கள்.",
  dontKnowText: "பரவாயில்லை. பச்சையம் சிவப்பு, நீல ஒளியை உறிஞ்சி பச்சை ஒளியை மட்டும் திருப்பி அனுப்புகிறது.",
  simulatedTranscript: "அப்படியானால் நாம் பார்க்கும் பச்சை நிறத்தை இலை உறிஞ்சவில்லை.",
  exitLabel: "வெளியேறு",
  finishLabel: "முடி",
  hintLabel: "குறிப்பு",
  dontKnowLabel: "இன்னும் தெரியாது",
  typeInsteadLabel: "தட்டச்சு செய்",
  hideKeyboardLabel: "மூடு",
  tapToSpeakLabel: "பேச தட்டவும்",
  listeningLabel: "கேட்கிறது",
  transcribingLabel: "எழுத்துருவாக்கம்",
  micErrorLabel: "மைக் இல்லை. தட்டச்சு செய்யவும்.",
  placeholder: "உங்கள் பதிலை எழுதுங்கள்",
  sendLabel: "அனுப்பு",
};

const ODIA_SAMPLE: SampleInterviewCopy = {
  sampleNotice: "ନମୁନା ପ୍ରତିଲିପି",
  topic: "ଆଲୋକ ସଂଶ୍ଳେଷଣ",
  concepts: ["ସୂର୍ଯ୍ୟାଲୋକ", "କ୍ଲୋରୋଫିଲ୍", "ଜଳ", "ଅମ୍ଳଜାନ"],
  activeConcept: "କ୍ଲୋରୋଫିଲ୍",
  turnLabel: "ପାଳି 2 / 6",
  tutorLabel: "ଶିକ୍ଷକ",
  learnerLabel: "ଆପଣ",
  question:
    "ଆପଣ କହିଲେ ପତ୍ର ସୂର୍ଯ୍ୟାଲୋକ ଶୋଷିଥାଏ। ପତ୍ର ସବୁଜ କାହିଁକି ଦେଖାଯାଏ ଏବଂ ଏହା କେଉଁ ରଙ୍ଗର ଆଲୋକ ବ୍ୟବହାର କରେ?",
  heardPrefix: "ପତ୍ର ଭିତରେ ଥିବା ",
  heardPhrase: "କ୍ଲୋରୋଫିଲ୍ ସବୁଜ ଆଲୋକକୁ ଫେରାଇ ଦିଏ",
  heardSuffix: " ଏବଂ ଖାଦ୍ୟ ତିଆରି ପାଇଁ ଲାଲ୍ ଓ ନୀଳ ଆଲୋକ ଶୋଷିଥାଏ।",
  hintText: "ଫେରିଆସୁଥିବା ଆଲୋକ ଏବଂ ଶୋଷିତ ଆଲୋକ ମଧ୍ୟରେ ପାର୍ଥକ୍ୟ ଭାବନ୍ତୁ।",
  dontKnowText: "କିଛି ଅସୁବିଧା ନାହିଁ। କ୍ଲୋରୋଫିଲ୍ ଲାଲ୍ ଓ ନୀଳ ଆଲୋକ ଶୋଷି ସବୁଜ ରଙ୍ଗକୁ ଆମ ଆଖିକୁ ଫେରାଏ।",
  simulatedTranscript: "ଅର୍ଥାତ୍ ଆମେ ଦେଖୁଥିବା ସବୁଜ ରଙ୍ଗକୁ ପତ୍ର ଶୋଷି ନ ଥାଏ।",
  exitLabel: "ବାହାର",
  finishLabel: "ସମାପ୍ତ",
  hintLabel: "ସୂଚନା",
  dontKnowLabel: "ଏବେ ଜାଣିନାହିଁ",
  typeInsteadLabel: "ଲେଖି ଜଣାନ୍ତୁ",
  hideKeyboardLabel: "ବନ୍ଦ କରନ୍ତୁ",
  tapToSpeakLabel: "କହିବାକୁ ଟାପ୍ କରନ୍ତୁ",
  listeningLabel: "ଶୁଣୁଛି",
  transcribingLabel: "ଲେଖାଯାଉଛି",
  micErrorLabel: "ମାଇକ୍ ନାହିଁ। ଲେଖି ଜଣାନ୍ତୁ।",
  placeholder: "ଆପଣଙ୍କ ଉତ୍ତର ଲେଖନ୍ତୁ",
  sendLabel: "ପଠାନ୍ତୁ",
};

const SAMPLES: Partial<Record<LanguageCode, SampleInterviewCopy>> = {
  "en-IN": ENGLISH_SAMPLE,
  "hi-IN": HINDI_SAMPLE,
  "ta-IN": TAMIL_SAMPLE,
  "od-IN": ODIA_SAMPLE,
};

export function getSampleInterviewCopy(language: LanguageCode): {
  copy: SampleInterviewCopy;
  isTranslated: boolean;
} {
  const match = SAMPLES[language];
  if (match) {
    return { copy: match, isTranslated: true };
  }
  return { copy: ENGLISH_SAMPLE, isTranslated: false };
}
