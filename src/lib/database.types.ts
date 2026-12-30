
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "asset_accounts": {
                  Row: {
                    "balance": number,"created_at": string,"created_by": string,"household_id": string,"id": string,"is_active": boolean,"kind": Database["public"]['Enums']["asset_kind"],"name": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "balance"?: number,"created_at"?: string,"created_by": string,"household_id": string,"id"?: string,"is_active"?: boolean,"kind": Database["public"]['Enums']["asset_kind"],"name": string,"updated_at"?: string
                  }
                  Update: {
                    "balance"?: number,"created_at"?: string,"created_by"?: string,"household_id"?: string,"id"?: string,"is_active"?: boolean,"kind"?: Database["public"]['Enums']["asset_kind"],"name"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "asset_accounts_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"categories": {
                  Row: {
                    "bucket": Database["public"]['Enums']["finance_bucket"],"created_at": string,"household_id": string,"id": string,"is_active": boolean,"name": string,"sort_order": number,"type": Database["public"]['Enums']["transaction_type"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bucket": Database["public"]['Enums']["finance_bucket"],"created_at"?: string,"household_id": string,"id"?: string,"is_active"?: boolean,"name": string,"sort_order"?: number,"type": Database["public"]['Enums']["transaction_type"],"updated_at"?: string
                  }
                  Update: {
                    "bucket"?: Database["public"]['Enums']["finance_bucket"],"created_at"?: string,"household_id"?: string,"id"?: string,"is_active"?: boolean,"name"?: string,"sort_order"?: number,"type"?: Database["public"]['Enums']["transaction_type"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "categories_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"category_templates": {
                  Row: {
                    "bucket": Database["public"]['Enums']["finance_bucket"],"id": string,"name": string,"sort_order": number,"type": Database["public"]['Enums']["transaction_type"]
                  }
                  ComputedFields: never
                  Insert: {
                    "bucket": Database["public"]['Enums']["finance_bucket"],"id"?: string,"name": string,"sort_order": number,"type": Database["public"]['Enums']["transaction_type"]
                  }
                  Update: {
                    "bucket"?: Database["public"]['Enums']["finance_bucket"],"id"?: string,"name"?: string,"sort_order"?: number,"type"?: Database["public"]['Enums']["transaction_type"]
                  }
                  Relationships: [
                    
                  ]
                },"emergency_funds": {
                  Row: {
                    "balance": number,"created_at": string,"household_id": string,"target_months": number,"updated_at": string,"updated_by": string
                  }
                  ComputedFields: never
                  Insert: {
                    "balance"?: number,"created_at"?: string,"household_id": string,"target_months"?: number,"updated_at"?: string,"updated_by": string
                  }
                  Update: {
                    "balance"?: number,"created_at"?: string,"household_id"?: string,"target_months"?: number,"updated_at"?: string,"updated_by"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "emergency_funds_household_id_fkey"
      columns: ["household_id"]
isOneToOne: true
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"envelope_templates": {
                  Row: {
                    "created_at": string,"future_bps": number,"household_id": string,"living_bps": number,"updated_at": string,"updated_by": string,"wants_bps": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"future_bps"?: number,"household_id": string,"living_bps"?: number,"updated_at"?: string,"updated_by": string,"wants_bps"?: number
                  }
                  Update: {
                    "created_at"?: string,"future_bps"?: number,"household_id"?: string,"living_bps"?: number,"updated_at"?: string,"updated_by"?: string,"wants_bps"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "envelope_templates_household_id_fkey"
      columns: ["household_id"]
isOneToOne: true
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"household_members": {
                  Row: {
                    "created_at": string,"household_id": string,"role": Database["public"]['Enums']["household_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"household_id": string,"role": Database["public"]['Enums']["household_role"],"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"household_id"?: string,"role"?: Database["public"]['Enums']["household_role"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "household_members_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"households": {
                  Row: {
                    "created_at": string,"created_by": string,"id": string,"name": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by": string,"id"?: string,"name": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"id"?: string,"name"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"invites": {
                  Row: {
                    "accepted_at": string | null,"accepted_by": string | null,"code": string,"created_at": string,"email": string | null,"expires_at": string,"household_id": string,"id": string,"invited_by": string,"status": Database["public"]['Enums']["invite_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"accepted_by"?: string | null,"code": string,"created_at"?: string,"email"?: string | null,"expires_at"?: string,"household_id": string,"id"?: string,"invited_by": string,"status"?: Database["public"]['Enums']["invite_status"]
                  }
                  Update: {
                    "accepted_at"?: string | null,"accepted_by"?: string | null,"code"?: string,"created_at"?: string,"email"?: string | null,"expires_at"?: string,"household_id"?: string,"id"?: string,"invited_by"?: string,"status"?: Database["public"]['Enums']["invite_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "invites_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"push_subscriptions": {
                  Row: {
                    "auth": string,"created_at": string,"endpoint": string,"household_id": string,"id": string,"p256dh": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "auth": string,"created_at"?: string,"endpoint": string,"household_id": string,"id"?: string,"p256dh": string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "auth"?: string,"created_at"?: string,"endpoint"?: string,"household_id"?: string,"id"?: string,"p256dh"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "push_subscriptions_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"recurring_bill_payments": {
                  Row: {
                    "amount": number,"bill_id": string,"created_at": string,"created_by": string,"due_date": string,"household_id": string,"id": string,"paid_on": string,"transaction_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"bill_id": string,"created_at"?: string,"created_by": string,"due_date": string,"household_id": string,"id"?: string,"paid_on": string,"transaction_id"?: string | null
                  }
                  Update: {
                    "amount"?: number,"bill_id"?: string,"created_at"?: string,"created_by"?: string,"due_date"?: string,"household_id"?: string,"id"?: string,"paid_on"?: string,"transaction_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "recurring_bill_payments_bill_id_fkey"
      columns: ["bill_id"]
isOneToOne: false
      referencedRelation: "recurring_bills"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recurring_bill_payments_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recurring_bill_payments_transaction_id_fkey"
      columns: ["transaction_id"]
isOneToOne: false
      referencedRelation: "transactions"
      referencedColumns: ["id"]
    }
                  ]
                },"recurring_bills": {
                  Row: {
                    "active": boolean,"amount": number,"category_id": string,"created_at": string,"created_by": string,"due_day": number,"frequency": Database["public"]['Enums']["bill_frequency"],"household_id": string,"id": string,"name": string,"next_due_date": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"amount": number,"category_id": string,"created_at"?: string,"created_by": string,"due_day": number,"frequency"?: Database["public"]['Enums']["bill_frequency"],"household_id": string,"id"?: string,"name": string,"next_due_date": string,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"amount"?: number,"category_id"?: string,"created_at"?: string,"created_by"?: string,"due_day"?: number,"frequency"?: Database["public"]['Enums']["bill_frequency"],"household_id"?: string,"id"?: string,"name"?: string,"next_due_date"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recurring_bills_category_household_fk"
      columns: ["category_id","household_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id","household_id"]
    },{
      foreignKeyName: "recurring_bills_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"reminders": {
                  Row: {
                    "created_at": string,"created_by": string,"done_at": string | null,"due_at": string,"household_id": string,"id": string,"repeat": Database["public"]['Enums']["reminder_repeat"],"repeat_day": number,"repeat_month": number,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by": string,"done_at"?: string | null,"due_at": string,"household_id": string,"id"?: string,"repeat"?: Database["public"]['Enums']["reminder_repeat"],"repeat_day": number,"repeat_month": number,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"done_at"?: string | null,"due_at"?: string,"household_id"?: string,"id"?: string,"repeat"?: Database["public"]['Enums']["reminder_repeat"],"repeat_day"?: number,"repeat_month"?: number,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reminders_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"running_debts": {
                  Row: {
                    "created_at": string,"created_by": string,"household_id": string,"id": string,"is_active": boolean,"monthly_installment": number | null,"name": string,"remaining_amount": number,"tenor": Database["public"]['Enums']["debt_tenor"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by": string,"household_id": string,"id"?: string,"is_active"?: boolean,"monthly_installment"?: number | null,"name": string,"remaining_amount": number,"tenor"?: Database["public"]['Enums']["debt_tenor"],"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"household_id"?: string,"id"?: string,"is_active"?: boolean,"monthly_installment"?: number | null,"name"?: string,"remaining_amount"?: number,"tenor"?: Database["public"]['Enums']["debt_tenor"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "running_debts_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"shopping_items": {
                  Row: {
                    "created_at": string,"created_by": string,"household_id": string,"id": string,"is_purchased": boolean,"name": string,"note": string | null,"quantity": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by": string,"household_id": string,"id"?: string,"is_purchased"?: boolean,"name": string,"note"?: string | null,"quantity"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"household_id"?: string,"id"?: string,"is_purchased"?: boolean,"name"?: string,"note"?: string | null,"quantity"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "shopping_items_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"transactions": {
                  Row: {
                    "amount": number,"category_id": string,"created_at": string,"created_by": string,"date": string,"household_id": string,"id": string,"note": string | null,"type": Database["public"]['Enums']["transaction_type"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"category_id": string,"created_at"?: string,"created_by": string,"date": string,"household_id": string,"id"?: string,"note"?: string | null,"type": Database["public"]['Enums']["transaction_type"],"updated_at"?: string
                  }
                  Update: {
                    "amount"?: number,"category_id"?: string,"created_at"?: string,"created_by"?: string,"date"?: string,"household_id"?: string,"id"?: string,"note"?: string | null,"type"?: Database["public"]['Enums']["transaction_type"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "transactions_category_household_fk"
      columns: ["category_id","household_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id","household_id"]
    },{
      foreignKeyName: "transactions_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"wealth_settings": {
                  Row: {
                    "created_at": string,"household_id": string,"include_fixed_assets": boolean,"snapshot_day": number,"updated_at": string,"updated_by": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"household_id": string,"include_fixed_assets"?: boolean,"snapshot_day"?: number,"updated_at"?: string,"updated_by": string
                  }
                  Update: {
                    "created_at"?: string,"household_id"?: string,"include_fixed_assets"?: boolean,"snapshot_day"?: number,"updated_at"?: string,"updated_by"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wealth_settings_household_id_fkey"
      columns: ["household_id"]
isOneToOne: true
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"wealth_snapshots": {
                  Row: {
                    "cash_assets": number,"created_at": string,"created_by": string,"fixed_assets": number,"household_id": string,"id": string,"include_fixed_assets": boolean,"invest_assets": number,"long_debt": number,"month": string,"net_worth": number,"short_debt": number,"taken_on": string,"total_assets": number,"total_debt": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cash_assets": number,"created_at"?: string,"created_by": string,"fixed_assets": number,"household_id": string,"id"?: string,"include_fixed_assets": boolean,"invest_assets": number,"long_debt": number,"month": string,"net_worth": number,"short_debt": number,"taken_on": string,"total_assets": number,"total_debt": number,"updated_at"?: string
                  }
                  Update: {
                    "cash_assets"?: number,"created_at"?: string,"created_by"?: string,"fixed_assets"?: number,"household_id"?: string,"id"?: string,"include_fixed_assets"?: boolean,"invest_assets"?: number,"long_debt"?: number,"month"?: string,"net_worth"?: number,"short_debt"?: number,"taken_on"?: string,"total_assets"?: number,"total_debt"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wealth_snapshots_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "accept_household_invite":
{ Args: { "invite_code": string }; Returns: string
                           },
"create_household":
{ Args: { "household_name": string }; Returns: string
                           },
"month_transaction_export":
{ Args: { "p_end": string,"p_start": string }; Returns: {
              "amount": number,"bucket": Database["public"]['Enums']["finance_bucket"],"category_name": string,"kind": Database["public"]['Enums']["transaction_type"],"note": string,"occurred_on": string,"recorded_by": string
            }[]
                           },
"monthly_finance_summary":
{ Args: { "p_end": string,"p_start": string }; Returns: Json
                           },
"pay_recurring_bill":
{ Args: { "bill_id": string,"expected_due_date": string,"paid_on": string }; Returns: Json
                           },
"yearly_finance_summary":
{ Args: { "p_year": number }; Returns: Json
                           }
          }
          Enums: {
            "asset_kind": "cash"|"investment"|"fixed","bill_frequency": "weekly"|"monthly"|"yearly","debt_tenor": "short"|"long","finance_bucket": "income"|"living"|"wants"|"installment"|"saving"|"other","household_role": "owner"|"member","invite_status": "pending"|"accepted"|"revoked"|"expired","reminder_repeat": "none"|"daily"|"weekly"|"monthly"|"yearly","transaction_type": "income"|"expense"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "asset_kind": ["cash", "investment", "fixed"],"bill_frequency": ["weekly", "monthly", "yearly"],"debt_tenor": ["short", "long"],"finance_bucket": ["income", "living", "wants", "installment", "saving", "other"],"household_role": ["owner", "member"],"invite_status": ["pending", "accepted", "revoked", "expired"],"reminder_repeat": ["none", "daily", "weekly", "monthly", "yearly"],"transaction_type": ["income", "expense"]
          }
        }
} as const
