export type QuestionType = 
  | 'mcq' 
  | 'fill' 
  | 'true-false' 
  | 'matching' 
  | 'short' 
  | 'long'
  | 'descriptive' 
  | 'creative' 
  | 'one-line'
  | 'sentence'
  | 'word'
  | 'translation'
  | 'rearrange'
  | 'number'
  | 'grammar'
  | 'composition'
  | 'passage';

export type LayoutMode = 'portrait-full' | 'portrait-split' | 'landscape-split';

export interface BaseQuestion {
  id: string;
  marks?: number;
}

export interface MCQQuestion extends BaseQuestion {
  q: string;
  options: string[];
}

export interface CreativeQuestion extends BaseQuestion {
  stem: string;
  parts: { q: string; marks: number }[];
}

export interface SimpleQuestion extends BaseQuestion {
  q: string;
}

export interface MatchingPair {
  left: string;
  right: string;
}

export interface MatchingQuestion extends BaseQuestion {
  pairs: MatchingPair[];
}

export type Question = MCQQuestion | CreativeQuestion | SimpleQuestion | MatchingQuestion;

export interface Section {
  id: string;
  title: string;
  type: QuestionType;
  questions: any[];
  instruction?: string;
  passage?: string;
  topics?: string[];
  totalMarks?: string; // e.g., "১ x ১০ = ১০"
}

export interface ExamMetadata {
  school?: string;
  title: string;
  class: string;
  subject?: string;
  time: string;
  marks: number;
}

export interface StyleSettings {
  fontFamily: string;
  bodyFontSize: string;
  titleFontSize: string;
  marginTop: string;
  marginBottom: string;
  marginLeft: string;
  marginRight: string;
  lineHeight: string;
  titleAlign: 'left' | 'center' | 'right';
  encoding?: 'unicode' | 'bijoy';
  layoutMode?: LayoutMode;
  numberingLang?: 'bn' | 'en';
}

export interface ExamData {
  exam: ExamMetadata;
  sections: Section[];
  styleSettings?: StyleSettings;
  convertedIndexNumbers?: string[];
}
