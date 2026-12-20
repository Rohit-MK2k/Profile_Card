import type { Profile } from '../models/Profile';
import type { PublicProfile } from '../models/PublicProfile';

export interface ProfileRepository {
  getPublicProfile(): Promise<PublicProfile>;
  getFullProfile(): Promise<Profile>;
}
