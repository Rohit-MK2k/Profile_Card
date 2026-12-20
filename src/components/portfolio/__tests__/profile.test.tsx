/** @jest-environment jsdom */
import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import { ProfileIntro } from '../profile-intro';
import { SkillGroups } from '../skill-groups';

describe('Portfolio profile', () => {
  it('renders public information and groups skills by category', () => {
    const profile = {
      name: 'Alex Example',
      professionalRole: 'Engineer',
      bio: 'Builds applications.',
      skills: [{ name: 'TypeScript', category: 'Languages' }, { name: 'React' }],
    };
    render(<><ProfileIntro profile={profile} /><SkillGroups skills={profile.skills} /></>);
    expect(screen.getByRole('heading', { name: 'Alex Example' })).toBeInTheDocument();
    expect(screen.getByText('Engineer')).toBeInTheDocument();
    expect(screen.getByText('Builds applications.')).toBeInTheDocument();
    const languages = screen.getByRole('heading', { name: 'Languages' }).closest('section')!;
    expect(within(languages).getByText('TypeScript')).toBeInTheDocument();
    const other = screen.getByRole('heading', { name: 'Other skills' }).closest('section')!;
    expect(within(other).getByText('React')).toBeInTheDocument();
  });
});
