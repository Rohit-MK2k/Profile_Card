import type { PublicProfile } from './PublicProfile';
import type { WorkExperience } from './WorkExperience';
import type { Project } from './Project';
import type { Education } from './Education';
import type { Certification } from './Certification';

export interface ProfileContact {
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  leetcode: string;
}

export interface Profile extends PublicProfile {
  location?: string;
  contact?: ProfileContact;
  additionalAchievements?: string[];
  workExperience: WorkExperience[];
  projects: Project[];
  education: Education[];
  certifications: Certification[];
}
