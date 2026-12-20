import type { PublicProfile } from '@/packages/profile/models/PublicProfile';
import { Card, CardContent } from '@/components/ui/card';

export function ProfileIntro({ profile }: { profile: PublicProfile }) {
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();

  return (
    <Card className="profile-hero gap-0 overflow-hidden py-0 shadow-sm">
      <CardContent className="flex flex-col gap-5 px-5 py-6 sm:flex-row sm:gap-6 sm:px-8 sm:py-8">
        <div
          aria-hidden="true"
          className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-700 text-2xl font-semibold tracking-tight text-white shadow-sm sm:size-20 sm:text-3xl"
        >
          {initials}
        </div>
        <div className="min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Professional profile</p>
          <h1 className="break-words text-3xl font-bold tracking-tight sm:text-4xl">{profile.name}</h1>
          <p className="mt-1 text-lg font-medium text-primary">{profile.professionalRole}</p>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">{profile.bio}</p>
        </div>
      </CardContent>
    </Card>
  );
}
