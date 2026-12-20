import type { Skill } from './Skill';

export interface PublicProfile {
  name: string;
  professionalRole: string;
  bio: string;
  skills: Skill[];
}
