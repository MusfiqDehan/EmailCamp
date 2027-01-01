export interface Campaign {
  id: string;
  name: string;
  subject?: string;
  status: string;
  stats_sent: number;
  stats_delivered: number;
  stats_opened: number;
  stats_clicked: number;
  stats_total_recipients: number;
  created_at: string;
  updated_at: string;
  scheduled_at?: string | null;
  [key: string]: unknown;
}
