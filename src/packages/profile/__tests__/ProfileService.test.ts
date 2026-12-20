import { ProfileService } from '../ProfileService';
import type { ProfileRepository } from '../repositories/ProfileRepository';
import type { PublicProfile } from '../models/PublicProfile';
import fixture from '../../../../tests/fixtures/profile.json';

const publicProfile: PublicProfile = {
  name: fixture.name, professionalRole: fixture.professionalRole,
  bio: fixture.bio, skills: fixture.skills,
};

describe('ProfileService', () => {
  it('returns only the public representation', async () => {
    const repository: ProfileRepository = {
      getPublicProfile: jest.fn().mockResolvedValue(publicProfile),
      getFullProfile: jest.fn(),
    };
    await expect(new ProfileService(repository).getPublicProfile()).resolves.toEqual(publicProfile);
    expect(repository.getPublicProfile).toHaveBeenCalledTimes(1);
    expect(repository.getFullProfile).not.toHaveBeenCalled();
  });

  it('propagates repository failures', async () => {
    const repository: ProfileRepository = {
      getPublicProfile: jest.fn().mockRejectedValue(new Error('unavailable')),
      getFullProfile: jest.fn(),
    };
    await expect(new ProfileService(repository).getPublicProfile()).rejects.toThrow('unavailable');
  });
});
