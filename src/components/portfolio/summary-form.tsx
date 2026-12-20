'use client';

import { useState, type FormEvent } from 'react';
import { FileText, LoaderCircle, Sparkles, TriangleAlert } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { TailoredSummary } from '@/packages/summary/models/TailoredSummary';

function isSummary(value: unknown): value is TailoredSummary {
  if (typeof value !== 'object' || value === null || !('summary' in value) ||
      typeof value.summary !== 'string' || !value.summary.trim() ||
      !('relevantSkills' in value) || !Array.isArray(value.relevantSkills)) return false;
  return value.relevantSkills.every((skill: unknown) =>
    typeof skill === 'object' && skill !== null && 'name' in skill && typeof skill.name === 'string');
}

export function SummaryForm() {
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState<TailoredSummary | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    if (!jobDescription.trim()) {
      setError('Paste a job description before generating a summary.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const response = await fetch('/api/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription }),
      });
      if (!response.ok) throw new Error('Summary request failed');
      const data: unknown = await response.json();
      if (!isSummary(data)) throw new Error('Invalid summary response');
      setResult(data);
    } catch {
      setError('Unable to generate the summary. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function clear() {
    setJobDescription('');
    setResult(null);
    setError('');
  }

  return (
    <Card className="min-w-0 lg:col-start-2 lg:row-start-1">
      <CardHeader>
        <div className="mb-1 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <CardTitle><h2 className="text-xl">Tailor summary to a role</h2></CardTitle>
        </div>
        <CardDescription className="leading-6">
          Paste a job description to highlight the experience and skills most relevant to the role.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={submit} className="space-y-3">
          <Label htmlFor="job-description">Job description</Label>
          <Textarea
            id="job-description"
            placeholder="Paste the job description here..."
            value={jobDescription}
            onChange={event => setJobDescription(event.target.value)}
            disabled={loading}
            rows={7}
            className="min-h-40 resize-y bg-background/50"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={loading} className="h-10">
              {loading ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
              {loading ? 'Generating...' : 'Generate summary'}
            </Button>
            <Button type="button" variant="outline" onClick={clear} disabled={loading} className="h-10">
              Clear
            </Button>
          </div>
        </form>
        {error && (
          <Alert variant="destructive">
            <TriangleAlert aria-hidden="true" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <section aria-live="polite" aria-busy={loading} className="border-t pt-5">
          {result ? (
            <div className="space-y-3">
              <h2 className="font-semibold">Tailored summary</h2>
              <p className="whitespace-pre-wrap break-words text-sm leading-6">{result.summary}</p>
              <h3 className="text-sm font-semibold">Relevant skills</h3>
              {result.relevantSkills.length ? (
                <div className="flex flex-wrap gap-2">
                  {result.relevantSkills.map(skill => <Badge key={skill.name} variant="secondary">{skill.name}</Badge>)}
                </div>
              ) : <p className="text-sm text-muted-foreground">No matching skills identified.</p>}
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-xl border border-dashed bg-muted/40 p-4 text-muted-foreground">
              <FileText className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <p className="text-sm leading-6">{loading ? 'Generating your summary...' : 'Your tailored summary will appear here.'}</p>
            </div>
          )}
        </section>
      </CardContent>
    </Card>
  );
}
