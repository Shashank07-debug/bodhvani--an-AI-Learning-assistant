import type { RepoTreeNode } from "@/lib/codebase/github-tree";
import type { LanguageCode } from "@/lib/languages";

export const SAMPLE_REPO_URL = "https://github.com/sample-org/voice-notes-api";

export const SAMPLE_REPO_FILES_READ = 14;
export const SAMPLE_REPO_FILES_SKIPPED = 5;

export const SAMPLE_TREE_NODES: RepoTreeNode[] = [
  {
    path: "src",
    name: "src",
    type: "dir",
    depth: 0,
    children: [
      {
        path: "src/api",
        name: "api",
        type: "dir",
        depth: 1,
        children: [
          { path: "src/api/routes.ts", name: "routes.ts", type: "file", depth: 2, children: [] },
          { path: "src/api/upload.ts", name: "upload.ts", type: "file", depth: 2, children: [] },
        ],
      },
      {
        path: "src/services",
        name: "services",
        type: "dir",
        depth: 1,
        children: [
          { path: "src/services/transcribe.ts", name: "transcribe.ts", type: "file", depth: 2, children: [] },
          { path: "src/services/summarize.ts", name: "summarize.ts", type: "file", depth: 2, children: [] },
        ],
      },
      { path: "src/index.ts", name: "index.ts", type: "file", depth: 1, children: [] },
    ],
  },
  { path: "package.json", name: "package.json", type: "file", depth: 0, children: [] },
  { path: "README.md", name: "README.md", type: "file", depth: 0, children: [] },
];

const SAMPLE_MD_EN = `# Voice Notes API

A small sample repository showing how uploaded audio clips turn into structured study notes.

## Request flow

1. The client uploads an audio file to the upload route.
2. The transcription service converts speech to plain text.
3. The summarizer extracts key headings and bullet points.

\`\`\`mermaid
flowchart LR
  Client[Client App] --> Upload[Upload Route]
  Upload --> Transcribe[Transcribe Service]
  Transcribe --> Summarize[Summary Builder]
  Summarize --> Notes[Structured Notes]
\`\`\`

## Key handler

Here is the simplified request flow in TypeScript:

\`\`\`ts
// Accept a multipart audio upload and build notes
export async function handleUpload(file: Blob): Promise<string> {
  const transcript = await transcribeAudio(file);
  if (!transcript.trim()) {
    return "No speech detected in clip.";
  }
  return buildSummary(transcript, 3);
}
\`\`\`

## Notes

- Files inside \`node_modules\` and \`dist\` are skipped automatically.
- Keep audio clips short for faster processing.

> This is a clearly labeled sample document used only to preview the Code Explorer without spending API credits.
`;

const SAMPLE_MD_HI = `# वॉइस नोट्स API (नमूना)

यह एक नमूना रिपॉजिटरी है जो दिखाती है कि ऑडियो क्लिप को साफ अध्ययन नोट्स में कैसे बदला जाता है।

## कार्य प्रवाह

1. क्लाइंट ऑडियो फ़ाइल को अपलोड रूट पर भेजता है।
2. ट्रांसक्रिप्शन सेवा आवाज़ को टेक्स्ट में बदलती है।
3. समरी बिल्डर मुख्य बिंदु तैयार करता है।

\`\`\`mermaid
flowchart LR
  Client[क्लाइंट] --> Upload[अपलोड रूट]
  Upload --> Transcribe[टेक्स्ट रूपांतरण]
  Transcribe --> Notes[तैयार नोट्स]
\`\`\`

## मुख्य हैंडलर

\`\`\`ts
export async function handleUpload(file: Blob): Promise<string> {
  const text = await transcribeAudio(file);
  return buildSummary(text, 3);
}
\`\`\`

- यह केवल प्रीव्यू के लिए बनाया गया नमूना दस्तावेज़ है।
- भारतीय भाषाओं का टेक्स्ट हमेशा शब्द दर शब्द खुलता है, अक्षर दर अक्षर नहीं।
`;

export function getSampleCodebaseMarkdown(language: LanguageCode): string {
  if (language === "hi-IN") return SAMPLE_MD_HI;
  return SAMPLE_MD_EN;
}
