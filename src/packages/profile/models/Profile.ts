import type { PublicProfile } from './PublicProfile';
import type { WorkExperience } from './WorkExperience';
import type { Project } from './Project';
import type { Education } from './Education';
import type { Certification } from './Certification';

export interface Profile extends PublicProfile {
  workExperience: WorkExperience[];
  projects: Project[];
  education: Education[];
  certifications: Certification[];
}
