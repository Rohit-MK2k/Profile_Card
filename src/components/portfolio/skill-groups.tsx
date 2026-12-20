import { Layers3 } from 'lucide-react';
import type { Skill } from '@/packages/profile/models/Skill';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function SkillGroups({ skills }: { skills: Skill[] }) {
  const groups = new Map<string, Skill[]>();
  for (const skill of skills) {
    const category = skill.category?.trim() || 'Other skills';
    groups.set(category, [...(groups.get(category) ?? []), skill]);
  }

  return (
    <Card className="min-w-0 lg:col-start-1 lg:row-start-1">
      <CardHeader>
        <div className="mb-1 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Layers3 className="size-5" aria-hidden="true" />
          </span>
          <CardTitle><h2 className="text-xl">Technical skills</h2></CardTitle>
        </div>
        <CardDescription>{skills.length} skills across {groups.size} categories</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {Array.from(groups, ([category, items]) => (
          <section key={category} className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{category}</h3>
            <div className="flex flex-wrap gap-2">
              {items.map(skill => (
                <Badge key={skill.name} variant="secondary" className="h-auto max-w-full whitespace-normal rounded-md px-2.5 py-1 text-xs">
                  {skill.name}
                </Badge>
              ))}
            </div>
          </section>
        ))}
        {!skills.length && <p className="text-sm text-muted-foreground">No technical skills listed.</p>}
      </CardContent>
    </Card>
  );
}
