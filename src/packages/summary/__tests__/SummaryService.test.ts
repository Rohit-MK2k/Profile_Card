import fixture from '../../../../tests/fixtures/profile.json';
import type { ProfileRepository } from '../../profile/repositories/ProfileRepository';
import type { SummaryGenerator } from '../generators/SummaryGenerator';
import { InvalidJobDescriptionError, SummaryService } from '../SummaryService';

const result = { summary: 'Experienced with TypeScript.', relevantSkills: [fixture.skills[0]] };

function dependencies() {
  const repository: ProfileRepository = {
    getPublicProfile: jest.fn(),
    getFullProfile: jest.fn().mockResolvedValue(fixture),
  };
  const generator: SummaryGenerator = { generate: jest.fn().mockResolvedValue(result) };
  return { repository, generator, service: new SummaryService(repository, generator) };
}

describe('SummaryService', () => {
  it('retrieves full context and delegates generation', async () => {
    const { repository, generator, service } = dependencies();
    await expect(service.generateSummary('TypeScript engineer')).resolves.toEqual(result);
    expect(repository.getFullProfile).toHaveBeenCalledTimes(1);
    expect(repository.getPublicProfile).not.toHaveBeenCalled();
    expect(generator.generate).toHaveBeenCalledTimes(1);
    expect(generator.generate).toHaveBeenCalledWith(fixture, 'TypeScript engineer');
  });

  it.each(['', '   ', '\n'])('rejects empty input before accessing dependencies', async input => {
    const { repository, generator, service } = dependencies();
    await expect(service.generateSummary(input)).rejects.toBeInstanceOf(InvalidJobDescriptionError);
    expect(repository.getFullProfile).not.toHaveBeenCalled();
    expect(generator.generate).not.toHaveBeenCalled();
  });

  it('does not generate when the repository fails', async () => {
    const { repository, generator, service } = dependencies();
    jest.mocked(repository.getFullProfile).mockRejectedValue(new Error('missing'));
    await expect(service.generateSummary('Developer')).rejects.toThrow('Unable to generate summary');
    expect(generator.generate).not.toHaveBeenCalled();
  });

  it('reports generator failure', async () => {
    const { generator, service } = dependencies();
    jest.mocked(generator.generate).mockRejectedValue(new Error('provider failed'));
    await expect(service.generateSummary('Developer')).rejects.toThrow('Unable to generate summary');
  });

  it('passes each new JD to the generator', async () => {
    const { generator, service } = dependencies();
    await service.generateSummary('First role');
    await service.generateSummary('Second role');
    expect(generator.generate).toHaveBeenLastCalledWith(fixture, 'Second role');
  });
});
