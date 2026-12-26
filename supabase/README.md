# Base de Datos en Supabase — Tejidos Conchita

Scripts SQL listos para ejecutar en el **SQL Editor** de tu proyecto de Supabase.

## Orden de ejecución

Ejecuta cada archivo en el **SQL Editor** de Supabase respetando este orden:

1. **`01_schema.sql`** — Crea los tipos `ENUM`, tablas (`profiles`, catálogo, atelier a medida, `orders`, `order_items`, `payments`, `production_projects`, `production_updates`, `work_time_logs`) y triggers automáticos:
   - Crea automáticamente el perfil en `public.profiles` cuando un usuario se registra en Supabase Auth.
   - Protege `profiles.role` para que ningún cliente pueda elevarse a `admin`.
   - Genera códigos legibles (`TC-2026-0001` para órdenes y `PRJ-2026-0001` para proyectos).
   - Al insertar un `order_item`, crea automáticamente el proyecto en la cola del taller (`production_projects`) y su primer hito visible en el perfil del cliente (`production_updates`).
   - Recalcula automáticamente `actual_minutes_worked` al registrar sesiones de tiempo y el `payment_status` al registrar pagos.
2. **`02_rls_and_storage.sql`** — Activa **Row Level Security (RLS)** en todas las tablas y crea los buckets públicos de Storage (`product-images`, `production-updates`, `avatars`):
   - **Clientes (`customer`)**: ven el catálogo, crean sus pedidos, ven únicamente sus pedidos/pagos y los hitos de avance de sus prendas con `is_visible_to_customer = true`.
   - **Administrador (`admin`)**: acceso completo a pedidos, pagos, cola de producción, notas internas y `work_time_logs`.
3. **`03_views_and_rpc.sql`** — Crea las vistas seguras (`security_invoker = true`) y funciones RPC:
   - **Perfil del Cliente**: `v_customer_project_tracking` (estado en español, porcentaje de avance, foto más reciente e historial completo `timeline_updates`).
   - **Dashboard del Administrador**:
     - `v_admin_dashboard_kpis`: dinero ingresado total y del mes, saldos pendientes, proyectos en cola / en progreso / terminados, horas trabajadas totales y del mes, y carga pendiente en horas.
     - `v_admin_production_board`: tablero Kanban/lista de todos los proyectos clasificados en `queued`, `in_progress` y `completed`.
     - `v_admin_monthly_metrics`: serie de los últimos 12 meses (ingresos, órdenes, productos terminados y horas trabajadas) lista para gráficos.
     - `v_admin_category_performance`: ingresos, proyectos y horas por categoría.
     - **RPCs de taller**: `admin_advance_project_stage(...)`, `admin_start_work_session(...)` y `admin_stop_work_session(...)`.
4. **`04_seed.sql`** — Carga los 8 tintes botánicos, los 8 productos del catálogo actual y todas las opciones del Atelier a Medida (prendas, fibras, puntos y acabados).

## Crear tu primer usuario Administrador

1. Regístrate normalmente desde Supabase Auth (o desde la app cuando conectemos el login).
2. Ejecuta esta consulta en el **SQL Editor** de Supabase con tu correo:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'tu-correo@ejemplo.com';
```
