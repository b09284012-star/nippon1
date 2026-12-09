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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      admin_audit_logs: {
        Row: {
          action: string
          admin_email: string | null
          admin_id: string
          admin_name: string | null
          created_at: string
          details: string | null
          id: string
          target_email: string | null
          target_id: string
          target_name: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_email?: string | null
          admin_id: string
          admin_name?: string | null
          created_at?: string
          details?: string | null
          id?: string
          target_email?: string | null
          target_id: string
          target_name?: string | null
        }
        Update: {
          action?: string
          admin_email?: string | null
          admin_id?: string
          admin_name?: string | null
          created_at?: string
          details?: string | null
          id?: string
          target_email?: string | null
          target_id?: string
          target_name?: string | null
        }
        Relationships: []
      }
      company_profiles: {
        Row: {
          company_name: string
          contact_email: string
          contact_phone: string
          description: string
          logo_path: string | null
          user_id: string
          website: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string
          contact_email?: string
          contact_phone?: string
          description?: string
          logo_path?: string | null
          user_id: string
          website?: string
        }
        Update: {
          company_name?: string
          contact_email?: string
          contact_phone?: string
          description?: string
          logo_path?: string | null
          user_id?: string
          website?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_settings: {
        Row: {
          fee_percent: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          fee_percent: number
          user_id: string
        }
        Update: {
          fee_percent?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          buyer_id: string
          company_trade: boolean
          created_at: string
          id: string
          last_message_at: string
          listing_id: string
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          company_trade?: boolean
          created_at?: string
          id?: string
          last_message_at?: string
          listing_id: string
          seller_id: string
        }
        Update: {
          buyer_id?: string
          company_trade?: boolean
          created_at?: string
          id?: string
          last_message_at?: string
          listing_id?: string
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      country_change_requests: {
        Row: {
          admin_note: string | null
          created_at: string
          current_country: string | null
          id: string
          reason: string
          requested_country: string
          reviewed_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          created_at?: string
          current_country?: string | null
          id?: string
          reason: string
          requested_country: string
          reviewed_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          current_country?: string | null
          id?: string
          reason?: string
          requested_country?: string
          reviewed_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      deposit_history: {
        Row: {
          address: string | null
          analytics_reported: boolean
          created_at: string
          credited_amount: number
          fee_amount: number
          fee_rate: number
          gross_amount: number
          id: string
          net_amount: number
          network: string
          order_id: string
          payment_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          analytics_reported?: boolean
          created_at?: string
          credited_amount?: number
          fee_amount: number
          fee_rate?: number
          gross_amount: number
          id?: string
          net_amount: number
          network: string
          order_id: string
          payment_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          analytics_reported?: boolean
          created_at?: string
          credited_amount?: number
          fee_amount?: number
          fee_rate?: number
          gross_amount?: number
          id?: string
          net_amount?: number
          network?: string
          order_id?: string
          payment_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      deposit_requests: {
        Row: {
          admin_note: string | null
          amount: number
          created_at: string
          id: string
          processed_at: string | null
          receipt_image_path: string | null
          receipt_number: string | null
          status: Database["public"]["Enums"]["withdrawal_status"]
          txid: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount: number
          created_at?: string
          id?: string
          processed_at?: string | null
          receipt_image_path?: string | null
          receipt_number?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          txid: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          amount?: number
          created_at?: string
          id?: string
          processed_at?: string | null
          receipt_image_path?: string | null
          receipt_number?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          txid?: string
          user_id?: string
        }
        Relationships: []
      }
      disputes: {
        Row: {
          created_at: string
          id: string
          opened_by: string
          order_id: string
          reason: string
          resolution: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          opened_by: string
          order_id: string
          reason: string
          resolution?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          opened_by?: string
          order_id?: string
          reason?: string
          resolution?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_posts: {
        Row: {
          author_id: string
          body: string
          channel: string
          country: string | null
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          channel: string
          country?: string | null
          created_at?: string
          id?: string
        }
        Update: {
          author_id?: string
          body?: string
          channel?: string
          country?: string | null
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_submissions: {
        Row: {
          admin_note: string | null
          country: string | null
          created_at: string
          document_number: string
          full_name: string
          id: string
          id_document_path: string
          reviewed_at: string | null
          selfie_path: string
          status: Database["public"]["Enums"]["kyc_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          country?: string | null
          created_at?: string
          document_number: string
          full_name: string
          id?: string
          id_document_path: string
          reviewed_at?: string | null
          selfie_path: string
          status?: Database["public"]["Enums"]["kyc_status"]
          user_id: string
        }
        Update: {
          admin_note?: string | null
          country?: string | null
          created_at?: string
          document_number?: string
          full_name?: string
          id?: string
          id_document_path?: string
          reviewed_at?: string | null
          selfie_path?: string
          status?: Database["public"]["Enums"]["kyc_status"]
          user_id?: string
        }
        Relationships: []
      }
      listings: {
        Row: {
          algorithm: string | null
          availability: string
          brand: string
          condition: string
          created_at: string
          description: string
          hashrate: string
          hours_used: number | null
          id: string
          images: string[]
          location: string | null
          min_order_qty: number
          model: string
          power_watts: number
          price_usd: number
          quantity: number
          seller_id: string
          status: Database["public"]["Enums"]["listing_status"]
          title: string
          warranty_months: number
        }
        ComputedFields: never
        Insert: {
          algorithm?: string | null
          availability?: string
          brand: string
          condition: string
          created_at?: string
          description: string
          hashrate: string
          hours_used?: number | null
          id?: string
          images?: string[]
          location?: string | null
          min_order_qty?: number
          model: string
          power_watts: number
          price_usd: number
          quantity?: number
          seller_id: string
          status?: Database["public"]["Enums"]["listing_status"]
          title: string
          warranty_months: number
        }
        Update: {
          algorithm?: string | null
          availability?: string
          brand?: string
          condition?: string
          created_at?: string
          description?: string
          hashrate?: string
          hours_used?: number | null
          id?: string
          images?: string[]
          location?: string | null
          min_order_qty?: number
          model?: string
          power_watts?: number
          price_usd?: number
          quantity?: number
          seller_id?: string
          status?: Database["public"]["Enums"]["listing_status"]
          title?: string
          warranty_months?: number
        }
        Relationships: []
      }
      messages: {
        Row: {
          attachment_name: string | null
          attachment_path: string | null
          attachment_type: string | null
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_type?: string | null
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_id: string
        }
        Update: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_type?: string | null
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          emailed_at: string | null
          id: string
          is_read: boolean
          link: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          emailed_at?: string | null
          id?: string
          is_read?: boolean
          link?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          emailed_at?: string | null
          id?: string
          is_read?: boolean
          link?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount: number
          buyer_id: string
          created_at: string
          fee: number
          id: string
          listing_id: string
          quantity: number
          seller_id: string
          shipping_address: string | null
          shipping_carrier: string | null
          status: Database["public"]["Enums"]["order_status"]
          tracking_number: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          buyer_id: string
          created_at?: string
          fee?: number
          id?: string
          listing_id: string
          quantity?: number
          seller_id: string
          shipping_address?: string | null
          shipping_carrier?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          tracking_number?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          buyer_id?: string
          created_at?: string
          fee?: number
          id?: string
          listing_id?: string
          quantity?: number
          seller_id?: string
          shipping_address?: string | null
          shipping_carrier?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          tracking_number?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      performance_samples: {
        Row: {
          cache_hits: number
          cache_misses: number
          errors: number
          latency_max: number
          latency_total: number
          minute: string
          realtime_connections: number
          received_at: string
          requests: number
          session_key: string
        }
        ComputedFields: never
        Insert: {
          cache_hits: number
          cache_misses: number
          errors: number
          latency_max: number
          latency_total: number
          minute?: string
          realtime_connections: number
          received_at?: string
          requests: number
          session_key: string
        }
        Update: {
          cache_hits?: number
          cache_misses?: number
          errors?: number
          latency_max?: number
          latency_total?: number
          minute?: string
          realtime_connections?: number
          received_at?: string
          requests?: number
          session_key?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          country: string | null
          created_at: string
          display_name: string
          id: string
          is_company: boolean
          is_verified_seller: boolean
          kyc_status: Database["public"]["Enums"]["kyc_status"]
          rating: number
          sales_count: number
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          created_at?: string
          display_name?: string
          id: string
          is_company?: boolean
          is_verified_seller?: boolean
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          rating?: number
          sales_count?: number
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          created_at?: string
          display_name?: string
          id?: string
          is_company?: boolean
          is_verified_seller?: boolean
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          rating?: number
          sales_count?: number
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          duration_days: number | null
          is_custom: boolean
          owner_id: string
          percent: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          duration_days?: number | null
          is_custom?: boolean
          owner_id: string
          percent?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          duration_days?: number | null
          is_custom?: boolean
          owner_id?: string
          percent?: number
        }
        Relationships: []
      }
      referral_earnings: {
        Row: {
          amount: number
          code: string
          created_at: string
          order_amount: number
          order_id: string
          percent: number
          referred_id: string
          referrer_id: string
          settled_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          code: string
          created_at?: string
          order_amount: number
          order_id: string
          percent: number
          referred_id: string
          referrer_id: string
          settled_at?: string | null
          status?: string
        }
        Update: {
          amount?: number
          code?: string
          created_at?: string
          order_amount?: number
          order_id?: string
          percent?: number
          referred_id?: string
          referrer_id?: string
          settled_at?: string | null
          status?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          code: string
          created_at: string
          expires_at: string | null
          percent: number
          referred_id: string
          referrer_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          expires_at?: string | null
          percent: number
          referred_id: string
          referrer_id: string
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string | null
          percent?: number
          referred_id?: string
          referrer_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          order_id: string
          rating: number
          reviewer_id: string
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          order_id: string
          rating: number
          reviewer_id: string
          seller_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          order_id?: string
          rating?: number
          reviewer_id?: string
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_assignments: {
        Row: {
          assigned_by: string
          country: string | null
          created_at: string
          responsibility: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by: string
          country?: string | null
          created_at?: string
          responsibility: string
          user_id: string
        }
        Update: {
          assigned_by?: string
          country?: string | null
          created_at?: string
          responsibility?: string
          user_id?: string
        }
        Relationships: []
      }
      user_private_info: {
        Row: {
          address: string
          city: string | null
          country: string | null
          full_name: string
          phone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          city?: string | null
          country?: string | null
          full_name?: string
          phone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string
          city?: string | null
          country?: string | null
          full_name?: string
          phone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_private_info_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount: number
          created_at: string
          id: string
          reference: string | null
          status: string
          type: Database["public"]["Enums"]["tx_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          reference?: string | null
          status?: string
          type: Database["public"]["Enums"]["tx_type"]
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          reference?: string | null
          status?: string
          type?: Database["public"]["Enums"]["tx_type"]
          user_id?: string
        }
        Relationships: []
      }
      wallets: {
        Row: {
          balance: number
          currency: string
          deposit_address: string | null
          deposit_currency: string
          deposit_network: string
          deposit_tag: string
          held: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          currency?: string
          deposit_address?: string | null
          deposit_currency?: string
          deposit_network?: string
          deposit_tag: string
          held?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          currency?: string
          deposit_address?: string | null
          deposit_currency?: string
          deposit_network?: string
          deposit_tag?: string
          held?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      withdrawals: {
        Row: {
          address: string
          amount: number
          created_at: string
          fee: number
          id: string
          network: string
          processed_at: string | null
          reject_reason: string | null
          status: Database["public"]["Enums"]["withdrawal_status"]
          tx_hash: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address: string
          amount: number
          created_at?: string
          fee?: number
          id?: string
          network?: string
          processed_at?: string | null
          reject_reason?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          tx_hash?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string
          amount?: number
          created_at?: string
          fee?: number
          id?: string
          network?: string
          processed_at?: string | null
          reject_reason?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          tx_hash?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _account_country: { Args: { _user_id: string }; Returns: string }
      _ensure_personal_code: { Args: { _uid: string }; Returns: string }
      account_country: { Args: { _user_id: string }; Returns: string }
      admin_adjust_balance: {
        Args: { _amount: number; _reason: string; _user_id: string }
        Returns: number
      }
      admin_configure_company: {
        Args: { _enabled: boolean; _fee_percent: number; _user_id: string }
        Returns: undefined
      }
      admin_create_referral_code: {
        Args: {
          _code: string
          _duration_days: number
          _owner_email: string
          _percent: number
        }
        Returns: undefined
      }
      admin_credit_user: {
        Args: { _amount: number; _note: string; _user_id: string }
        Returns: undefined
      }
      admin_dispute_conversation: {
        Args: { _order_id: string }
        Returns: string
      }
      admin_finance_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          earned_fees: number
          expected_fees: number
          held_fees: number
          listed_count: number
          listed_value: number
          withdrawal_fees: number
        }[]
      }
      admin_list_deposits: {
        Args: Record<PropertyKey, never>
        Returns: {
          admin_note: string
          amount: number
          created_at: string
          display_name: string
          email: string
          id: string
          processed_at: string
          receipt_image_path: string
          status: Database["public"]["Enums"]["withdrawal_status"]
          txid: string
          user_id: string
        }[]
      }
      admin_list_orders: {
        Args: Record<PropertyKey, never>
        Returns: {
          amount: number
          buyer_email: string
          buyer_id: string
          buyer_name: string
          created_at: string
          fee: number
          id: string
          listing_title: string
          quantity: number
          seller_email: string
          seller_id: string
          seller_name: string
          status: Database["public"]["Enums"]["order_status"]
        }[]
      }
      admin_list_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          balance: number
          created_at: string
          display_name: string
          email: string
          held: number
          id: string
          is_admin: boolean
          kyc_status: Database["public"]["Enums"]["kyc_status"]
        }[]
      }
      admin_list_withdrawals: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string
          amount: number
          created_at: string
          display_name: string
          email: string
          id: string
          network: string
          processed_at: string
          reject_reason: string
          status: Database["public"]["Enums"]["withdrawal_status"]
          user_id: string
        }[]
      }
      admin_performance_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_platform_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          new_users_7d: number
          total_listings: number
          total_orders: number
          total_users: number
        }[]
      }
      admin_referral_report: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          code: string
          duration_days: number
          is_custom: boolean
          owner_email: string
          owner_id: string
          owner_name: string
          paid_amount: number
          pending_amount: number
          percent: number
          referred_count: number
          sales_volume: number
        }[]
      }
      admin_send_notification: {
        Args: { _body: string; _link: string; _title: string; _user_id: string }
        Returns: number
      }
      admin_set_company: {
        Args: { _company: boolean; _user_id: string }
        Returns: undefined
      }
      admin_set_referral_code_active: {
        Args: { _active: boolean; _code: string }
        Returns: undefined
      }
      admin_set_user_role: {
        Args: { _make_admin: boolean; _user_id: string }
        Returns: undefined
      }
      admin_set_verified_seller: {
        Args: { _user_id: string; _verified: boolean }
        Returns: undefined
      }
      admin_users_full: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string
          balance: number
          city: string
          country: string
          created_at: string
          deposit_tag: string
          display_name: string
          email: string
          full_name: string
          held: number
          id: string
          is_admin: boolean
          is_verified_seller: boolean
          phone: string
        }[]
      }
      approve_deposit: { Args: { _id: string }; Returns: undefined }
      approve_withdrawal: {
        Args: { _id: string; _tx_hash?: string }
        Returns: undefined
      }
      assign_dispute_supervisor: {
        Args: { _country: string; _enabled: boolean; _user_id: string }
        Returns: undefined
      }
      assign_staff: {
        Args: { _enabled: boolean; _responsibility: string; _user_id: string }
        Returns: undefined
      }
      can_access_conversation: { Args: { _id: string }; Returns: boolean }
      can_shop_companies: { Args: Record<PropertyKey, never>; Returns: boolean }
      can_supervise_dispute: {
        Args: { _order_id: string; _user_id: string }
        Returns: boolean
      }
      can_view_company_listing: { Args: { _id: string }; Returns: boolean }
      cancel_deposit: { Args: { _id: string }; Returns: undefined }
      claim_deposit_analytics: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string | null
          analytics_reported: boolean
          created_at: string
          credited_amount: number
          fee_amount: number
          fee_rate: number
          gross_amount: number
          id: string
          net_amount: number
          network: string
          order_id: string
          payment_id: string | null
          status: string
          updated_at: string
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "deposit_history"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      community_account_active: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      company_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          company_name: string
          contact_email: string
          contact_phone: string
          description: string
          logo_path: string
          user_id: string
          website: string
        }[]
      }
      company_market_listings: {
        Args: Record<PropertyKey, never>
        Returns: {
          brand: string
          condition: string
          hashrate: string
          id: string
          images: string[]
          location: string
          min_order_qty: number
          model: string
          power_watts: number
          price_usd: number
          seller_id: string
          status: string
          title: string
          warranty_months: number
        }[]
      }
      company_sales_orders: {
        Args: Record<PropertyKey, never>
        Returns: {
          amount: number
          created_at: string
          fee: number
          id: string
          listing_id: string
          quantity: number
          status: string
          title: string
        }[]
      }
      create_escrow_order: {
        Args: {
          _listing_id: string
          _quantity?: number
          _shipping_address: string
        }
        Returns: string
      }
      credit_deposit: {
        Args: { _amount: number; _reference: string; _user_id: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_staff: {
        Args: { _responsibility: string; _user_id: string }
        Returns: boolean
      }
      is_closed_dispute_conversation: {
        Args: { _id: string }
        Returns: boolean
      }
      is_dispute_conversation: { Args: { _id: string }; Returns: boolean }
      is_public_inventory_image: { Args: { _name: string }; Returns: boolean }
      mark_order_shipped: {
        Args: { _carrier: string; _order_id: string; _tracking: string }
        Returns: undefined
      }
      my_referral_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          code: string
          duration_days: number
          paid_amount: number
          pending_amount: number
          percent: number
          referred_count: number
        }[]
      }
      open_dispute: {
        Args: { _order_id: string; _reason: string }
        Returns: string
      }
      owner_alert: {
        Args: { _body: string; _link: string; _title: string }
        Returns: undefined
      }
      public_profile_names: {
        Args: { _ids: string[] }
        Returns: {
          display_name: string
          id: string
        }[]
      }
      record_performance_sample: {
        Args: {
          _connections: number
          _errors: number
          _hits: number
          _latency_max: number
          _latency_total: number
          _misses: number
          _requests: number
          _session: string
        }
        Returns: boolean
      }
      refund_escrow: { Args: { _order_id: string }; Returns: undefined }
      regular_market_listing_cards: {
        Args: { _country?: string; _limit?: number }
        Returns: {
          brand: string
          condition: string
          hashrate: string
          id: string
          images: string[]
          location: string
          model: string
          power_watts: number
          price_usd: number
          seller_id: string
          status: string
          title: string
          warranty_months: number
        }[]
      }
      regular_market_listings: {
        Args: { _country: string; _limit?: number }
        Returns: {
          algorithm: string | null
          availability: string
          brand: string
          condition: string
          created_at: string
          description: string
          hashrate: string
          hours_used: number | null
          id: string
          images: string[]
          location: string | null
          min_order_qty: number
          model: string
          power_watts: number
          price_usd: number
          quantity: number
          seller_id: string
          status: Database["public"]["Enums"]["listing_status"]
          title: string
          warranty_months: number
        }[]
        SetofOptions: {
          from: "*"
          to: "listings"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      reject_deposit: {
        Args: { _id: string; _reason: string }
        Returns: undefined
      }
      reject_withdrawal: {
        Args: { _id: string; _reason: string }
        Returns: undefined
      }
      release_escrow: { Args: { _order_id: string }; Returns: undefined }
      request_country_change: {
        Args: { _country: string; _reason: string }
        Returns: string
      }
      request_withdrawal: {
        Args: { _address: string; _amount: number }
        Returns: string
      }
      resolve_staff_dispute: {
        Args: { _order_id: string; _refund: boolean }
        Returns: undefined
      }
      review_country_change: {
        Args: { _approve: boolean; _id: string; _note: string }
        Returns: undefined
      }
      same_community: { Args: { _a: string; _b: string }; Returns: boolean }
      search_user_by_wallet: {
        Args: { _tag: string }
        Returns: {
          avatar_url: string
          created_at: string
          deposit_tag: string
          display_name: string
          id: string
          is_verified_seller: boolean
          rating: number
          sales_count: number
        }[]
      }
      set_deposit_address: {
        Args: {
          _address: string
          _currency: string
          _network: string
          _user_id: string
        }
        Returns: undefined
      }
      staff_disputes: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: string
          opened_by: string
          order_id: string
          orders: Json
          reason: string
          resolution: string
          status: string
        }[]
      }
      submit_deposit_confirmation: {
        Args: { _amount: number; _receipt_path?: string }
        Returns: string
      }
      verified_company_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      kyc_status: "none" | "pending" | "approved" | "rejected"
      listing_status: "active" | "sold" | "paused"
      order_status:
        | "awaiting_payment"
        | "escrow_held"
        | "shipped"
        | "completed"
        | "disputed"
        | "refunded"
        | "cancelled"
      tx_type:
        | "deposit"
        | "withdrawal"
        | "escrow_hold"
        | "escrow_release"
        | "escrow_refund"
        | "fee"
        | "referral_earning"
      withdrawal_status: "pending" | "completed" | "rejected"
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
    Enums: {
      app_role: ["admin", "moderator", "user"],
      kyc_status: ["none", "pending", "approved", "rejected"],
      listing_status: ["active", "sold", "paused"],
      order_status: [
        "awaiting_payment",
        "escrow_held",
        "shipped",
        "completed",
        "disputed",
        "refunded",
        "cancelled",
      ],
      tx_type: [
        "deposit",
        "withdrawal",
        "escrow_hold",
        "escrow_release",
        "escrow_refund",
        "fee",
        "referral_earning",
      ],
      withdrawal_status: ["pending", "completed", "rejected"],
    },
  },
} as const
