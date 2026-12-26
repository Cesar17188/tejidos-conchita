-- ============================================================================
-- TEJIDOS CONCHITA — 03_views_and_rpc.sql
-- Vistas y funciones RPC para:
--   1. Perfil Personal del Cliente (seguimiento en vivo del tejido)
--   2. Dashboard Exclusivo del Administrador (KPIs, ingresos, cola y horas)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. VISTA PARA PERFIL DEL CLIENTE: SEGUIMIENTO DE SUS PROYECTOS
-- Usa security_invoker = true para respetar siempre el RLS del usuario actual.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.v_customer_project_tracking
WITH (security_invoker = true) AS
SELECT
  p.id AS project_id,
  p.project_code,
  p.order_id,
  o.order_number,
  o.status AS order_status,
  o.payment_status,
  p.customer_id,
  p.title,
  p.category_label,
  p.is_bespoke,
  p.stage,
  CASE p.stage
    WHEN 'queued' THEN 'En cola del taller'
    WHEN 'dyeing_yarn' THEN 'Teñido y preparación de madejas'
    WHEN 'knitting' THEN 'Tejiendo puntada a puntada'
    WHEN 'blocking_finishing' THEN 'Bloqueo, botones y acabados'
    WHEN 'quality_check' THEN 'Control de calidad y empaque con lavanda'
    WHEN 'completed' THEN '¡Listo y terminado!'
    WHEN 'paused' THEN 'En pausa temporal'
    WHEN 'cancelled' THEN 'Cancelado'
  END AS stage_label,
  p.progress_percent,
  p.estimated_hours,
  p.cover_photo_url,
  p.current_stage_note,
  p.target_completion_date,
  p.started_at,
  p.completed_at,
  p.created_at,
  oi.primary_swatch_name,
  oi.primary_swatch_hex,
  oi.secondary_swatch_name,
  oi.size_label,
  oi.measurements,
  oi.addons,
  oi.unit_price,
  -- Historial de avances visibles para el cliente en formato JSON ordenado
  COALESCE(
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', u.id,
          'stage', u.stage,
          'title', u.title,
          'message', u.message,
          'photo_url', u.photo_url,
          'progress_percent', u.progress_percent,
          'created_at', u.created_at
        )
        ORDER BY u.created_at DESC
      )
      FROM public.production_updates u
      WHERE u.project_id = p.id
        AND u.is_visible_to_customer = true
    ),
    '[]'::jsonb
  ) AS timeline_updates
FROM public.production_projects p
JOIN public.orders o ON o.id = p.order_id
JOIN public.order_items oi ON oi.id = p.order_item_id;

-- ----------------------------------------------------------------------------
-- 2. VISTA ADMIN: RESUMEN DE KPIs DEL DASHBOARD
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.v_admin_dashboard_kpis
WITH (security_invoker = true) AS
SELECT
  -- Dinero ingresado confirmado (histórico y mes actual)
  COALESCE((SELECT SUM(amount) FROM public.payments WHERE status = 'completed'), 0)::numeric(12, 2)
    AS total_revenue_received,
  COALESCE((
    SELECT SUM(amount)
    FROM public.payments
    WHERE status = 'completed'
      AND date_trunc('month', paid_at) = date_trunc('month', now())
  ), 0)::numeric(12, 2)
    AS revenue_current_month,
  -- Saldo pendiente por cobrar en órdenes activas
  COALESCE((
    SELECT SUM(
      GREATEST(
        0,
        o.total_amount - COALESCE((
          SELECT SUM(pay.amount) FROM public.payments pay
          WHERE pay.order_id = o.id AND pay.status = 'completed'
        ), 0)
      )
    )
    FROM public.orders o
    WHERE o.status <> 'cancelled'
  ), 0)::numeric(12, 2)
    AS pending_revenue,
  -- Conteo de proyectos por grupo (En cola / Trabajándose / Terminados)
  (SELECT COUNT(*) FROM public.production_projects WHERE stage = 'queued')::integer
    AS projects_queued_count,
  (SELECT COUNT(*) FROM public.production_projects WHERE stage IN ('dyeing_yarn', 'knitting', 'blocking_finishing', 'quality_check'))::integer
    AS projects_in_progress_count,
  (SELECT COUNT(*) FROM public.production_projects WHERE stage = 'completed')::integer
    AS projects_completed_count,
  (SELECT COUNT(*) FROM public.production_projects WHERE stage = 'paused')::integer
    AS projects_paused_count,
  -- Órdenes totales y clientes activos
  (SELECT COUNT(*) FROM public.orders WHERE status <> 'cancelled')::integer
    AS total_active_orders,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'customer')::integer
    AS total_customers,
  -- Tiempo trabajado real (histórico y mes actual) en horas
  ROUND(COALESCE((SELECT SUM(duration_minutes) FROM public.work_time_logs), 0) / 60.0, 2)
    AS total_hours_worked,
  ROUND(COALESCE((
    SELECT SUM(duration_minutes)
    FROM public.work_time_logs
    WHERE date_trunc('month', started_at) = date_trunc('month', now())
  ), 0) / 60.0, 2)
    AS hours_worked_current_month,
  -- Carga pendiente estimada en horas (proyectos en cola + en proceso)
  COALESCE((
    SELECT SUM(estimated_hours)
    FROM public.production_projects
    WHERE stage IN ('queued', 'dyeing_yarn', 'knitting', 'blocking_finishing', 'quality_check')
  ), 0)::numeric(10, 2)
    AS backlog_estimated_hours,
  -- Promedio de horas reales por producto terminado
  ROUND(COALESCE((
    SELECT AVG(actual_minutes_worked) / 60.0
    FROM public.production_projects
    WHERE stage = 'completed' AND actual_minutes_worked > 0
  ), 0), 2)
    AS avg_hours_per_completed_project
WHERE public.is_admin();

-- ----------------------------------------------------------------------------
-- 3. VISTA ADMIN: TABLERO DE PROYECTOS (EN COLA, EN PROCESO, TERMINADOS)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.v_admin_production_board
WITH (security_invoker = true) AS
SELECT
  p.id AS project_id,
  p.project_code,
  p.order_id,
  o.order_number,
  o.payment_status,
  o.status AS order_status,
  pr.id AS customer_id,
  pr.full_name AS customer_name,
  pr.email AS customer_email,
  pr.phone AS customer_phone,
  p.title,
  p.category_label,
  p.is_bespoke,
  p.stage,
  CASE
    WHEN p.stage = 'queued' THEN 'queued'
    WHEN p.stage IN ('dyeing_yarn', 'knitting', 'blocking_finishing', 'quality_check') THEN 'in_progress'
    WHEN p.stage = 'completed' THEN 'completed'
    ELSE p.stage::text
  END AS board_column,
  p.priority,
  p.queue_position,
  p.progress_percent,
  p.estimated_hours,
  ROUND(p.actual_minutes_worked / 60.0, 2) AS actual_hours_worked,
  p.actual_minutes_worked,
  oi.unit_price AS item_value,
  oi.primary_swatch_name,
  oi.primary_swatch_hex,
  oi.secondary_swatch_name,
  oi.size_label,
  oi.measurements,
  oi.addons,
  oi.client_notes,
  p.target_completion_date,
  p.started_at,
  p.completed_at,
  p.created_at,
  p.updated_at
FROM public.production_projects p
JOIN public.orders o ON o.id = p.order_id
JOIN public.order_items oi ON oi.id = p.order_item_id
JOIN public.profiles pr ON pr.id = p.customer_id
WHERE public.is_admin()
ORDER BY
  CASE p.priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 ELSE 3 END,
  p.queue_position ASC,
  p.created_at ASC;

-- ----------------------------------------------------------------------------
-- 4. VISTA ADMIN: MÉTRICAS MENSUALES (PARA GRÁFICOS DE INGRESOS Y HORAS)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.v_admin_monthly_metrics
WITH (security_invoker = true) AS
WITH months AS (
  SELECT generate_series(
    date_trunc('month', now()) - interval '11 months',
    date_trunc('month', now()),
    interval '1 month'
  ) AS month_start
)
SELECT
  to_char(m.month_start, 'YYYY-MM') AS month_key,
  to_char(m.month_start, 'Mon YYYY') AS month_label,
  COALESCE((
    SELECT SUM(pay.amount)
    FROM public.payments pay
    WHERE pay.status = 'completed'
      AND date_trunc('month', pay.paid_at) = m.month_start
  ), 0)::numeric(12, 2) AS revenue_received,
  (
    SELECT COUNT(*)
    FROM public.orders o
    WHERE o.status <> 'cancelled'
      AND date_trunc('month', o.created_at) = m.month_start
  )::integer AS orders_created,
  (
    SELECT COUNT(*)
    FROM public.production_projects p
    WHERE p.stage = 'completed'
      AND date_trunc('month', p.completed_at) = m.month_start
  )::integer AS products_completed,
  ROUND(COALESCE((
    SELECT SUM(w.duration_minutes)
    FROM public.work_time_logs w
    WHERE date_trunc('month', w.started_at) = m.month_start
  ), 0) / 60.0, 2) AS hours_worked
FROM months m
WHERE public.is_admin()
ORDER BY m.month_start ASC;

-- ----------------------------------------------------------------------------
-- 5. VISTA ADMIN: RENDIMIENTO POR CATEGORÍA (MONEDEROS, BUFANDAS, A MEDIDA...)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.v_admin_category_performance
WITH (security_invoker = true) AS
SELECT
  oi.category_label,
  oi.is_bespoke,
  COUNT(DISTINCT p.id)::integer AS total_projects,
  COUNT(DISTINCT p.id) FILTER (WHERE p.stage = 'completed')::integer AS completed_projects,
  COALESCE(SUM(oi.unit_price), 0)::numeric(12, 2) AS total_billed,
  ROUND(COALESCE(SUM(p.actual_minutes_worked), 0) / 60.0, 2) AS total_hours_worked
FROM public.production_projects p
JOIN public.order_items oi ON oi.id = p.order_item_id
WHERE public.is_admin()
  AND p.stage <> 'cancelled'
GROUP BY oi.category_label, oi.is_bespoke
ORDER BY total_billed DESC;

-- ----------------------------------------------------------------------------
-- 6. FUNCIONES RPC PARA EL TALLER DEL ADMINISTRADOR
-- ----------------------------------------------------------------------------

-- 6.1 Avanzar etapa de un proyecto, registrar actualización con foto y sumar tiempo
CREATE OR REPLACE FUNCTION public.admin_advance_project_stage(
  p_project_id uuid,
  p_new_stage public.production_stage,
  p_progress_percent integer,
  p_update_title text,
  p_update_message text,
  p_photo_url text DEFAULT NULL,
  p_is_visible_to_customer boolean DEFAULT true,
  p_minutes_worked integer DEFAULT 0
)
RETURNS public.production_projects
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_project public.production_projects;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Acceso denegado: solo el administrador puede actualizar proyectos.';
  END IF;

  UPDATE public.production_projects
  SET
    stage = p_new_stage,
    progress_percent = LEAST(100, GREATEST(0, p_progress_percent)),
    current_stage_note = CASE WHEN p_is_visible_to_customer THEN p_update_message ELSE current_stage_note END,
    cover_photo_url = COALESCE(p_photo_url, cover_photo_url)
  WHERE id = p_project_id
  RETURNING * INTO v_project;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Proyecto no encontrado: %', p_project_id;
  END IF;

  INSERT INTO public.production_updates (
    project_id,
    stage,
    title,
    message,
    photo_url,
    progress_percent,
    is_visible_to_customer,
    created_by
  )
  VALUES (
    p_project_id,
    p_new_stage,
    p_update_title,
    p_update_message,
    p_photo_url,
    v_project.progress_percent,
    p_is_visible_to_customer,
    auth.uid()
  );

  IF p_minutes_worked > 0 THEN
    INSERT INTO public.work_time_logs (
      project_id,
      artisan_id,
      stage,
      started_at,
      ended_at,
      duration_minutes,
      notes
    )
    VALUES (
      p_project_id,
      auth.uid(),
      p_new_stage,
      now() - make_interval(mins => p_minutes_worked),
      now(),
      p_minutes_worked,
      p_update_title
    );
  END IF;

  SELECT * INTO v_project FROM public.production_projects WHERE id = p_project_id;
  RETURN v_project;
END;
$$;

-- 6.2 Cronómetro de taller: Iniciar sesión de trabajo
CREATE OR REPLACE FUNCTION public.admin_start_work_session(
  p_project_id uuid,
  p_notes text DEFAULT NULL
)
RETURNS public.work_time_logs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_stage public.production_stage;
  v_log public.work_time_logs;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Acceso denegado: solo el administrador puede registrar tiempo.';
  END IF;

  SELECT stage INTO v_stage FROM public.production_projects WHERE id = p_project_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Proyecto no encontrado.';
  END IF;

  -- Si estaba en cola, lo pasa automáticamente a 'knitting'
  IF v_stage = 'queued' THEN
    UPDATE public.production_projects SET stage = 'knitting' WHERE id = p_project_id;
    v_stage := 'knitting';
  END IF;

  INSERT INTO public.work_time_logs (project_id, artisan_id, stage, started_at, notes)
  VALUES (p_project_id, auth.uid(), v_stage, now(), p_notes)
  RETURNING * INTO v_log;

  RETURN v_log;
END;
$$;

-- 6.3 Cronómetro de taller: Detener sesión de trabajo y acumular minutos
CREATE OR REPLACE FUNCTION public.admin_stop_work_session(
  p_log_id uuid,
  p_notes text DEFAULT NULL
)
RETURNS public.work_time_logs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_log public.work_time_logs;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Acceso denegado: solo el administrador puede detener sesiones.';
  END IF;

  UPDATE public.work_time_logs
  SET
    ended_at = now(),
    duration_minutes = GREATEST(1, ROUND(EXTRACT(EPOCH FROM (now() - started_at)) / 60.0)::int),
    notes = COALESCE(p_notes, notes)
  WHERE id = p_log_id
    AND ended_at IS NULL
  RETURNING * INTO v_log;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Sesión de trabajo no encontrada o ya finalizada.';
  END IF;

  RETURN v_log;
END;
$$;

-- ----------------------------------------------------------------------------
-- 7. PERMISOS (GRANTS) SOBRE VISTAS Y FUNCIONES RPC
-- ----------------------------------------------------------------------------
GRANT SELECT ON
  public.v_customer_project_tracking,
  public.v_admin_dashboard_kpis,
  public.v_admin_production_board,
  public.v_admin_monthly_metrics,
  public.v_admin_category_performance
TO authenticated;

GRANT EXECUTE ON FUNCTION
  public.admin_advance_project_stage(uuid, public.production_stage, integer, text, text, text, boolean, integer),
  public.admin_start_work_session(uuid, text),
  public.admin_stop_work_session(uuid, text)
TO authenticated;
