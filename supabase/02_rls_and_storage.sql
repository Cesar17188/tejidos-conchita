-- ============================================================================
-- TEJIDOS CONCHITA — 02_rls_and_storage.sql
-- Políticas de Row Level Security (RLS) y Buckets de Supabase Storage
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. PERMISOS BASE (GRANTS) PARA ROLES anon Y authenticated
-- (PostgreSQL valida privilegios de tabla/secuencia antes de evaluar RLS)
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Catálogo y Atelier: lectura pública (anon + authenticated) y escritura controlada por RLS (admin)
GRANT SELECT ON TABLE
  public.yarn_swatches,
  public.products,
  public.product_swatches,
  public.bespoke_garments,
  public.bespoke_fibers,
  public.bespoke_stitches,
  public.bespoke_addons
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.yarn_swatches,
  public.products,
  public.product_swatches,
  public.bespoke_garments,
  public.bespoke_fibers,
  public.bespoke_stitches,
  public.bespoke_addons
TO authenticated;

-- Perfiles, pedidos, pagos, producción y horas (acceso filtrado estrictamente por RLS)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.orders,
  public.order_items,
  public.payments,
  public.production_projects,
  public.production_updates,
  public.work_time_logs
TO authenticated;

-- Secuencias para códigos automáticos (TC-2026-0001 y PRJ-2026-0001)
GRANT USAGE, SELECT ON SEQUENCE
  public.order_number_seq,
  public.project_code_seq
TO authenticated;

-- ----------------------------------------------------------------------------
-- 2. FUNCIÓN HELPER PARA VERIFICAR ROL ADMINISTRADOR (Evita recursión RLS)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. ACTIVAR RLS EN TODAS LAS TABLAS
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yarn_swatches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_swatches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bespoke_garments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bespoke_fibers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bespoke_stitches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bespoke_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_time_logs ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 3. POLÍTICAS: PROFILES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. POLÍTICAS: CATÁLOGO Y ATELIER (Lectura pública, escritura solo Admin)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "yarn_swatches_public_read" ON public.yarn_swatches;
CREATE POLICY "yarn_swatches_public_read" ON public.yarn_swatches
  FOR SELECT USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "yarn_swatches_admin_all" ON public.yarn_swatches;
CREATE POLICY "yarn_swatches_admin_all" ON public.yarn_swatches
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "products_public_read" ON public.products;
CREATE POLICY "products_public_read" ON public.products
  FOR SELECT USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "products_admin_all" ON public.products;
CREATE POLICY "products_admin_all" ON public.products
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "product_swatches_public_read" ON public.product_swatches;
CREATE POLICY "product_swatches_public_read" ON public.product_swatches
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "product_swatches_admin_all" ON public.product_swatches;
CREATE POLICY "product_swatches_admin_all" ON public.product_swatches
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "bespoke_garments_public_read" ON public.bespoke_garments;
CREATE POLICY "bespoke_garments_public_read" ON public.bespoke_garments
  FOR SELECT USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "bespoke_garments_admin_all" ON public.bespoke_garments;
CREATE POLICY "bespoke_garments_admin_all" ON public.bespoke_garments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "bespoke_fibers_public_read" ON public.bespoke_fibers;
CREATE POLICY "bespoke_fibers_public_read" ON public.bespoke_fibers
  FOR SELECT USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "bespoke_fibers_admin_all" ON public.bespoke_fibers;
CREATE POLICY "bespoke_fibers_admin_all" ON public.bespoke_fibers
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "bespoke_stitches_public_read" ON public.bespoke_stitches;
CREATE POLICY "bespoke_stitches_public_read" ON public.bespoke_stitches
  FOR SELECT USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "bespoke_stitches_admin_all" ON public.bespoke_stitches;
CREATE POLICY "bespoke_stitches_admin_all" ON public.bespoke_stitches
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "bespoke_addons_public_read" ON public.bespoke_addons;
CREATE POLICY "bespoke_addons_public_read" ON public.bespoke_addons
  FOR SELECT USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "bespoke_addons_admin_all" ON public.bespoke_addons;
CREATE POLICY "bespoke_addons_admin_all" ON public.bespoke_addons
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. POLÍTICAS: PEDIDOS, ITEMS Y PAGOS
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "orders_select_own_or_admin" ON public.orders;
CREATE POLICY "orders_select_own_or_admin" ON public.orders
  FOR SELECT
  USING (customer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "orders_insert_own" ON public.orders;
CREATE POLICY "orders_insert_own" ON public.orders
  FOR INSERT
  WITH CHECK (customer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "orders_admin_update_delete" ON public.orders;
CREATE POLICY "orders_admin_update_delete" ON public.orders
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "order_items_select_own_or_admin" ON public.order_items;
CREATE POLICY "order_items_select_own_or_admin" ON public.order_items
  FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.customer_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "order_items_insert_own" ON public.order_items;
CREATE POLICY "order_items_insert_own" ON public.order_items
  FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.customer_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "order_items_admin_all" ON public.order_items;
CREATE POLICY "order_items_admin_all" ON public.order_items
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "payments_select_own_or_admin" ON public.payments;
CREATE POLICY "payments_select_own_or_admin" ON public.payments
  FOR SELECT
  USING (customer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "payments_admin_all" ON public.payments;
CREATE POLICY "payments_admin_all" ON public.payments
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. POLÍTICAS: PRODUCCIÓN, BITÁCORA DE AVANCES Y REGISTRO DE HORAS
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "production_projects_select_own_or_admin" ON public.production_projects;
CREATE POLICY "production_projects_select_own_or_admin" ON public.production_projects
  FOR SELECT
  USING (customer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "production_projects_admin_all" ON public.production_projects;
CREATE POLICY "production_projects_admin_all" ON public.production_projects
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Los clientes solo ven hitos de SUS proyectos marcados como is_visible_to_customer = true
DROP POLICY IF EXISTS "production_updates_select_customer_visible" ON public.production_updates;
CREATE POLICY "production_updates_select_customer_visible" ON public.production_updates
  FOR SELECT
  USING (
    public.is_admin()
    OR (
      is_visible_to_customer = true
      AND EXISTS (
        SELECT 1 FROM public.production_projects p
        WHERE p.id = production_updates.project_id AND p.customer_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "production_updates_admin_all" ON public.production_updates;
CREATE POLICY "production_updates_admin_all" ON public.production_updates
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Registro de tiempo trabajado: 100% exclusivo para el administrador
DROP POLICY IF EXISTS "work_time_logs_admin_only" ON public.work_time_logs;
CREATE POLICY "work_time_logs_admin_only" ON public.work_time_logs
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. STORAGE BUCKETS PARA FOTOS DE PRODUCTOS Y AVANCES DE TEJIDO
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('product-images', 'product-images', true),
  ('production-updates', 'production-updates', true),
  ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Lectura pública de imágenes de productos y avances; subida/borrado solo admin
DROP POLICY IF EXISTS "storage_product_images_public_read" ON storage.objects;
CREATE POLICY "storage_product_images_public_read" ON storage.objects
  FOR SELECT USING (bucket_id IN ('product-images', 'production-updates', 'avatars'));

DROP POLICY IF EXISTS "storage_admin_write_products_and_updates" ON storage.objects;
CREATE POLICY "storage_admin_write_products_and_updates" ON storage.objects
  FOR ALL
  USING (bucket_id IN ('product-images', 'production-updates') AND public.is_admin())
  WITH CHECK (bucket_id IN ('product-images', 'production-updates') AND public.is_admin());

-- Cada usuario puede subir/actualizar su propio avatar en avatars/<user_id>/*
DROP POLICY IF EXISTS "storage_avatars_user_write" ON storage.objects;
CREATE POLICY "storage_avatars_user_write" ON storage.objects
  FOR ALL
  USING (bucket_id = 'avatars' AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin()))
  WITH CHECK (bucket_id = 'avatars' AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin()));
