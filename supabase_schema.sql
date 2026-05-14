-- =============================================
--  أسماك بحري — قاعدة بيانات كاملة
--  شغّل هذا الكود في Supabase SQL Editor
-- =============================================

-- 1. المستخدمين (يرتبط بـ Supabase Auth)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('manager', 'cashier')),
  phone TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. الأسماك والأصناف
CREATE TABLE IF NOT EXISTS fish_items (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  price_per_kg NUMERIC(10,2) NOT NULL,
  emoji TEXT DEFAULT '🐟',
  category TEXT DEFAULT 'أسماك',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. طرق الطهي (مع رسوم إضافية)
CREATE TABLE IF NOT EXISTS cook_methods (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  extra_price NUMERIC(10,2) DEFAULT 0,  -- رسوم إضافية لكل كيلو (مثلاً القلي +20ج/كجم)
  flat_fee NUMERIC(10,2) DEFAULT 0,     -- رسوم ثابتة على الطلب (مثلاً الطاجن +30ج)
  is_active BOOLEAN DEFAULT TRUE
);

-- 4. الزبائن المدينين
CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  status TEXT DEFAULT 'مدين' CHECK (status IN ('مدين', 'مسافر', 'سدد')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. الفواتير
CREATE TABLE IF NOT EXISTS invoices (
  id SERIAL PRIMARY KEY,
  invoice_number TEXT UNIQUE NOT NULL,
  customer_id INTEGER REFERENCES customers(id),
  customer_name TEXT NOT NULL DEFAULT 'زبون عادي',
  payment_method TEXT NOT NULL CHECK (payment_method IN ('كاش', 'فيزا', 'آجل', 'ديليفري')),
  subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
  cook_fees NUMERIC(10,2) NOT NULL DEFAULT 0,
  total NUMERIC(10,2) NOT NULL DEFAULT 0,
  delivery_worker_id INTEGER,
  cashier_id UUID REFERENCES users(id),
  notes TEXT,
  status TEXT DEFAULT 'مكتملة' CHECK (status IN ('مكتملة', 'ملغية')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. بنود الفاتورة
CREATE TABLE IF NOT EXISTS invoice_items (
  id SERIAL PRIMARY KEY,
  invoice_id INTEGER REFERENCES invoices(id) ON DELETE CASCADE,
  fish_id INTEGER REFERENCES fish_items(id),
  fish_name TEXT NOT NULL,
  quantity_kg NUMERIC(10,3) NOT NULL,
  price_per_kg NUMERIC(10,2) NOT NULL,
  cook_method_id INTEGER REFERENCES cook_methods(id),
  cook_method_name TEXT,
  cook_extra_price NUMERIC(10,2) DEFAULT 0,
  cook_flat_fee NUMERIC(10,2) DEFAULT 0,
  item_total NUMERIC(10,2) NOT NULL,
  notes TEXT
);

-- 7. المديونيات (مدفوعات)
CREATE TABLE IF NOT EXISTS debt_payments (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(id),
  amount NUMERIC(10,2) NOT NULL,
  notes TEXT,
  paid_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. المخزون
CREATE TABLE IF NOT EXISTS inventory (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  unit TEXT DEFAULT 'كجم',
  quantity NUMERIC(10,3) DEFAULT 0,
  min_quantity NUMERIC(10,3) DEFAULT 5,
  cost_per_unit NUMERIC(10,2) DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. حركات المخزون
CREATE TABLE IF NOT EXISTS inventory_movements (
  id SERIAL PRIMARY KEY,
  inventory_id INTEGER REFERENCES inventory(id),
  type TEXT NOT NULL CHECK (type IN ('in', 'out')),
  quantity NUMERIC(10,3) NOT NULL,
  reason TEXT,
  cost_per_unit NUMERIC(10,2),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. موظفي الديليفري (مستقلون عن جدول الموظفين)
CREATE TABLE IF NOT EXISTS delivery_workers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. أوردرات الديليفري اليومية
CREATE TABLE IF NOT EXISTS delivery_sessions (
  id SERIAL PRIMARY KEY,
  worker_id INTEGER REFERENCES delivery_workers(id),
  session_date DATE DEFAULT CURRENT_DATE,
  expected_amount NUMERIC(10,2) DEFAULT 0,
  collected_amount NUMERIC(10,2) DEFAULT 0,
  is_settled BOOLEAN DEFAULT FALSE,
  settled_at TIMESTAMPTZ,
  notes TEXT
);

-- 12. فواتير الديليفري المرتبطة بالسيشن
CREATE TABLE IF NOT EXISTS delivery_session_invoices (
  id SERIAL PRIMARY KEY,
  session_id INTEGER REFERENCES delivery_sessions(id),
  invoice_id INTEGER REFERENCES invoices(id),
  amount NUMERIC(10,2) NOT NULL
);

-- 13. الموظفين
CREATE TABLE IF NOT EXISTS employees (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  phone TEXT,
  base_salary NUMERIC(10,2) NOT NULL DEFAULT 0,
  hire_date DATE,
  status TEXT DEFAULT 'نشط' CHECK (status IN ('نشط', 'إجازة', 'متوقف')),
  current_advances NUMERIC(10,2) DEFAULT 0,
  current_deductions NUMERIC(10,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. المرتبات
CREATE TABLE IF NOT EXISTS salary_records (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id),
  month_label TEXT NOT NULL,
  base_salary NUMERIC(10,2) NOT NULL,
  bonus NUMERIC(10,2) DEFAULT 0,
  advances_deducted NUMERIC(10,2) DEFAULT 0,
  other_deductions NUMERIC(10,2) DEFAULT 0,
  net_salary NUMERIC(10,2) NOT NULL,
  notes TEXT,
  paid_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. سلف الموظفين
CREATE TABLE IF NOT EXISTS employee_advances (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id),
  amount NUMERIC(10,2) NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
--  بيانات أولية
-- =============================================

INSERT INTO fish_items (name, price_per_kg, emoji, category) VALUES
('بلطي', 45, '🐟', 'أسماك'),
('بوري', 65, '🐠', 'أسماك'),
('قاروص', 85, '🐡', 'أسماك'),
('سيف', 120, '🐟', 'أسماك'),
('جمبري', 150, '🦐', 'مأكولات بحرية'),
('كابوريا', 180, '🦀', 'مأكولات بحرية'),
('فيليه', 95, '🐟', 'أسماك'),
('مكريل', 55, '🐠', 'أسماك'),
('تونة', 110, '🐡', 'أسماك'),
('دنيس', 90, '🐟', 'أسماك'),
('إسقمري', 40, '🐠', 'أسماك'),
('حمور', 200, '🐡', 'أسماك'),
('سردين', 30, '🐟', 'أسماك'),
('روبيان', 160, '🦐', 'مأكولات بحرية')
ON CONFLICT DO NOTHING;

INSERT INTO cook_methods (name, extra_price, flat_fee) VALUES
('مشوي', 0, 0),
('مقلي', 15, 0),
('بالفرن', 10, 0),
('مسلوق', 0, 0),
('بالزيت', 10, 0),
('على البخار', 0, 0),
('محشي', 20, 0),
('فيليه مقلي', 25, 0),
('طاجن', 0, 30),
('بالكريمة', 20, 0)
ON CONFLICT DO NOTHING;

INSERT INTO inventory (name, unit, quantity, min_quantity, cost_per_unit) VALUES
('بلطي', 'كجم', 50, 10, 25),
('بوري', 'كجم', 30, 8, 35),
('قاروص', 'كجم', 20, 5, 45),
('جمبري', 'كجم', 15, 5, 80),
('كابوريا', 'كجم', 12, 3, 100),
('زيت', 'لتر', 40, 10, 15),
('بهارات', 'علبة', 25, 5, 8),
('ليمون', 'كجم', 20, 5, 10),
('ملح', 'كجم', 30, 5, 3),
('فحم', 'كجم', 80, 20, 5)
ON CONFLICT DO NOTHING;

-- =============================================
--  Row Level Security (RLS)
-- =============================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE fish_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cook_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE debt_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_session_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_advances ENABLE ROW LEVEL SECURITY;

-- Policy: كل المستخدمين المسجلين يقدروا يقرأوا
CREATE POLICY "authenticated_read" ON fish_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read" ON cook_methods FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read" ON customers FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read" ON invoices FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read" ON invoice_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read" ON inventory FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read" ON inventory_movements FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read" ON delivery_workers FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read" ON delivery_sessions FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read" ON delivery_session_invoices FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read" ON debt_payments FOR SELECT TO authenticated USING (true);

-- Policy: كل المستخدمين يقدروا يضيفوا فواتير وحركات
CREATE POLICY "authenticated_insert_invoices" ON invoices FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "authenticated_insert_items" ON invoice_items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "authenticated_insert_inv_mov" ON inventory_movements FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "authenticated_insert_debt_pay" ON debt_payments FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "authenticated_insert_customers" ON customers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "authenticated_insert_del_sessions" ON delivery_sessions FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "authenticated_insert_del_inv" ON delivery_session_invoices FOR INSERT TO authenticated WITH CHECK (true);

-- Policy: تحديث المخزون لكل المستخدمين
CREATE POLICY "authenticated_update_inventory" ON inventory FOR UPDATE TO authenticated USING (true);
CREATE POLICY "authenticated_update_customers" ON customers FOR UPDATE TO authenticated USING (true);
CREATE POLICY "authenticated_update_del_sessions" ON delivery_sessions FOR UPDATE TO authenticated USING (true);

-- =============================================
--  Function: تسجيل المستخدم تلقائياً
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'cashier')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function: تحديث المخزون تلقائياً عند الصرف
CREATE OR REPLACE FUNCTION update_inventory_quantity()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.type = 'in' THEN
    UPDATE inventory SET quantity = quantity + NEW.quantity, updated_at = NOW()
    WHERE id = NEW.inventory_id;
  ELSIF NEW.type = 'out' THEN
    UPDATE inventory SET quantity = quantity - NEW.quantity, updated_at = NOW()
    WHERE id = NEW.inventory_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_inventory_movement
  AFTER INSERT ON inventory_movements
  FOR EACH ROW EXECUTE FUNCTION update_inventory_quantity();
