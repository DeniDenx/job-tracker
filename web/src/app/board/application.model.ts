export const STATUSES = ['applied', 'interview', 'offer', 'rejected'] as const;
export type ApplicationStatus = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  applied: 'Отправлено',
  interview: 'Собеседование',
  offer: 'Оффер',
  rejected: 'Отказ',
};

export interface Application {
  id: number;
  company: string;
  position: string;
  url: string | null;
  salary: string | null;
  status: ApplicationStatus;
  notes: string | null;
  createdAt: string;
}

export interface NewApplication {
  company: string;
  position: string;
  url?: string;
  salary?: string;
}

export interface ApplicationInput {
  company: string;
  position: string;
  salary: string | null;
  url: string | null;
  notes: string | null;
}
