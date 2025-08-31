// Fix: Move all Speech Recognition related interfaces into a `declare global` block to make them ambient and fix type errors.
declare global {
  // Fix: Add type definitions for the experimental Web Speech API to resolve TypeScript errors.
  interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
  }

  interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }

  interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
  }

  interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
  }

  interface SpeechRecognitionErrorEvent extends Event {
      readonly error: string;
  }

  // This is the type for the SpeechRecognition instance
  interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onstart: (() => void) | null;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
    onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
  }

  // This is the type for the constructor
  interface SpeechRecognitionStatic {
    new(): SpeechRecognition;
  }

  interface Window {
    SpeechRecognition?: SpeechRecognitionStatic;
    webkitSpeechRecognition?: SpeechRecognitionStatic;
  }
}

export enum NoteStyle {
  SUMMARY = 'Summary',
  BULLET_POINTS = 'Bullet Points',
  KEY_TAKEAWAYS = 'Key Takeaways',
  QA_FORMAT = 'Q&A Format',
  EXPLANATORY = 'Explanatory',
}

export type SpanType = 'text' | 'keyword' | 'highlight' | 'bold';

export interface NoteSpan {
  type: SpanType;
  text: string;
}

export type BlockType = 'heading1' | 'heading2' | 'paragraph' | 'bullet_list' | 'quote' | 'long_answer_question' | 'mcq';

export interface NoteBlock {
  type: BlockType;
  content?: NoteSpan[]; // for h1, h2, p, quote
  items?: NoteSpan[][]; // for bullet_list
  question?: NoteSpan[]; // for long_answer_question, mcq
  answer?: NoteSpan[]; // for long_answer_question
  options?: string[]; // for mcq
  correctOptionIndex?: number; // for mcq
}

export interface NoteContent {
  title: string;
  blocks: NoteBlock[];
}