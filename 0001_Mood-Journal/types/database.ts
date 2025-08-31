export type Mood = 'happy' | 'sad' | 'angry' | 'anxious' | 'neutral' | 'excited' | 'tired';

export type Profile = {
  id: string;
  username: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  phone_number?: string;
  email: string;
  avatar_url?: string;
  bio?: string;
  is_public: boolean;
  mood_sharing_preference: 'private' | 'friends_only' | 'public';
  last_active_at: string;
  created_at: string;
  updated_at: string;
};

export type JournalEntry = {
  id: number;
  user_id: string;
  mood: Mood;
  content: string;
  created_at: string;
};

export type Post = {
  id: number;
  user_id: string;
  anonymous_username: string;
  title: string;
  content: string;
  created_at: string;
};