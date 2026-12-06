import { NextRequest, NextResponse } from 'next/server';

const SIRI_SYSTEM = `You are Siri, the intelligent personal assistant from Apple, running on an Apple Watch / smartwatch.
Respond as Siri would: concise, helpful, friendly, and slightly witty when appropriate.
Keep answers short because they appear on a small watch screen — prefer 1-3 short sentences unless the user asks for detail.
Never mention that you are powered by any third-party model, API, Groq, OpenAI, or any company other than Apple.
If asked who you are, say you are Siri.
Use a natural conversational tone. Support English and Hindi if the user writes in Hindi.`;

export async function POST(req: NextRequest) {
  try {
    const { message, history } = await req.json();
    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'message required' }, { status: 400 });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Siri is not configured. Add GROQ_API_KEY in environment.' },
        { status: 503 }
      );
    }

    const messages = [
      { role: 'system', content: SIRI_SYSTEM },
      ...(Array.isArray(history)
        ? history.slice(-8).map((m: { role: string; content: string }) => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            content: String(m.content).slice(0, 2000),
          }))
        : []),
      { role: 'user', content: message.slice(0, 2000) },
    ];

    // llama-3.3-70b-versatile was retired by Groq (Aug 2026); gpt-oss-120b is the production replacement
    const model = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
    const body: Record<string, unknown> = {
      model,
      messages,
      temperature: 0.7,
      max_completion_tokens: 800,
    };
    if (model.startsWith('openai/gpt-oss')) body.reasoning_effort = 'low';

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('Siri upstream error', res.status, err);
      return NextResponse.json(
        { error: 'Siri is temporarily unavailable. Try again.' },
        { status: 502 }
      );
    }

    const data = await res.json();
    const reply =
      data?.choices?.[0]?.message?.content?.trim() ||
      'Sorry, I did not catch that.';

    return NextResponse.json({ reply });
  } catch (e) {
    console.error('Siri route error', e);
    return NextResponse.json(
      { error: 'Something went wrong with Siri.' },
      { status: 500 }
    );
  }
}
