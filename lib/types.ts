export type Subject = {
  id: string;
  name: string;
  topics: string[];
  completed_topics: string[];
  difficulty: string;
  exam_date: string;
};
export type Task = {
  id: string;
  subject_id: string;
  title: string;
  date: string;
  minutes: number;
  completed: boolean;
};
export type Attempt = {
  id: string;
  subject_id: string;
  score: number;
  created_at: string;
};
export type Profile = {
  name: string;
  daily_hours: number;
  preferred_time: string;
  auto_adjust: boolean;
};
export type Data = {
  subjects: Subject[];
  tasks: Task[];
  attempts: Attempt[];
  profile: Profile;
  logs: {
    id: string;
    action: string;
    reason: string;
    created_at: string;
    status?: string;
    details?: {
      previous: Record<string, number>;
      updated: Record<string, number>;
    };
  }[];
};
