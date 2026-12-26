-- ============================================================================
-- TEJIDOS CONCHITA — 01_schema.sql
-- Esquema principal de base de datos para Supabase (PostgreSQL 15+)
-- Cubre: Catálogo, Atelier a Medida, Perfiles/Roles, Pedidos, Pagos,
--        Cola de Producción, Bitácora de Avances y Registro de Horas.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TIPOS ENUMERADOS (Idempotentes)
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('customer', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.product_category AS ENUM (
    'monederos',
    'bufandas',
    'guantes',
    'gorros',
    'chales'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.order_status AS ENUM (
    'pending_payment',
    'confirmed',
    'in_production',
    'ready_for_shipping',
    'shipped',
    'delivered',
    'cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_status AS ENUM (
    'unpaid',
    'partial',
    'paid',
    'refunded'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_method AS ENUM (
    'yape',
    'plin',
    'card',
    'bank_transfer',
    'cash'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.production_stage AS ENUM (
    'queued',              -- En cola de espera
    'dyeing_yarn',         -- Teñido y preparación de madejas
    'knitting',            -- En proceso de tejido manual
    'blocking_finishing',  -- Bloqueo al vapor, botones, bordado y acabados
    'quality_check',       -- Revisión final y empaque con lavanda
    'completed',           -- Producto terminado
    'paused',              -- Pausado temporalmente
    'cancelled'            -- Cancelado
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.project_priority AS ENUM ('normal', 'high', 'urgent');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ----------------------------------------------------------------------------
-- 2. PERFILES DE USUARIO (Sincronizado con auth.users de Supabase)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  phone text,
  avatar_url text,
  role public.user_role NOT NULL DEFAULT 'customer',
  -- Dirección habitual de envío
  shipping_address jsonb NOT NULL DEFAULT '{}'::jsonb,
  -- Medidas personales guardadas para agilizar pedidos a medida
  -- Ej: {"chest_cm": 94, "length_cm": 60, "sleeve_cm": 58, "head_or_hand_cm": 56}
  saved_measurements jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- ----------------------------------------------------------------------------
-- 3. CATÁLOGO ARTESANAL Y TINTORERÍA BOTÁNICA
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.yarn_swatches (
  id text PRIMARY KEY,
  name text NOT NULL,
  hex text NOT NULL CHECK (hex ~ '^#[0-9A-Fa-f]{6}$'),
  secondary_hex text CHECK (secondary_hex IS NULL OR secondary_hex ~ '^#[0-9A-Fa-f]{6}$'),
  dye_origin text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.products (
  id text PRIMARY KEY,
  name text NOT NULL,
  category public.product_category NOT NULL,
  category_label text NOT NULL,
  price numeric(10, 2) NOT NULL CHECK (price >= 0),
  badges text[] NOT NULL DEFAULT '{}',
  short_description text NOT NULL,
  story text NOT NULL,
  fiber_composition text NOT NULL,
  yarn_weight text NOT NULL,
  needle_size text NOT NULL,
  knitting_hours numeric(5, 2) NOT NULL CHECK (knitting_hours > 0),
  dimensions text NOT NULL,
  care_instructions text[] NOT NULL DEFAULT '{}',
  image_main text NOT NULL,
  image_macro text NOT NULL,
  macro_stitch_name text NOT NULL,
  macro_stitch_description text NOT NULL,
  sizes text[] NOT NULL DEFAULT '{}',
  stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  in_stock boolean NOT NULL DEFAULT true,
  featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_active_featured ON public.products(is_active, featured);

CREATE TABLE IF NOT EXISTS public.product_swatches (
  product_id text NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  swatch_id text NOT NULL REFERENCES public.yarn_swatches(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  PRIMARY KEY (product_id, swatch_id)
);

-- ----------------------------------------------------------------------------
-- 4. OPCIONES DEL ATELIER DE PRENDAS TEJIDAS A MEDIDA
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bespoke_garments (
  id text PRIMARY KEY,
  name text NOT NULL,
  subtitle text NOT NULL,
  base_price numeric(10, 2) NOT NULL CHECK (base_price >= 0),
  base_hours numeric(5, 2) NOT NULL CHECK (base_hours > 0),
  skeins_required integer NOT NULL CHECK (skeins_required > 0),
  icon_type text NOT NULL CHECK (icon_type IN ('sweater', 'cardigan', 'shawl', 'set', 'purse')),
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.bespoke_fibers (
  id text PRIMARY KEY,
  name text NOT NULL,
  composition text NOT NULL,
  origin text NOT NULL,
  warmth_level text NOT NULL,
  price_multiplier numeric(5, 3) NOT NULL DEFAULT 1.000 CHECK (price_multiplier > 0),
  badge text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.bespoke_stitches (
  id text PRIMARY KEY,
  name text NOT NULL,
  texture_description text NOT NULL,
  density text NOT NULL,
  extra_hours numeric(5, 2) NOT NULL DEFAULT 0 CHECK (extra_hours >= 0),
  hourly_rate_surcharge numeric(10, 2) NOT NULL DEFAULT 6.00 CHECK (hourly_rate_surcharge >= 0),
  pattern_svg_type text NOT NULL CHECK (pattern_svg_type IN ('cable', 'rib', 'moss', 'bobble', 'lace')),
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.bespoke_addons (
  id text PRIMARY KEY,
  name text NOT NULL,
  description text,
  price numeric(10, 2) NOT NULL CHECK (price >= 0),
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);

-- ----------------------------------------------------------------------------
-- 5. PEDIDOS, DETALLE DE ITEMS Y PAGOS (DINERO INGRESADO)
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.order_number_seq START 1;

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  customer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status public.order_status NOT NULL DEFAULT 'pending_payment',
  payment_status public.payment_status NOT NULL DEFAULT 'unpaid',
  subtotal numeric(10, 2) NOT NULL CHECK (subtotal >= 0),
  gift_wrap_enabled boolean NOT NULL DEFAULT false,
  gift_wrap_fee numeric(10, 2) NOT NULL DEFAULT 0 CHECK (gift_wrap_fee >= 0),
  shipping_fee numeric(10, 2) NOT NULL DEFAULT 0 CHECK (shipping_fee >= 0),
  total_amount numeric(10, 2) NOT NULL CHECK (total_amount >= 0),
  currency text NOT NULL DEFAULT 'PEN',
  shipping_address jsonb NOT NULL DEFAULT '{}'::jsonb,
  customer_notes text,
  estimated_delivery_date date,
  paid_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  is_bespoke boolean NOT NULL DEFAULT false,
  -- Referencia si es producto de catálogo
  product_id text REFERENCES public.products(id) ON DELETE SET NULL,
  -- Referencias si es prenda tejida a medida
  bespoke_garment_id text REFERENCES public.bespoke_garments(id) ON DELETE SET NULL,
  bespoke_fiber_id text REFERENCES public.bespoke_fibers(id) ON DELETE SET NULL,
  bespoke_stitch_id text REFERENCES public.bespoke_stitches(id) ON DELETE SET NULL,
  -- Colores de madeja
  primary_swatch_id text REFERENCES public.yarn_swatches(id) ON DELETE SET NULL,
  secondary_swatch_id text REFERENCES public.yarn_swatches(id) ON DELETE SET NULL,
  -- Snapshots inmutables del momento de la compra
  title_snapshot text NOT NULL,
  category_label text NOT NULL,
  primary_swatch_name text NOT NULL,
  primary_swatch_hex text NOT NULL,
  secondary_swatch_name text,
  size_label text NOT NULL,
  fit_type text CHECK (fit_type IS NULL OR fit_type IN ('talla', 'medidas')),
  -- Medidas en cm: {"chest_cm": 94, "length_cm": 60, "sleeve_cm": 58, "head_or_hand_cm": 56}
  measurements jsonb NOT NULL DEFAULT '{}'::jsonb,
  -- Extras elegidos: {"olive_buttons": true, "embroidered_initials": "C.M.", "lavender_bag": true}
  addons jsonb NOT NULL DEFAULT '{}'::jsonb,
  client_notes text,
  image_url text,
  unit_price numeric(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  line_total numeric(10, 2) GENERATED ALWAYS AS (unit_price * quantity) STORED,
  estimated_hours numeric(6, 2) NOT NULL DEFAULT 6 CHECK (estimated_hours > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items(product_id);

CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  amount numeric(10, 2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'PEN',
  method public.payment_method NOT NULL,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  reference_code text,
  receipt_url text,
  notes text,
  paid_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_order_id ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_status_paid_at ON public.payments(status, paid_at DESC);

-- ----------------------------------------------------------------------------
-- 6. PRODUCCIÓN EN TALLER (COLA, EN PROCESO, TERMINADOS Y BITÁCORA CLIENTE)
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.project_code_seq START 1;

CREATE TABLE IF NOT EXISTS public.production_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code text UNIQUE NOT NULL,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  order_item_id uuid NOT NULL REFERENCES public.order_items(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  title text NOT NULL,
  category_label text NOT NULL,
  is_bespoke boolean NOT NULL DEFAULT false,
  stage public.production_stage NOT NULL DEFAULT 'queued',
  priority public.project_priority NOT NULL DEFAULT 'normal',
  queue_position integer NOT NULL DEFAULT 100,
  progress_percent integer NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  estimated_hours numeric(6, 2) NOT NULL DEFAULT 6 CHECK (estimated_hours > 0),
  -- Sincronizado automáticamente desde work_time_logs mediante trigger
  actual_minutes_worked integer NOT NULL DEFAULT 0 CHECK (actual_minutes_worked >= 0),
  -- Fotos y resumen visible para el cliente en su perfil
  cover_photo_url text,
  current_stage_note text,
  target_completion_date date,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_production_projects_customer ON public.production_projects(customer_id);
CREATE INDEX IF NOT EXISTS idx_production_projects_stage ON public.production_projects(stage, queue_position);
CREATE INDEX IF NOT EXISTS idx_production_projects_order ON public.production_projects(order_id);

-- Bitácora de hitos y fotos de creación (visible en el perfil del cliente si is_visible_to_customer = true)
CREATE TABLE IF NOT EXISTS public.production_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.production_projects(id) ON DELETE CASCADE,
  stage public.production_stage NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  photo_url text,
  progress_percent integer CHECK (progress_percent IS NULL OR progress_percent BETWEEN 0 AND 100),
  -- Si es false, solo lo ve el administrador como nota interna del taller
  is_visible_to_customer boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_production_updates_project ON public.production_updates(project_id, created_at DESC);

-- Registro de tiempo real trabajado en cada proyecto (exclusivo para admin/taller)
CREATE TABLE IF NOT EXISTS public.work_time_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.production_projects(id) ON DELETE CASCADE,
  artisan_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  stage public.production_stage NOT NULL DEFAULT 'knitting',
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  -- Se puede ingresar manualmente o calcular automáticamente al cerrar sesión con ended_at
  duration_minutes integer NOT NULL DEFAULT 0 CHECK (duration_minutes >= 0),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_work_time_logs_project ON public.work_time_logs(project_id);
CREATE INDEX IF NOT EXISTS idx_work_time_logs_started_at ON public.work_time_logs(started_at DESC);

-- ----------------------------------------------------------------------------
-- 7. FUNCIONES Y TRIGGERS AUTOMÁTICOS
-- ----------------------------------------------------------------------------

-- 7.1 Actualizar columna updated_at automáticamente
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_production_projects_updated_at ON public.production_projects;
CREATE TRIGGER trg_production_projects_updated_at
  BEFORE UPDATE ON public.production_projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7.2 Crear perfil automáticamente al registrarse un usuario en Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill: crear fila en public.profiles para usuarios ya existentes en auth.users
INSERT INTO public.profiles (id, email, full_name)
SELECT
  id,
  COALESCE(email, ''),
  COALESCE(raw_user_meta_data ->> 'full_name', '')
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- 7.3 Evitar que un usuario no administrador se cambie su propio rol a 'admin'
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.uid() IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ) THEN
      RAISE EXCEPTION 'No tienes permiso para cambiar el rol de usuario.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_escalation();

-- 7.4 Generar order_number secuencial legible (ej. TC-2026-0001)
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number := 'TC-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.order_number_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_generate_order_number ON public.orders;
CREATE TRIGGER trg_generate_order_number
  BEFORE INSERT ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.generate_order_number();

-- 7.5 Generar project_code secuencial legible (ej. PRJ-2026-0001)
CREATE OR REPLACE FUNCTION public.generate_project_code()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.project_code IS NULL OR NEW.project_code = '' THEN
    NEW.project_code := 'PRJ-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.project_code_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_generate_project_code ON public.production_projects;
CREATE TRIGGER trg_generate_project_code
  BEFORE INSERT ON public.production_projects
  FOR EACH ROW EXECUTE FUNCTION public.generate_project_code();

-- 7.6 Crear automáticamente proyecto(s) en cola al insertar un order_item
CREATE OR REPLACE FUNCTION public.create_project_for_order_item()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer_id uuid;
  v_next_queue integer;
  v_project_id uuid;
  i integer;
BEGIN
  SELECT customer_id INTO v_customer_id FROM public.orders WHERE id = NEW.order_id;
  SELECT COALESCE(MAX(queue_position), 0) + 10 INTO v_next_queue FROM public.production_projects WHERE stage = 'queued';

  -- Crea un proyecto por cada unidad solicitada (si quantity = 2, se rastrean ambas piezas)
  FOR i IN 1..NEW.quantity LOOP
    INSERT INTO public.production_projects (
      order_id,
      order_item_id,
      customer_id,
      title,
      category_label,
      is_bespoke,
      stage,
      queue_position,
      progress_percent,
      estimated_hours,
      cover_photo_url,
      current_stage_note,
      target_completion_date
    )
    VALUES (
      NEW.order_id,
      NEW.id,
      v_customer_id,
      CASE WHEN NEW.quantity > 1 THEN NEW.title_snapshot || ' (Pieza ' || i || '/' || NEW.quantity || ')' ELSE NEW.title_snapshot END,
      NEW.category_label,
      NEW.is_bespoke,
      'queued',
      v_next_queue + (i - 1),
      5,
      NEW.estimated_hours,
      NEW.image_url,
      'Tu pedido ingresó a la cola del taller de Doña Conchita.',
      (now() + make_interval(days => GREATEST(5, CEIL(NEW.estimated_hours / 3.0)::int)))::date
    )
    RETURNING id INTO v_project_id;

    -- Primer hito visible en el perfil personal del cliente
    INSERT INTO public.production_updates (
      project_id,
      stage,
      title,
      message,
      progress_percent,
      is_visible_to_customer
    )
    VALUES (
      v_project_id,
      'queued',
      'Pedido recibido en el taller',
      'Hemos separado tu fibra y registrado tu tejido en nuestra cola artesanal.',
      5,
      true
    );
  END LOOP;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_create_project_for_order_item ON public.order_items;
CREATE TRIGGER trg_create_project_for_order_item
  AFTER INSERT ON public.order_items
  FOR EACH ROW EXECUTE FUNCTION public.create_project_for_order_item();

-- 7.7 Sincronizar fechas started_at / completed_at y progreso al cambiar etapa de un proyecto
CREATE OR REPLACE FUNCTION public.sync_project_stage_timestamps()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.stage IN ('dyeing_yarn', 'knitting', 'blocking_finishing', 'quality_check') AND OLD.started_at IS NULL THEN
    NEW.started_at = now();
  END IF;

  IF NEW.stage = 'completed' AND OLD.stage IS DISTINCT FROM 'completed' THEN
    NEW.completed_at = now();
    NEW.progress_percent = 100;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_project_stage_timestamps ON public.production_projects;
CREATE TRIGGER trg_sync_project_stage_timestamps
  BEFORE UPDATE ON public.production_projects
  FOR EACH ROW EXECUTE FUNCTION public.sync_project_stage_timestamps();

-- 7.8 Calcular duration_minutes y recalcular actual_minutes_worked en production_projects
CREATE OR REPLACE FUNCTION public.compute_work_log_duration()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.ended_at IS NOT NULL AND NEW.duration_minutes = 0 THEN
    NEW.duration_minutes := GREATEST(1, ROUND(EXTRACT(EPOCH FROM (NEW.ended_at - NEW.started_at)) / 60.0)::int);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_compute_work_log_duration ON public.work_time_logs;
CREATE TRIGGER trg_compute_work_log_duration
  BEFORE INSERT OR UPDATE ON public.work_time_logs
  FOR EACH ROW EXECUTE FUNCTION public.compute_work_log_duration();

CREATE OR REPLACE FUNCTION public.sync_project_worked_minutes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_project_id uuid;
BEGIN
  v_project_id := COALESCE(NEW.project_id, OLD.project_id);

  UPDATE public.production_projects
  SET actual_minutes_worked = (
    SELECT COALESCE(SUM(duration_minutes), 0)
    FROM public.work_time_logs
    WHERE project_id = v_project_id
  )
  WHERE id = v_project_id;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_project_worked_minutes ON public.work_time_logs;
CREATE TRIGGER trg_sync_project_worked_minutes
  AFTER INSERT OR UPDATE OR DELETE ON public.work_time_logs
  FOR EACH ROW EXECUTE FUNCTION public.sync_project_worked_minutes();

-- 7.9 Actualizar estado de pago de la orden al registrar pagos completados
CREATE OR REPLACE FUNCTION public.sync_order_payment_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id uuid;
  v_total_paid numeric(10, 2);
  v_order_total numeric(10, 2);
BEGIN
  v_order_id := COALESCE(NEW.order_id, OLD.order_id);

  SELECT total_amount INTO v_order_total FROM public.orders WHERE id = v_order_id;
  SELECT COALESCE(SUM(amount), 0) INTO v_total_paid
  FROM public.payments
  WHERE order_id = v_order_id AND status = 'completed';

  UPDATE public.orders
  SET
    payment_status = CASE
      WHEN v_total_paid <= 0 THEN 'unpaid'::public.payment_status
      WHEN v_total_paid < v_order_total THEN 'partial'::public.payment_status
      ELSE 'paid'::public.payment_status
    END,
    status = CASE
      WHEN v_total_paid >= v_order_total AND status = 'pending_payment' THEN 'confirmed'::public.order_status
      ELSE status
    END,
    paid_at = CASE
      WHEN v_total_paid >= v_order_total AND paid_at IS NULL THEN now()
      ELSE paid_at
    END
  WHERE id = v_order_id;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_order_payment_status ON public.payments;
CREATE TRIGGER trg_sync_order_payment_status
  AFTER INSERT OR UPDATE OR DELETE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.sync_order_payment_status();
