export interface Goal {
  id: string;
  title: string;
  status: string;
  description?: string | null;
  target_date?: string | null;
  user_id: string;
}