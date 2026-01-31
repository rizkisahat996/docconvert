import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 30;
export const dynamic = 'force-dynamic';

/**
 * AI Provider: Groq
 * Model: llama-3.3-70b-versatile
 * API: OpenAI-compatible chat completions
 * Free Tier: Yes, generous limits (30 RPM, 14400 RPD)
 * API Key: Get from https://console.groq.com (no credit card required)
 * 
 * Why llama-3.3-70b-versatile:
 * - Currently supported (as of January 2026)
 * - High quality text generation
 * - 128k context window (handles very long documents)
 * - Available on free tier
 * - Fast inference on Groq LPUs
 * - Excellent at summarization tasks
 * 
 * Alternatives if this model is deprecated:
 * - llama-3.1-8b-instant (faster, slightly lower quality)
 * - Check https://console.groq.com/docs/models for current list
 */

const MAX_AI_INPUT_CHARS = 4000; // llama-3.3 has 128k context, 4k chars is ~1k tokens (very safe)

// Simple in-memory rate limiting map
const requestCounts = new Map<string, { count: number; resetTime: number }>();
const LIMIT_PER_MINUTE = 10; // Conservative client-side limit

function checkRateLimit(ip: string): boolean {
    const now = Date.now();
    const record = requestCounts.get(ip);

    if (!record || now > record.resetTime) {
        requestCounts.set(ip, { count: 1, resetTime: now + 60000 });
        return true;
    }

    if (record.count >= LIMIT_PER_MINUTE) {
        return false;
    }

    record.count++;
    return true;
}

function prepareTextForAI(text: string): string {
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (cleaned.length <= MAX_AI_INPUT_CHARS) return cleaned;

    // For long docs, take start and end
    const part = Math.floor(MAX_AI_INPUT_CHARS / 2);
    return cleaned.slice(0, part) + '\n\n[... content truncated ...]\n\n' + cleaned.slice(-part);
}

async function generateSummaryWithGroq(text: string, apiKey: string): Promise<string> {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'system',
                    content: 'You are a professional document summarizer. Provide concise, informative summaries.'
                },
                {
                    role: 'user',
                    content: `Summarize the following document in 2-3 sentences, highlighting the key points:\n\n${text}`
                }
            ],
            max_tokens: 200,
            temperature: 0.3,
        }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error('Groq API Error:', response.status, errorText);
        throw new Error(`Groq API returned ${response.status}: ${errorText.slice(0, 200)}`);
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        throw new Error('Invalid response format from Groq API');
    }

    return data.choices[0].message.content.trim();
}

export async function POST(request: NextRequest) {
    // Check configuration
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
        return NextResponse.json(
            { error: 'AI features are not configured. Please add GROQ_API_KEY to .env.local' },
            { status: 503 }
        );
    }

    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    if (!checkRateLimit(ip)) {
        return NextResponse.json(
            { error: 'Too many requests. Please try again in a minute.' },
            { status: 429 }
        );
    }

    try {
        const body = await request.json();
        const { text } = body;

        // Validation
        if (!text || typeof text !== 'string') {
            return NextResponse.json({ error: 'No text provided' }, { status: 400 });
        }

        if (text.length < 50) {
            return NextResponse.json(
                { error: 'Document content is too short to summarize' },
                { status: 400 }
            );
        }

        const preparedText = prepareTextForAI(text);
        const summary = await generateSummaryWithGroq(preparedText, apiKey);

        return NextResponse.json({ summary });

    } catch (error) {
        console.error('Summarize API error:', error);

        const msg = error instanceof Error ? error.message : String(error);

        // Handle specific error cases
        if (msg.includes('401') || msg.includes('Invalid API key')) {
            return NextResponse.json(
                { error: 'Invalid API key. Please check your GROQ_API_KEY configuration.' },
                { status: 503 }
            );
        }

        if (msg.includes('429')) {
            return NextResponse.json(
                { error: 'API rate limit exceeded. Please try again later.' },
                { status: 429 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to generate summary. Please try again.' },
            { status: 500 }
        );
    }
}

// Allow frontend to check if AI is enabled
export async function GET() {
    return NextResponse.json({ enabled: !!process.env.GROQ_API_KEY });
}
