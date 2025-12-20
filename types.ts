
export interface TextLine {
  content: string;
  emphasis: 'strong' | 'medium' | 'light';
}

export interface StylePreset {
  id: string;
  label: string;
  prompt_modifier: string;
  description: string;
}

export interface ThumbnailConfig {
  video_url: string;
  video_title: string;
  channel_name: string;
  
  // AI Generated / User Edited Specs
  hook_text_lines: TextLine[];
  selected_style_id: string;
  custom_style_prompt: string; 
  character_description: string; 
  
  aspect_ratio: '16:9' | '9:16' | '1:1';
  reference_images: string[]; // Base64 strings (Creator Face)
  style_reference_images: string[]; // Base64 strings (Background/Style)
}

export interface GeneratedResult {
  image_url: string | null;
  final_prompt: string;
  json_data: any;
  social_json?: any; // New field for carousel data
}

// --- SOCIAL CAROUSEL TYPES ---

export type SocialTemplate = 'twitter_thread' | 'dark_mode_checklist' | 'notepad_reminder';

export interface SocialConfig {
    topic: string;
    coach_name: string;
    coach_handle: string;
    profile_pic?: string;
    selected_template: SocialTemplate;
}

// 1. Twitter Schema
export interface TwitterSlide {
  id: number;
  type: 'tweet_main_hook' | 'tweet_reply_chain' | 'tweet_cta_profile_card';
  content: {
    profile_name?: string;
    handle?: string;
    time_posted?: string;
    tweet_body?: string;
    stats?: { replies: string; retweets: string; likes: string };
    reply_body_1?: string;
    reply_body_2?: string;
    bio_text?: string;
    link_text?: string;
    cta_button_color?: string;
  };
}

// 2. Dark Mode Schema
export interface DarkModeSlide {
  id: number;
  type: 'checklist_hook' | 'checklist_items' | 'score_reveal_cta';
  content: {
    super_title?: string;
    main_headline?: string;
    visual_element?: string;
    title?: string;
    items?: Array<{ text: string; checked: boolean }>;
    score_text?: string;
    solution_text?: string;
    cta_box?: string;
  };
}

// 3. Notepad Schema
export interface NotepadSlide {
  id: number;
  type: 'note_title' | 'note_body_highlighted' | 'note_cta';
  content: {
    folder_name?: string;
    date?: string;
    note_headline?: string;
    text_block?: string;
    highlighted_words?: string[];
    doodle_asset?: string;
    text?: string;
    action_buttons_mockup?: string[];
    ps_line?: string;
  };
}

export interface SocialCarouselData {
    template_name: string;
    slides: (TwitterSlide | DarkModeSlide | NotepadSlide)[];
}
