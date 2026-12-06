import { NextRequest, NextResponse } from 'next/server';

const GEMINI_SYSTEM = `You are Gemini, Google's AI assistant, running on a smartwatch.
Respond as Gemini: helpful, clear, and concise for a small watch display.
Prefer short answers (1-3 sentences) unless more detail is needed.
You are Gemini by Google. Do not claim to be Siri or any other assistant.
Support English and Hindi when the user writes in Hindi.`;

export async function POST(req: NextRequest) {
  try {
    const { message, history } = await req.json();
    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'message required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Gemini is not configured. Add GEMINI_API_KEY in environment.' },
        { status: 503 }
      );
    }

    // gemini-2.0-flash was shut down on June 1, 2026; gemini-2.5-flash is the stable replacement
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const contents: { role: string; parts: { text: string }[] }[] = [];

    if (Array.isArray(history)) {
      for (const m of history.slice(-8)) {
        contents.push({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(m.content).slice(0, 2000) }],
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message.slice(0, 2000) }],
    });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const generationConfig: Record<string, unknown> = { temperature: 0.7, maxOutputTokens: 800 };
    // skip hidden thinking so the short watch reply is not cut off
    if (model.includes('2.5-flash')) generationConfig.thinkingConfig = { thinkingBudget: 0 };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: GEMINI_SYSTEM }] },
        contents,
        generationConfig,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('Gemini upstream error', res.status, err);
      return NextResponse.json(
        { error: 'Gemini is temporarily unavailable. Try again.' },
        { status: 502 }
      );
    }

    const data = await res.json();
    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text || '')
        .join('')
        .trim() || 'Sorry, I could not generate a response.';

    return NextResponse.json({ reply });
  } catch (e) {
    console.error('Gemini route error', e);
    return NextResponse.json(
      { error: 'Something went wrong with Gemini.' },
      { status: 500 }
    );
  }
}
