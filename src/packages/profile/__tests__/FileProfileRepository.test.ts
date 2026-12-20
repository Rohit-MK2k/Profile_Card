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
