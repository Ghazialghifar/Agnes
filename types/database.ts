export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          role: "psychologist" | "assistant";
          credentials: string | null;
          profile_image: string | null;
          phone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          role?: "psychologist" | "assistant";
          credentials?: string | null;
          profile_image?: string | null;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string;
          email?: string;
          role?: "psychologist" | "assistant";
          credentials?: string | null;
          profile_image?: string | null;
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      practice_settings: {
        Row: {
          id: 1;
          brand_name: string;
          psychologist_name: string;
          psychologist_title: string;
          short_bio: string;
          long_bio: string;
          photo_url: string | null;
          logo_url: string | null;
          education: Json;
          experience: Json;
          focus_areas: Json;
          approach: string;
          license_number: string | null;
          contact_email: string;
          whatsapp_number: string;
          instagram_url: string | null;
          practice_address: string;
          maps_url: string | null;
          maps_embed_url: string | null;
          location_directions: string | null;
          parking_info: string | null;
          access_info: string | null;
          timezone: string;
          min_notice_hours: number;
          max_advance_days: number;
          payment_expiry_minutes: number;
          reschedule_cutoff_hours: number;
          cancellation_cutoff_hours: number;
          max_reschedules: number;
          min_client_age: number;
          cancellation_policy: string;
          reschedule_policy: string;
          refund_policy: string;
          underage_policy: string;
          consent_version: string;
          intake_retention_months: number;
          feedback_request_enabled: boolean;
          feedback_url: string | null;
          email_footer_note: string;
          updated_at: string;
        };
        Insert: {
          id?: 1;
          brand_name?: string;
          psychologist_name?: string;
          psychologist_title?: string;
          short_bio?: string;
          long_bio?: string;
          photo_url?: string | null;
          logo_url?: string | null;
          education?: Json;
          experience?: Json;
          focus_areas?: Json;
          approach?: string;
          license_number?: string | null;
          contact_email?: string;
          whatsapp_number?: string;
          instagram_url?: string | null;
          practice_address?: string;
          maps_url?: string | null;
          maps_embed_url?: string | null;
          location_directions?: string | null;
          parking_info?: string | null;
          access_info?: string | null;
          timezone?: string;
          min_notice_hours?: number;
          max_advance_days?: number;
          payment_expiry_minutes?: number;
          reschedule_cutoff_hours?: number;
          cancellation_cutoff_hours?: number;
          max_reschedules?: number;
          min_client_age?: number;
          cancellation_policy?: string;
          reschedule_policy?: string;
          refund_policy?: string;
          underage_policy?: string;
          consent_version?: string;
          intake_retention_months?: number;
          feedback_request_enabled?: boolean;
          feedback_url?: string | null;
          email_footer_note?: string;
          updated_at?: string;
        };
        Update: Partial<PracticeSettingsInsert>;
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          slug: string;
          name: string;
          type: "online" | "offline";
          short_description: string;
          description: string;
          duration_minutes: number;
          buffer_minutes: number;
          price: number;
          location: string | null;
          meeting_platform: string | null;
          terms: string;
          active: boolean;
          sort_order: number;
          created_at: string;
          delivery: "video" | "chat" | "offline" | "flexible";
          price_unit: string;
          session_count: number;
          highlights: Json;
          addons: Json;
          request_flow: "counseling" | "seminar";
          eligible_relationship_status: string[] | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          type: "online" | "offline";
          short_description?: string;
          description?: string;
          duration_minutes: number;
          buffer_minutes?: number;
          price: number;
          location?: string | null;
          meeting_platform?: string | null;
          terms?: string;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<ServicesInsert>;
        Relationships: [];
      };
      availability_rules: {
        Row: {
          id: string;
          weekday: number;
          start_time: string;
          end_time: string;
          service_type: "online" | "offline" | null;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          weekday: number;
          start_time: string;
          end_time: string;
          service_type?: "online" | "offline" | null;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<AvailabilityRulesInsert>;
        Relationships: [];
      };
      availability_overrides: {
        Row: {
          id: string;
          date: string;
          start_time: string;
          end_time: string;
          service_type: "online" | "offline" | null;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          start_time: string;
          end_time: string;
          service_type?: "online" | "offline" | null;
          note?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["availability_overrides"]["Insert"]>;
        Relationships: [];
      };
      blocked_periods: {
        Row: {
          id: string;
          start_at: string;
          end_at: string;
          reason: string | null;
          service_type: "online" | "offline" | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          start_at: string;
          end_at: string;
          reason?: string | null;
          service_type?: "online" | "offline" | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["blocked_periods"]["Insert"]>;
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: number;
          actor_id: string | null;
          actor_type: "staff" | "client" | "system" | "webhook";
          action: string;
          entity_type: string;
          entity_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          actor_id?: string | null;
          actor_type: "staff" | "client" | "system" | "webhook";
          action: string;
          entity_type: string;
          entity_id?: string | null;
          metadata?: Json;
        };
        Update: never;
        Relationships: [];
      };
      consultation_requests: {
        Row: {
          id: string;
          request_number: string;
          client_id: string;
          service_id: string;
          service_name: string;
          service_delivery: string;
          base_price: number;
          addons: Json;
          amount: number;
          client_name: string;
          client_email: string | null;
          client_phone: string;
          relationship_status: "pranikah" | "menikah_maks_2_tahun" | "menikah_lebih_2_tahun" | null;
          preferred_area: "kota_bekasi" | "kabupaten_bekasi" | "diskusikan" | null;
          preferred_times: string[];
          preferred_note: string | null;
          status: RequestStatus;
          payment_status: "unpaid" | "paid" | "refunded";
          scheduled_at: string | null;
          paid_at: string | null;
          admin_note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: {
          status?: RequestStatus;
          payment_status?: "unpaid" | "paid" | "refunded";
          scheduled_at?: string | null;
          paid_at?: string | null;
          admin_note?: string | null;
        };
        Relationships: [];
      };
      bookings: {
        Row: {
          id: string;
          booking_number: string;
          client_id: string;
          service_id: string;
          service_type: "online" | "offline";
          service_name: string;
          duration_minutes: number;
          buffer_minutes: number;
          client_name: string;
          client_email: string;
          client_phone: string;
          start_at: string;
          end_at: string;
          block_end_at: string;
          booking_status:
            | "pending_payment"
            | "confirmed"
            | "completed"
            | "cancelled_by_client"
            | "cancelled_by_psychologist"
            | "rescheduled"
            | "expired";
          payment_status: "unpaid" | "pending" | "paid" | "failed" | "expired" | "refund_pending" | "refunded";
          amount: number;
          amount_paid: number;
          payment_reference: string | null;
          meeting_link: string | null;
          meeting_provider: string | null;
          offline_location: string | null;
          google_event_id: string | null;
          reschedule_count: number;
          cancellation_reason: string | null;
          cancelled_at: string | null;
          confirmed_at: string | null;
          completed_at: string | null;
          hold_expires_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: never; // Created via create_booking_hold() only
        Update: never;
        Relationships: [];
      };
      clients: {
        Row: {
          id: string;
          full_name: string;
          nickname: string | null;
          email: string | null;
          phone: string;
          date_of_birth: string | null;
          gender: string | null;
          city: string | null;
          occupation: string | null;
          age: number | null;
          marital_status: "belum_menikah" | "menikah" | "cerai_hidup" | "cerai_mati" | null;
          last_booking_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          nickname?: string | null;
          email?: string | null;
          phone: string;
          date_of_birth?: string | null;
          gender?: string | null;
          city?: string | null;
          occupation?: string | null;
          last_booking_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<ClientsInsert>;
        Relationships: [];
      };
      intake_responses: {
        Row: {
          id: string;
          booking_id: string | null;
          request_id: string | null;
          client_id: string;
          consultation_categories: string[];
          other_category: string | null;
          initial_story: string;
          problem_duration: "lt_1_month" | "1_6_months" | "6_12_months" | "gt_1_year" | "unsure";
          daily_activity_impact: "not_much" | "moderate" | "severe" | "hard_to_tell" | null;
          previous_consultation: "yes" | "no" | "prefer_not";
          consultation_expectation: string | null;
          problem_frequency: "daily" | "weekly" | "monthly" | "rarely" | null;
          last_occurrence: "today" | "this_week" | "this_month" | "over_month" | null;
          problem_origin: string | null;
          coping_efforts: string | null;
          previous_consultation_detail: string | null;
          extra_answers: Json;
          consent_version: string;
          consent_timestamp: string;
          consents: Json;
          consent_ip_hash: string | null;
          consent_user_agent: string | null;
          retention_until: string;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          booking_id: string;
          provider: string;
          order_id: string;
          transaction_id: string | null;
          amount: number;
          status: "unpaid" | "pending" | "paid" | "failed" | "expired" | "refund_pending" | "refunded";
          payment_type: string | null;
          snap_token: string | null;
          redirect_url: string | null;
          expires_at: string | null;
          paid_at: string | null;
          refunded_at: string | null;
          refund_amount: number | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          booking_id: string;
          order_id: string;
          amount: number;
          provider?: string;
          status?: "unpaid" | "pending" | "paid" | "failed" | "expired" | "refund_pending" | "refunded";
          expires_at?: string | null;
          metadata?: Json;
        };
        Update: {
          snap_token?: string | null;
          redirect_url?: string | null;
          metadata?: Json;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          booking_id: string | null;
          channel: string;
          notification_type:
            | "booking_received"
            | "payment_confirmation"
            | "booking_confirmation"
            | "reminder_24h"
            | "reminder_1h"
            | "reschedule_confirmation"
            | "cancellation_confirmation"
            | "meeting_information"
            | "offline_location_information"
            | "feedback_request"
            | "psychologist_new_booking";
          recipient: string;
          status: "pending" | "sending" | "sent" | "failed" | "cancelled";
          dedupe_key: string;
          scheduled_at: string;
          sent_at: string | null;
          attempts: number;
          last_error: string | null;
          provider_message_id: string | null;
          locked_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      admin_alerts: {
        Row: {
          id: string;
          booking_id: string | null;
          alert_type: string;
          message: string;
          dedupe_key: string | null;
          created_at: string;
          resolved_at: string | null;
          resolved_by: string | null;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_staff: { Args: Record<string, never>; Returns: boolean };
      is_psychologist: { Args: Record<string, never>; Returns: boolean };
      get_busy_intervals: {
        Args: { p_from: string; p_to: string };
        Returns: Array<{
          start_at: string;
          end_at: string;
          kind: string;
          service_type: "online" | "offline" | null;
        }>;
      };
      rate_limit_hit: { Args: { p_key: string; p_limit: number; p_window_seconds: number }; Returns: boolean };
      expire_stale_holds: { Args: Record<string, never>; Returns: number };
      keep_alive: { Args: Record<string, never>; Returns: number };
      create_booking_hold: {
        Args: { p_service_id: string; p_start_at: string; p_client: Json; p_intake: Json };
        Returns: Json;
      };
      apply_payment_status: {
        Args: {
          p_order_id: string;
          p_status: string;
          p_gross_amount: number;
          p_event_key: string;
          p_transaction_status: string;
          p_status_code: string;
          p_fraud_status: string;
          p_transaction_id: string;
          p_payment_type: string;
          p_paid_at: string | null;
          p_metadata: Json;
        };
        Returns: Json;
      };
      reschedule_booking: {
        Args: {
          p_booking_id: string;
          p_new_start: string;
          p_actor_type: string;
          p_actor_id: string | null;
          p_enforce_policy: boolean;
        };
        Returns: Json;
      };
      create_consultation_request: {
        Args: { p_service_id: string; p_client: Json; p_intake: Json; p_request: Json };
        Returns: Json;
      };
      cancel_booking: {
        Args: {
          p_booking_id: string;
          p_cancelled_by: string;
          p_reason: string | null;
          p_actor_id: string | null;
          p_enforce_policy: boolean;
        };
        Returns: Json;
      };
      complete_past_sessions: { Args: { p_grace_hours: number }; Returns: number };
      claim_due_notifications: { Args: { p_limit: number }; Returns: Array<NotificationsRow> };
    };
    Enums: {
      service_type: "online" | "offline";
      booking_status:
        | "pending_payment"
        | "confirmed"
        | "completed"
        | "cancelled_by_client"
        | "cancelled_by_psychologist"
        | "rescheduled"
        | "expired";
      payment_status: "unpaid" | "pending" | "paid" | "failed" | "expired" | "refund_pending" | "refunded";
      staff_role: "psychologist" | "assistant";
    };
    CompositeTypes: { [_ in never]: never };
  };
};

export type ProfilesRow = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfilesInsert = Database["public"]["Tables"]["profiles"]["Insert"];
export type ProfilesUpdate = Database["public"]["Tables"]["profiles"]["Update"];

export type PracticeSettingsRow = Database["public"]["Tables"]["practice_settings"]["Row"];
export type PracticeSettingsInsert = Database["public"]["Tables"]["practice_settings"]["Insert"];
export type PracticeSettingsUpdate = Database["public"]["Tables"]["practice_settings"]["Update"];

export type ServicesRow = Database["public"]["Tables"]["services"]["Row"];
export type ServicesInsert = Database["public"]["Tables"]["services"]["Insert"];
export type ServicesUpdate = Database["public"]["Tables"]["services"]["Update"];

export type AvailabilityRulesRow = Database["public"]["Tables"]["availability_rules"]["Row"];
export type AvailabilityRulesInsert = Database["public"]["Tables"]["availability_rules"]["Insert"];

export type BookingsRow = Database["public"]["Tables"]["bookings"]["Row"];
export type ClientsRow = Database["public"]["Tables"]["clients"]["Row"];
export type ClientsInsert = Database["public"]["Tables"]["clients"]["Insert"];

export type IntakeResponsesRow = Database["public"]["Tables"]["intake_responses"]["Row"];
export type PaymentsRow = Database["public"]["Tables"]["payments"]["Row"];
export type NotificationsRow = Database["public"]["Tables"]["notifications"]["Row"];
export type AdminAlertsRow = Database["public"]["Tables"]["admin_alerts"]["Row"];

export type ServiceType = Database["public"]["Enums"]["service_type"];
export type BookingStatus = Database["public"]["Enums"]["booking_status"];
export type PaymentStatus = Database["public"]["Enums"]["payment_status"];
export type StaffRole = Database["public"]["Enums"]["staff_role"];

export type RequestStatus = "new" | "contacted" | "scheduled" | "completed" | "cancelled";
export type ConsultationRequestsRow = Database["public"]["Tables"]["consultation_requests"]["Row"];
