import type { Profile } from '../../profile/models/Profile';
import type { SummaryAIClient } from '../generators/SummaryGenerator';
import type { OpenRouterConfig } from '../config/OpenRouterConfig';

function professionalContext(profile: Profile) {
  return {
    name: profile.name,
    professionalRole: profile.professionalRole,
    bio: profile.bio,
    skills: profile.skills.map(({ name, category }) => ({ name, category })),
    workExperience: profile.workExperience.map(({ company, role, startDate, endDate, responsibilities, achievements }) =>
      ({ company, role, startDate, endDate, responsibilities, achievements })),
    projects: profile.projects.map(({ name, description, technologies, contributions, outcomes }) =>
      ({ name, description, technologies, contributions, outcomes })),
    education: profile.education.map(({ institution, degree, fieldOfStudy, startDate, graduationDate }) =>
      ({ institution, degree, fieldOfStudy, startDate, graduationDate })),
    certifications: profile.certifications.map(({ name, issuingOrganization, issueDate }) =>
      ({ name, issuingOrganization, issueDate })),
    additionalAchievements: profile.additionalAchievements ?? [],
  };
}

function parseCompletion(payload: unknown): unknown {
  if (typeof payload === 'object' && payload !== null && 'error' in payload) {
    throw new Error(`OpenRouter returned an error: ${JSON.stringify(payload.error)}`);
  }
  if (typeof payload !== 'object' || payload === null ||
      !('choices' in payload) || !Array.isArray(payload.choices)) {
    throw new Error('Invalid completion');
  }
  const choice: unknown = payload.choices[0];
  if (typeof choice === 'object' && choice !== null && 'error' in choice) {
    throw new Error(`OpenRouter completion failed: ${JSON.stringify(choice.error)}`);
  }
  if (typeof choice !== 'object' || choice === null ||
      ('finish_reason' in choice && choice.finish_reason !== 'stop') ||
      !('message' in choice) || typeof choice.message !== 'object' || choice.message === null ||
      !('content' in choice.message) || typeof choice.message.content !== 'string' || !choice.message.content.trim()) {
    throw new Error('Invalid completion');
  }
  return JSON.parse(choice.message.content) as unknown;
}

export class OpenRouterSummaryClient implements SummaryAIClient {
  constructor(private readonly apiKey: string | undefined, private readonly config: OpenRouterConfig) {}

  async generate({ profile, jobDescription }: { profile: Profile; jobDescription: string }): Promise<unknown> {
    if (!this.apiKey?.trim()) throw new Error('OpenRouter API key is not configured');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.timeoutMs);
    try {
      const response = await fetch(this.config.endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.config.model,
          temperature: this.config.temperature,
          stream: false,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content: this.config.systemPrompt,
            },
            { role: 'user', content: JSON.stringify({ profile: professionalContext(profile), jobDescription }) },
          ],
        }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const body = await response.text();
        throw new Error(`OpenRouter returned HTTP ${response.status}: ${body}`);
      }
      return parseCompletion(await response.json());
    } catch (cause) {
      throw new Error('OpenRouter summary request failed', { cause });
    } finally {
      clearTimeout(timeout);
    }
  }
}
