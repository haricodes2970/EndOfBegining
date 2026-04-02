export interface Student {
  id: string;
  full_name: string;
  avatar_url: string | null;
  bio: string | null;
  voice_bio_url: string | null;
  created_at: string;
}

export interface Memory {
  id: string;
  student_id: string;
  caption: string | null;
  media_type: "photo" | "video" | "voice" | "text" | null;
  media_url: string | null;
  voice_url: string | null;
  likes_count: number;
  created_at: string;
  student?: Student;
  liked_by_me?: boolean;
}

export interface Like {
  id: string;
  memory_id: string;
  student_id: string;
  created_at: string;
}

export interface Comment {
  id: string;
  memory_id: string;
  student_id: string;
  content: string;
  created_at: string;
  student?: Student;
}

export interface StoredIdentity {
  id: string;
  name: string;
  avatar_url: string | null;
}
