export type UserRole = 'customer' | 'admin';

export type OrderStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'in_production'
  | 'ready_for_shipping'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'refunded';
export type PaymentMethod = 'yape' | 'plin' | 'card' | 'bank_transfer' | 'cash';

export type ProductionStage =
  | 'queued'
  | 'dyeing_yarn'
  | 'knitting'
  | 'blocking_finishing'
  | 'quality_check'
  | 'completed'
  | 'paused'
  | 'cancelled';

export type ProjectPriority = 'normal' | 'high' | 'urgent';

export interface SavedMeasurements {
  chest_cm?: number;
  length_cm?: number;
  sleeve_cm?: number;
  head_or_hand_cm?: number;
}

export interface ShippingAddress {
  street?: string;
  district?: string;
  city?: string;
  reference?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  shipping_address: ShippingAddress;
  saved_measurements: SavedMeasurements;
  created_at: string;
  updated_at: string;
}

export interface ProductionTimelineUpdate {
  id: string;
  stage: ProductionStage;
  title: string;
  message: string;
  photo_url: string | null;
  progress_percent: number | null;
  created_at: string;
}

export interface CustomerProjectTracking {
  project_id: string;
  project_code: string;
  order_id: string;
  order_number: string;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  customer_id: string;
  title: string;
  category_label: string;
  is_bespoke: boolean;
  stage: ProductionStage;
  stage_label: string;
  progress_percent: number;
  estimated_hours: number;
  cover_photo_url: string | null;
  current_stage_note: string | null;
  target_completion_date: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  primary_swatch_name: string;
  primary_swatch_hex: string;
  secondary_swatch_name: string | null;
  size_label: string;
  measurements: SavedMeasurements;
  addons: Record<string, unknown>;
  unit_price: number;
  timeline_updates: ProductionTimelineUpdate[];
}

export interface AdminDashboardKpis {
  total_revenue_received: number;
  revenue_current_month: number;
  pending_revenue: number;
  projects_queued_count: number;
  projects_in_progress_count: number;
  projects_completed_count: number;
  projects_paused_count: number;
  total_active_orders: number;
  total_customers: number;
  total_hours_worked: number;
  hours_worked_current_month: number;
  backlog_estimated_hours: number;
  avg_hours_per_completed_project: number;
}

export interface AdminProductionBoardItem {
  project_id: string;
  project_code: string;
  order_id: string;
  order_number: string;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  title: string;
  category_label: string;
  is_bespoke: boolean;
  stage: ProductionStage;
  board_column: 'queued' | 'in_progress' | 'completed' | 'paused' | 'cancelled';
  priority: ProjectPriority;
  queue_position: number;
  progress_percent: number;
  estimated_hours: number;
  actual_hours_worked: number;
  actual_minutes_worked: number;
  item_value: number;
  primary_swatch_name: string;
  primary_swatch_hex: string;
  secondary_swatch_name: string | null;
  size_label: string;
  measurements: SavedMeasurements;
  addons: Record<string, unknown>;
  client_notes: string | null;
  target_completion_date: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminMonthlyMetric {
  month_key: string;
  month_label: string;
  revenue_received: number;
  orders_created: number;
  products_completed: number;
  hours_worked: number;
}

export interface AdminCategoryPerformance {
  category_label: string;
  is_bespoke: boolean;
  total_projects: number;
  completed_projects: number;
  total_billed: number;
  total_hours_worked: number;
}

export interface WorkTimeLog {
  id: string;
  project_id: string;
  artisan_id: string | null;
  stage: ProductionStage;
  started_at: string;
  ended_at: string | null;
  duration_minutes: number;
  notes: string | null;
}
