import { getPublicProfile } from '../../src/app/actions/profile';
import { ProfileService } from '../../src/packages/profile/ProfileService';
import fixture from '../fixtures/profile.json';

describe('profile action', () => {
  afterEach(() => jest.restoreAllMocks());

  it('delegates to the profile service', async () => {
    const { name, professionalRole, bio, skills } = fixture;
    const publicProfile = { name, professionalRole, bio, skills };
    const getProfile = jest.spyOn(ProfileService.prototype, 'getPublicProfile').mockResolvedValue(publicProfile);
    await expect(getPublicProfile()).resolves.toEqual(publicProfile);
    expect(getProfile).toHaveBeenCalledTimes(1);
  });

  it('propagates service failure', async () => {
    jest.spyOn(ProfileService.prototype, 'getPublicProfile').mockRejectedValue(new Error('unavailable'));
    await expect(getPublicProfile()).rejects.toThrow('unavailable');
  });
});
