export type TargetLanguage = "en" | "es" | "zh-CN" | "fr" | "ja" | "de" | "ru";
export type UserLevel = "beginner" | "intermediate" | "advanced";

// Pronunciation Tip
export interface PronunciationTip {
  word: string;
  phonetic_guide: string;
}

// --- Writing Analysis Feedback Types ---
export interface FeedbackPoint {
    original_phrase: string;
    correction: string;
    explanation: string;
    type: "Grammar" | "Vocabulary" | "Spelling" | "Style" | "Punctuation";
}

export interface WritingFeedback {
    corrected_text: string;
    feedback_points: FeedbackPoint[];
}


// --- Content types ---
export interface TextExplanationData {
  language: "pt-BR" | "target";
  text: string;
}

export interface MultipleChoiceData {
  question_language: "pt-BR" | "target";
  question: string;
  options: (string | { text: string; [key: string]: any })[];
  correct_option_index: number;
  explanation_after_answer: string;
}

export interface FillInTheBlankData {
  sentence_with_blank: string;
  correct_answers: string[];
  hint?: string;
  explanation_after_answer: string;
}

export interface TranslationData {
  direction: "native_to_target" | "target_to_native";
  text: string;
  expected_answer: string;
  acceptable_variations: string[];
  tip?: string;
}

export interface MatchPair {
  left: string;
  right: string;
  id: string; 
}

export interface MatchPairsData {
  pairs: MatchPair[];
  instruction_extra?: string;
}

export interface ListeningData {
  text_to_read_aloud: string;
  question: string;
  options: (string | { text: string; [key:string]: any })[];
  correct_option_index: number;
}

export interface SpeakingPromptData {
  prompt_text: string;
  expected_keywords: string[];
  feedback_rule_hint: string;
}

export interface DialogueTurnData {
  role: "ai" | "user_expected";
  text: string;
  context: string;
}

export interface ComprehensionQuestion {
  question: string;
  options: string[];
  correct_option_index: number;
}

export interface MiniStoryData {
  story_text: string;
  comprehension_questions: ComprehensionQuestion[];
}

export interface ImagePromptData {
    prompt: string;
    vocabulary_word: string;
}

export interface FreeWritingData {
    prompt: string;
    min_sentences: number;
}

// Polymorphic Content Item
export type ContentData =
  | TextExplanationData
  | MultipleChoiceData
  | FillInTheBlankData
  | TranslationData
  | MatchPairsData
  | ListeningData
  | SpeakingPromptData
  | DialogueTurnData
  | MiniStoryData
  | ImagePromptData
  | FreeWritingData;

export interface ContentItem {
  type:
    | "text_explanation"
    | "multiple_choice"
    | "fill_in_the_blank"
    | "translation"
    | "match_pairs"
    | "listening"
    | "speaking_prompt"
    | "dialogue_turn"
    | "mini_story"
    | "image_prompt"
    | "free_writing";
  instruction: string;
  data: ContentData;
  pronunciation_tips?: PronunciationTip[];
}

export interface Gamification {
  show_progress_bar: boolean;
  progress_percent: number;
  unlocked_badge: string | null;
  motivational_message: string;
}

// Grounding Types for Google Search & Maps
export interface MapsSource {
  uri: string;
  title: string;
}
export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: MapsSource;
}
export interface GroundingMetadata {
  groundingChunks: GroundingChunk[];
}

export interface AiResponse {
  ui_language: "pt-BR";
  target_language: TargetLanguage;
  screen_type: "lesson" | "exercise" | "conversation_turn" | "summary" | "image_prompt" | "system_message" | "cultural_lesson";
  title: string;
  description: string;
  content: ContentItem[];
  xp_reward: number;
  streak_hint: string;
  next_suggestions: string[];
  gamification: Gamification;
  groundingMetadata?: GroundingMetadata;
  weak_topics_identified?: string[];
}

// Request to AI
export interface AiRequest {
  command: "start_course" | "next" | "review" | "conversation" | "generate_image" | "custom_activity";
  native_language: "pt-BR";
  target_language: TargetLanguage;
  user_level: UserLevel;
  focus_skill: "vocabulary" | "grammar" | "listening" | "reading" | "speaking" | "mixed" | "alphabet" | "cultural_dive" | "virtual_trip" | "review";
  weak_topics?: string[];
  last_user_answer?: string | null;
  last_activity_result?: "correct" | "incorrect" | "partial" | null;
  streak_days: number;
  xp_total: number;
}

// Real-time Conversation Types
export type ConversationTurn = {
  role: 'user' | 'ai';
  text: string;
  isFinal?: boolean; // To distinguish between interim and final transcripts
};

// Chatbot types
export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

// Image Analyzer Types
export interface IdentifiedObject {
    object_name: string;
    example_sentence: string;
}

export interface ImageAnalysisResult {
    identified_objects: IdentifiedObject[];
}