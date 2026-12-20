import type { PublicProfile } from './models/PublicProfile';
import type { ProfileRepository } from './repositories/ProfileRepository';

export class ProfileService {
  constructor(private readonly repository: ProfileRepository) {}

  getPublicProfile(): Promise<PublicProfile> {
    return this.repository.getPublicProfile();
  }
}
