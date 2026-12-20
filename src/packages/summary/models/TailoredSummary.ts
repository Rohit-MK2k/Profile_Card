import type { Skill } from '../../profile/models/Skill';

export interface TailoredSummary {
  summary: string;
  relevantSkills: Skill[];
}
