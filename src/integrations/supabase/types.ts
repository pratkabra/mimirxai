export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      anon_usage: {
        Row: {
          count: number
          ip_hash: string
          usage_date: string
        }
        Insert: {
          count?: number
          ip_hash: string
          usage_date?: string
        }
        Update: {
          count?: number
          ip_hash?: string
          usage_date?: string
        }
        Relationships: []
      }
      answer_cache: {
        Row: {
          answer: string
          citations: Json | null
          created_at: string | null
          hit_count: number | null
          query_hash: string
          query_text: string
        }
        Insert: {
          answer: string
          citations?: Json | null
          created_at?: string | null
          hit_count?: number | null
          query_hash: string
          query_text: string
        }
        Update: {
          answer?: string
          citations?: Json | null
          created_at?: string | null
          hit_count?: number | null
          query_hash?: string
          query_text?: string
        }
        Relationships: []
      }
      chunks: {
        Row: {
          author: string
          chunk_index: number
          chunk_text: string
          created_at: string | null
          document_id: number | null
          embedding: string | null
          fts: unknown
          id: number
          published_on: string | null
          source_url: string
          work_title: string
        }
        Insert: {
          author: string
          chunk_index: number
          chunk_text: string
          created_at?: string | null
          document_id?: number | null
          embedding?: string | null
          fts?: unknown
          id?: number
          published_on?: string | null
          source_url: string
          work_title: string
        }
        Update: {
          author?: string
          chunk_index?: number
          chunk_text?: string
          created_at?: string | null
          document_id?: number | null
          embedding?: string | null
          fts?: unknown
          id?: number
          published_on?: string | null
          source_url?: string
          work_title?: string
        }
        Relationships: [
          {
            foreignKeyName: "chunks_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          author: string
          created_at: string | null
          id: number
          published_on: string | null
          raw_text: string
          source_url: string
          word_count: number | null
          work_title: string
        }
        Insert: {
          author: string
          created_at?: string | null
          id?: number
          published_on?: string | null
          raw_text: string
          source_url: string
          word_count?: number | null
          work_title: string
        }
        Update: {
          author?: string
          created_at?: string | null
          id?: number
          published_on?: string | null
          raw_text?: string
          source_url?: string
          word_count?: number | null
          work_title?: string
        }
        Relationships: []
      }
      pro_waitlist: {
        Row: {
          created_at: string | null
          email: string
        }
        Insert: {
          created_at?: string | null
          email: string
        }
        Update: {
          created_at?: string | null
          email?: string
        }
        Relationships: []
      }
      query_usage: {
        Row: {
          query_count: number
          usage_date: string
          user_id: string
        }
        Insert: {
          query_count?: number
          usage_date?: string
          user_id: string
        }
        Update: {
          query_count?: number
          usage_date?: string
          user_id?: string
        }
        Relationships: []
      }
      questions: {
        Row: {
          authors: string[] | null
          created_at: string | null
          id: string
          kind: string | null
          question: string | null
          response: Json | null
          starred: boolean | null
          user_id: string | null
        }
        Insert: {
          authors?: string[] | null
          created_at?: string | null
          id?: string
          kind?: string | null
          question?: string | null
          response?: Json | null
          starred?: boolean | null
          user_id?: string | null
        }
        Update: {
          authors?: string[] | null
          created_at?: string | null
          id?: string
          kind?: string | null
          question?: string | null
          response?: Json | null
          starred?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      consume_anon_credit: {
        Args: { p_ip_hash: string; p_limit: number }
        Returns: boolean
      }
      consume_query_credit: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: boolean
      }
      hybrid_search: {
        Args: {
          candidates?: number
          filter_authors?: string[]
          match_count?: number
          query_embedding: string
          query_text: string
          rrf_k?: number
        }
        Returns: {
          author: string
          chunk_text: string
          id: number
          published_on: string
          score: number
          source_url: string
          work_title: string
        }[]
      }
      match_chunks: {
        Args: {
          filter_authors?: string[]
          match_count?: number
          query_embedding: string
        }
        Returns: {
          author: string
          chunk_text: string
          id: number
          published_on: string
          similarity: number
          source_url: string
          work_title: string
        }[]
      }
      match_chunks_by_author: {
        Args: {
          filter_authors?: string[]
          per_author_limit?: number
          query_embedding: string
        }
        Returns: {
          author: string
          chunk_text: string
          id: number
          published_on: string
          similarity: number
          source_url: string
          work_title: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
