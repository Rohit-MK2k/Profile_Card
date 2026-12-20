'use server';

import { createProfileRepository } from '../../packages/profile/createProfileRepository';
import { ProfileService } from '../../packages/profile/ProfileService';

export async function getPublicProfile() {
  return new ProfileService(createProfileRepository()).getPublicProfile();
}
