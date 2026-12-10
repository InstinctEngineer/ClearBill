export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      invoices: {
        Row: {
          id: number
          project_name: string
          client: string
          date: string
          tax_rate: number
          paid: boolean
          paid_date: string | null
          waived: boolean
          sent_at: string | null
          sent_to: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          project_name: string
          client: string
          date: string
          tax_rate: number
          paid?: boolean
          paid_date?: string | null
          waived?: boolean
          sent_at?: string | null
          sent_to?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          project_name?: string
          client?: string
          date?: string
          tax_rate?: number
          paid?: boolean
          paid_date?: string | null
          waived?: boolean
          sent_at?: string | null
          sent_to?: string | null
          updated_at?: string
        }
      }
      line_items: {
        Row: {
          id: number
          invoice_id: number
          description: string
          quantity: number
          unit_rate: number
          item_type: 'LABOR' | 'HARDWARE' | 'OTHER'
          date: string
          discount_percentage: number
          discount_reason: string | null
          applies_to_debt: boolean
          client_pays: boolean
          recurring: boolean
          created_at: string
        }
        Insert: {
          id?: number
          invoice_id: number
          description: string
          quantity: number
          unit_rate: number
          item_type: 'LABOR' | 'HARDWARE' | 'OTHER'
          date: string
          discount_percentage?: number
          discount_reason?: string | null
          applies_to_debt?: boolean
          client_pays?: boolean
          recurring?: boolean
          created_at?: string
        }
        Update: {
          id?: number
          invoice_id?: number
          description?: string
          quantity?: number
          unit_rate?: number
          item_type?: 'LABOR' | 'HARDWARE' | 'OTHER'
          date?: string
          discount_percentage?: number
          discount_reason?: string | null
          applies_to_debt?: boolean
          client_pays?: boolean
          recurring?: boolean
        }
      }
      receipts: {
        Row: {
          id: number
          /** Null for an expense that was never billed through an invoice. */
          invoice_id: number | null
          /** Null for an expense recorded without a file. */
          filename: string | null
          storage_path: string | null
          uploaded_at: string
          ocr_processed: boolean
          ocr_data: ReceiptOCRData | null
          ocr_error: string | null
          amount: number | null
          expense_date: string | null
          category: string | null
          vendor: string | null
          notes: string | null
          reimbursed: boolean
        }
        Insert: {
          id?: number
          invoice_id?: number | null
          filename?: string | null
          storage_path?: string | null
          uploaded_at?: string
          ocr_processed?: boolean
          ocr_data?: ReceiptOCRData | null
          ocr_error?: string | null
          amount?: number | null
          expense_date?: string | null
          category?: string | null
          vendor?: string | null
          notes?: string | null
          reimbursed?: boolean
        }
        Update: {
          id?: number
          invoice_id?: number | null
          filename?: string | null
          storage_path?: string | null
          ocr_processed?: boolean
          ocr_data?: ReceiptOCRData | null
          ocr_error?: string | null
          amount?: number | null
          expense_date?: string | null
          category?: string | null
          vendor?: string | null
          notes?: string | null
          reimbursed?: boolean
        }
      }
      tax_years: {
        Row: {
          year: number
          form_1099_nec: number | null
          filing_status: string | null
          notes: string | null
          updated_at: string
        }
        Insert: {
          year: number
          form_1099_nec?: number | null
          filing_status?: string | null
          notes?: string | null
          updated_at?: string
        }
        Update: {
          form_1099_nec?: number | null
          filing_status?: string | null
          notes?: string | null
          updated_at?: string
        }
      }
      personal_deductions: {
        Row: {
          id: number
          category: string
          record_type: 'payment' | 'statement' | 'document'
          form: string | null
          payee: string
          payee_tax_id: string | null
          record_date: string
          tax_year: number
          amount: number | null
          reference: string | null
          payment_method: string | null
          description: string | null
          details: Record<string, unknown>
          counted: boolean
          expected: boolean
          notes: string | null
          filename: string | null
          storage_path: string | null
          source: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          category: string
          record_type?: 'payment' | 'statement' | 'document'
          form?: string | null
          payee: string
          payee_tax_id?: string | null
          record_date: string
          tax_year: number
          amount?: number | null
          reference?: string | null
          payment_method?: string | null
          description?: string | null
          details?: Record<string, unknown>
          counted?: boolean
          expected?: boolean
          notes?: string | null
          filename?: string | null
          storage_path?: string | null
          source?: string | null
        }
        Update: {
          category?: string
          record_type?: 'payment' | 'statement' | 'document'
          form?: string | null
          payee?: string
          payee_tax_id?: string | null
          record_date?: string
          tax_year?: number
          amount?: number | null
          reference?: string | null
          payment_method?: string | null
          description?: string | null
          details?: Record<string, unknown>
          counted?: boolean
          expected?: boolean
          notes?: string | null
          filename?: string | null
          storage_path?: string | null
          source?: string | null
        }
      }
      settings: {
        Row: {
          id: number
          key: string
          value: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          key: string
          value: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          key?: string
          value?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      item_type: 'LABOR' | 'HARDWARE' | 'OTHER'
    }
  }
}

// Convenience types
export type Invoice = Database['public']['Tables']['invoices']['Row']
export type LineItem = Database['public']['Tables']['line_items']['Row']
export type Receipt = Database['public']['Tables']['receipts']['Row']
export type Setting = Database['public']['Tables']['settings']['Row']
export type TaxYear = Database['public']['Tables']['tax_years']['Row']
export type PersonalDeductionRow = Database['public']['Tables']['personal_deductions']['Row']

export type InvoiceInsert = Database['public']['Tables']['invoices']['Insert']
export type LineItemInsert = Database['public']['Tables']['line_items']['Insert']
export type ReceiptInsert = Database['public']['Tables']['receipts']['Insert']
export type SettingInsert = Database['public']['Tables']['settings']['Insert']

export type InvoiceUpdate = Database['public']['Tables']['invoices']['Update']
export type LineItemUpdate = Database['public']['Tables']['line_items']['Update']
export type ReceiptUpdate = Database['public']['Tables']['receipts']['Update']
export type SettingUpdate = Database['public']['Tables']['settings']['Update']

// OCR extracted data structure
export interface ReceiptOCRItem {
  name: string
  price: number | null
}

export interface ReceiptOCRData {
  merchant?: string
  date?: string
  total?: number
  tax?: number
  subtotal?: number
  items: ReceiptOCRItem[]
  raw_text?: string
}

// Extended types with relations and computed properties
export interface InvoiceWithDetails extends Invoice {
  line_items: LineItem[]
  receipts: Receipt[]
  subtotal: number
  tax_set_aside: number
  total: number
  due_date: string
  days_overdue: number
  overdue_status: string
}
