// Types generated from Supabase schema
// أسماك بحري — تعريفات TypeScript

export type UserRole = 'manager' | 'cashier'
export type PaymentMethod = 'كاش' | 'فيزا' | 'آجل' | 'ديليفري'
export type CustomerStatus = 'مدين' | 'مسافر' | 'سدد'
export type EmployeeStatus = 'نشط' | 'إجازة' | 'متوقف'
export type InvoiceStatus = 'مكتملة' | 'ملغية'
export type MovementType = 'in' | 'out'

export interface User {
  id: string
  name: string
  role: UserRole
  phone?: string
  is_active: boolean
  created_at: string
}

export interface FishItem {
  id: number
  name: string
  price_per_kg: number
  emoji: string
  category: string
  is_active: boolean
  created_at: string
}

export interface CookMethod {
  id: number
  name: string
  extra_price: number   // رسوم لكل كيلو
  flat_fee: number      // رسوم ثابتة على الطلب
  is_active: boolean
}

export interface Customer {
  id: number
  name: string
  phone?: string
  status: CustomerStatus
  notes?: string
  created_at: string
  // computed
  total_debt?: number
  total_paid?: number
}

export interface Invoice {
  id: number
  invoice_number: string
  customer_id?: number
  customer_name: string
  payment_method: PaymentMethod
  subtotal: number
  cook_fees: number
  total: number
  delivery_worker_id?: number
  cashier_id?: string
  notes?: string
  status: InvoiceStatus
  created_at: string
  // relations
  invoice_items?: InvoiceItem[]
  customer?: Customer
}

export interface InvoiceItem {
  id: number
  invoice_id: number
  fish_id?: number
  fish_name: string
  quantity_kg: number
  price_per_kg: number
  cook_method_id?: number
  cook_method_name?: string
  cook_extra_price: number
  cook_flat_fee: number
  item_total: number
  notes?: string
}

export interface CartItem {
  fish: FishItem
  quantity_kg: number
  cook_method: CookMethod
  notes?: string
  item_subtotal: number    // سعر السمك فقط
  cook_cost: number        // تكلفة الطهي
  item_total: number       // الإجمالي
}

export interface DebtPayment {
  id: number
  customer_id: number
  amount: number
  notes?: string
  paid_at: string
}

export interface Inventory {
  id: number
  name: string
  unit: string
  quantity: number
  min_quantity: number
  cost_per_unit: number
  updated_at: string
}

export interface InventoryMovement {
  id: number
  inventory_id: number
  type: MovementType
  quantity: number
  reason?: string
  cost_per_unit?: number
  created_by?: string
  created_at: string
}

export interface DeliveryWorker {
  id: number
  name: string
  phone?: string
  is_active: boolean
  created_at: string
}

export interface DeliverySession {
  id: number
  worker_id: number
  session_date: string
  expected_amount: number
  collected_amount: number
  is_settled: boolean
  settled_at?: string
  notes?: string
  // relations
  worker?: DeliveryWorker
  invoices?: Invoice[]
}

export interface Employee {
  id: number
  name: string
  role: string
  phone?: string
  base_salary: number
  hire_date?: string
  status: EmployeeStatus
  current_advances: number
  current_deductions: number
  notes?: string
  created_at: string
}

export interface SalaryRecord {
  id: number
  employee_id: number
  month_label: string
  base_salary: number
  bonus: number
  advances_deducted: number
  other_deductions: number
  net_salary: number
  notes?: string
  paid_at: string
  // relations
  employee?: Employee
}

export interface EmployeeAdvance {
  id: number
  employee_id: number
  amount: number
  reason?: string
  created_at: string
}

// Dashboard summary type
export interface DashboardStats {
  todaySales: number
  todayCashSales: number
  todayInvoiceCount: number
  totalDebt: number
  debtorCount: number
  lowInventoryCount: number
  activeEmployeeCount: number
  unsettledDeliveryCount: number
  weekSales: { day: string; amount: number }[]
}

export interface Database {
  public: {
    Tables: {
      users: { Row: User; Insert: Omit<User,'created_at'>; Update: Partial<User> }
      fish_items: { Row: FishItem; Insert: Omit<FishItem,'id'|'created_at'>; Update: Partial<FishItem> }
      cook_methods: { Row: CookMethod; Insert: Omit<CookMethod,'id'>; Update: Partial<CookMethod> }
      customers: { Row: Customer; Insert: Omit<Customer,'id'|'created_at'>; Update: Partial<Customer> }
      invoices: { Row: Invoice; Insert: Omit<Invoice,'id'|'created_at'>; Update: Partial<Invoice> }
      invoice_items: { Row: InvoiceItem; Insert: Omit<InvoiceItem,'id'>; Update: Partial<InvoiceItem> }
      debt_payments: { Row: DebtPayment; Insert: Omit<DebtPayment,'id'|'paid_at'>; Update: Partial<DebtPayment> }
      inventory: { Row: Inventory; Insert: Omit<Inventory,'id'|'updated_at'>; Update: Partial<Inventory> }
      inventory_movements: { Row: InventoryMovement; Insert: Omit<InventoryMovement,'id'|'created_at'>; Update: Partial<InventoryMovement> }
      delivery_workers: { Row: DeliveryWorker; Insert: Omit<DeliveryWorker,'id'|'created_at'>; Update: Partial<DeliveryWorker> }
      delivery_sessions: { Row: DeliverySession; Insert: Omit<DeliverySession,'id'>; Update: Partial<DeliverySession> }
      employees: { Row: Employee; Insert: Omit<Employee,'id'|'created_at'>; Update: Partial<Employee> }
      salary_records: { Row: SalaryRecord; Insert: Omit<SalaryRecord,'id'|'paid_at'>; Update: Partial<SalaryRecord> }
      employee_advances: { Row: EmployeeAdvance; Insert: Omit<EmployeeAdvance,'id'|'created_at'>; Update: Partial<EmployeeAdvance> }
    }
  }
}
