import { readFile } from 'node:fs/promises';
import type { Profile } from '../models/Profile';
import type { PublicProfile } from '../models/PublicProfile';
import type { ProfileRepository } from './ProfileRepository';

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function strings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string');
}

function fields(value: unknown, names: string[]): value is Record<string, unknown> {
  return record(value) && names.every(name => typeof value[name] === 'string' && (value[name] as string).trim().length > 0);
}

function list(value: unknown, check: (item: unknown) => boolean): boolean {
  return Array.isArray(value) && value.every(check);
}

function optionalString(value: unknown): boolean {
  return value === undefined || (typeof value === 'string' && value.trim().length > 0);
}

function isProfile(value: unknown): value is Profile {
  return fields(value, ['name', 'professionalRole', 'bio']) &&
    optionalString(value.location) &&
    (value.contact === undefined || fields(value.contact, ['email', 'phone', 'linkedin', 'github', 'leetcode'])) &&
    (value.additionalAchievements === undefined || strings(value.additionalAchievements)) &&
    list(value.skills, item => fields(item, ['name']) && (item.category === undefined || typeof item.category === 'string')) &&
    list(value.workExperience, item => fields(item, ['company', 'role', 'startDate']) &&
      optionalString(item.location) &&
      (item.endDate === null || typeof item.endDate === 'string') &&
      strings(item.responsibilities) && strings(item.achievements)) &&
    list(value.projects, item => fields(item, ['name', 'description']) &&
      strings(item.technologies) && strings(item.contributions) && strings(item.outcomes)) &&
    list(value.education, item => fields(item, ['institution', 'degree', 'fieldOfStudy', 'graduationDate']) &&
      optionalString(item.location) && optionalString(item.startDate)) &&
    list(value.certifications, item => fields(item, ['name', 'issuingOrganization', 'issueDate']));
}

export class FileProfileRepository implements ProfileRepository {
  constructor(private readonly filePath: string) {}

  async getFullProfile(): Promise<Profile> {
    try {
      const data: unknown = JSON.parse(await readFile(this.filePath, 'utf8'));
      if (!isProfile(data)) throw new Error('Invalid profile data');
      return data;
    } catch (cause) {
      throw new Error('Unable to load profile', { cause });
    }
  }

  async getPublicProfile(): Promise<PublicProfile> {
    const { name, professionalRole, bio, skills } = await this.getFullProfile();
    return { name, professionalRole, bio, skills: skills.map(({ name, category }) =>
      category === undefined ? { name } : { name, category }) };
  }
}
