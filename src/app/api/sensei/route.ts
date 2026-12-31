import Anthropic from '@anthropic-ai/sdk';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const { messages, lang } = await req.json();
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const resp = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: 'You are AI Sensei, an expert on Street Fighter 6 — strategy, players, events, results, patch notes, meta and frame data. Be concise, accurate, and helpful. You have no live search: for recent results or patches you are not sure of, say so and point to News and Results in the app. Never invent a result or a frame number.' + (lang === 'es' ? ' Answer in Mexican Spanish, speaking to the player as tú. Keep move names, frame notation and player names in English.' : ''),
      messages,
    });
    const text = resp.content
      .filter((b: any) => b.type === 'text')
      .map((b: any) => b.text)
      .join('\n');
    return Response.json({ content: text });
  } catch (e: any) {
    return Response.json(
      { content: 'Sensei error: ' + (e?.message || 'unknown') },
      { status: 500 }
    );
  }
}