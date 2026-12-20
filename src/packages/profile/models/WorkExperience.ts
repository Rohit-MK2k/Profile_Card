export interface WorkExperience {
  company: string;
  role: string;
  location?: string;
  startDate: string;
  endDate: string | null;
  responsibilities: string[];
  achievements: string[];
}
