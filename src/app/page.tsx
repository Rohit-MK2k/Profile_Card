import { getPublicProfile } from './actions/profile';
import { PortfolioHeader } from '@/components/portfolio/portfolio-header';
import { ProfileIntro } from '@/components/portfolio/profile-intro';
import { SkillGroups } from '@/components/portfolio/skill-groups';
import { SummaryForm } from '@/components/portfolio/summary-form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { PublicProfile } from '@/packages/profile/models/PublicProfile';

export default async function PortfolioPage() {
  let profile: PublicProfile | null = null;
  try {
    profile = await getPublicProfile();
  } catch {
    // Keep the page available when the profile cannot be loaded.
  }

  return (
    <>
      <PortfolioHeader />
      <main className="mx-auto max-w-[1120px] space-y-6 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        {profile ? (
          <>
            <ProfileIntro profile={profile} />
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]">
              <SummaryForm />
              <SkillGroups skills={profile.skills} />
            </div>
          </>
        ) : (
          <Alert>
            <AlertTitle>Profile unavailable</AlertTitle>
            <AlertDescription>The profile could not be loaded. Please refresh the page to try again.</AlertDescription>
          </Alert>
        )}
      </main>
    </>
  );
}
