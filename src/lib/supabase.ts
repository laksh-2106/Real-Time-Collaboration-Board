import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      boards: {
        Row: {
          id: string;
          title: string;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title?: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          board_id: string;
          title: string;
          description: string;
          status: string;
          position: number;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          board_id: string;
          title?: string;
          description?: string;
          status?: string;
          position?: number;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          board_id?: string;
          title?: string;
          description?: string;
          status?: string;
          position?: number;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      user_presence: {
        Row: {
          id: string;
          board_id: string;
          user_id: string;
          user_email: string;
          cursor_x: number;
          cursor_y: number;
          color: string;
          last_seen: string;
        };
        Insert: {
          id?: string;
          board_id: string;
          user_id: string;
          user_email: string;
          cursor_x?: number;
          cursor_y?: number;
          color?: string;
          last_seen?: string;
        };
        Update: {
          id?: string;
          board_id?: string;
          user_id?: string;
          user_email?: string;
          cursor_x?: number;
          cursor_y?: number;
          color?: string;
          last_seen?: string;
        };
      };
    };
  };
};
