import { createSummaryService } from '../../../packages/summary/createSummaryService';
import { InvalidJobDescriptionError } from '../../../packages/summary/SummaryService';

export const runtime = 'nodejs';

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (typeof body !== 'object' || body === null || !('jobDescription' in body) ||
      typeof body.jobDescription !== 'string') {
    return Response.json({ error: 'Job description is required' }, { status: 400 });
  }

  try {
    const result = await createSummaryService().generateSummary(body.jobDescription);
    return Response.json(result);
  } catch (error) {
    if (error instanceof InvalidJobDescriptionError) {
      return Response.json({ error: 'Job description is required' }, { status: 400 });
    }
    return Response.json({ error: 'Unable to generate summary' }, { status: 500 });
  }
}
