import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { FileProfileRepository } from '../repositories/FileProfileRepository';
import fixture from '../../../../tests/fixtures/profile.json';

describe('FileProfileRepository', () => {
  let directory: string;
  let file: string;
  let repository: FileProfileRepository;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(tmpdir(), 'portfolio-test-'));
    file = path.join(directory, 'profile.json');
    repository = new FileProfileRepository(file);
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('returns full context and projects public fields', async () => {
    await writeFile(file, JSON.stringify(fixture));
    await expect(repository.getFullProfile()).resolves.toEqual(fixture);
    const { name, professionalRole, bio, skills } = fixture;
    await expect(repository.getPublicProfile()).resolves.toEqual({ name, professionalRole, bio, skills });
  });

  it('accepts empty lists and optional skill categories', async () => {
    const profile = { ...fixture, skills: [{ name: 'React' }], workExperience: [], projects: [], education: [], certifications: [] };
    await writeFile(file, JSON.stringify(profile));
    await expect(repository.getFullProfile()).resolves.toEqual(profile);
  });

  it('preserves optional resume metadata only in the full profile', async () => {
    const profile = {
      ...fixture,
      location: 'Example City',
      contact: {
        email: 'example@example.com',
        phone: '12345',
        linkedin: 'https://example.com/linkedin',
        github: 'https://example.com/github',
        leetcode: 'https://example.com/leetcode',
      },
      additionalAchievements: ['Example achievement'],
      workExperience: fixture.workExperience.map(item => ({ ...item, location: 'Example City' })),
      education: fixture.education.map(item => ({ ...item, location: 'Example City', startDate: '2018-09' })),
    };
    await writeFile(file, JSON.stringify(profile));
    await expect(repository.getFullProfile()).resolves.toEqual(profile);
    const { name, professionalRole, bio, skills } = fixture;
    await expect(repository.getPublicProfile()).resolves.toEqual({ name, professionalRole, bio, skills });
  });

  it.each([
    { location: 42 },
    { contact: { email: 'example@example.com' } },
    { additionalAchievements: [42] },
    { workExperience: [{ ...fixture.workExperience[0], location: false }] },
    { education: [{ ...fixture.education[0], startDate: 2020 }] },
  ])('rejects invalid optional metadata', async changes => {
    await writeFile(file, JSON.stringify({ ...fixture, ...changes }));
    await expect(repository.getFullProfile()).rejects.toThrow('Unable to load profile');
  });

  it('loads the application profile JSON', async () => {
    const applicationRepository = new FileProfileRepository(path.join(process.cwd(), 'data', 'profile.json'));
    const profile = await applicationRepository.getFullProfile();
    expect(profile.name.trim()).not.toBe('');
    expect(profile.skills.length).toBeGreaterThan(0);
    await expect(applicationRepository.getPublicProfile()).resolves.toEqual({
      name: profile.name,
      professionalRole: profile.professionalRole,
      bio: profile.bio,
      skills: profile.skills,
    });
  });

  it('reports a missing file', async () => {
    await expect(repository.getFullProfile()).rejects.toThrow('Unable to load profile');
  });

  it.each(['{', '{}', JSON.stringify({ ...fixture, skills: [{ name: 5 }] }),
    JSON.stringify({ ...fixture, workExperience: [{ ...fixture.workExperience[0], endDate: 42 }] })])(
    'rejects invalid profile data', async contents => {
      await writeFile(file, contents);
      await expect(repository.getFullProfile()).rejects.toThrow('Unable to load profile');
    },
  );
});
