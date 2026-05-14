/**
 * Database row types — handgeschreven voor FASE 0/1.
 * Vervangen door `supabase gen types typescript` zodra het Supabase project bestaat.
 */

export type Tier = "basis" | "premium";
export type PaceChoice = "snelheid" | "verdieping" | "reflectie";
export type ChapterStatus = "niet_begonnen" | "mee_bezig" | "gelezen";
export type PurchaseStatus = "pending" | "paid" | "refunded";
export type ProductType =
  | "tier_basis"
  | "tier_premium"
  | "tier_upgrade"
  | "chat_bundle";
export type SparringStatus = "te_plannen" | "gepland" | "voltooid" | "gemist";
export type ZoneDiagnosis = "zone_1" | "zone_2" | "zone_3";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  tier: Tier | null;
  stripe_customer_id: string | null;
  pace_choice: PaceChoice | null;
  onboarding_completed: boolean;
  chat_questions_used: number;
  chat_questions_limit: number;
  chat_extra_questions_purchased: number;
  daily_chat_count: number;
  daily_chat_reset_date: string;
  created_at: string;
  updated_at: string;
}

export interface Purchase {
  id: string;
  user_id: string;
  product_type: ProductType;
  amount_cents: number;
  questions_purchased: number;
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
  status: PurchaseStatus;
  created_at: string;
}

export interface QuestionnaireResponse {
  id: string;
  user_id: string;
  responses: Record<string, unknown>;
  routing_result: Record<string, unknown> | null;
  zone_diagnosis: ZoneDiagnosis | null;
  recommended_chapters: string[] | null;
  recommended_pace: PaceChoice | null;
  completed_at: string;
}

export interface ChapterProgress {
  id: string;
  user_id: string;
  chapter_id: string;
  status: ChapterStatus;
  reflection: string | null;
  share_reflection_with_andre: boolean;
  last_viewed: string;
}

export interface ToolResult {
  id: string;
  user_id: string;
  tool_name: string;
  inputs: Record<string, unknown>;
  outputs: Record<string, unknown>;
  tool_version: string;
  legal_disclaimer_version: string | null;
  legal_disclaimer_accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ToolFeedback {
  id: string;
  tool_slug: string;
  user_id: string | null;
  rating: number;
  comment: string | null;
  contact_email: string | null;
  tool_version: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface SparringBooking {
  id: string;
  user_id: string;
  scheduled_at: string | null;
  calendly_event_uri: string | null;
  status: SparringStatus;
  notes: string | null;
  created_at: string;
}

export interface Lead {
  id: string;
  email: string;
  source: string | null;
  questions_asked: number;
  created_at: string;
}
