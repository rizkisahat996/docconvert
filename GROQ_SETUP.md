# AI Summarization - Groq Integration

## Overview

This application uses **Groq** for AI-powered document summarization. Groq provides extremely fast, free AI inference with no credit card required.

## Why Groq?

- ✅ **100% Free**: No credit card required
- ✅ **Generous Limits**: 30 requests/minute, 14,400 requests/day
- ✅ **Very Fast**: LPU-based inference (much faster than GPUs)
- ✅ **Reliable**: Stable API with high uptime
- ✅ **OpenAI Compatible**: Simple, standard API format

## Setup Instructions

### Step 1: Get Your Free API Key

1. Visit [console.groq.com](https://console.groq.com)
2. Sign up for a free account (no credit card required)
3. Navigate to the **API Keys** section
4. Click **"Create API Key"**
5. Copy your key (it starts with `gsk_`)

### Step 2: Configure the Application

1. Open `.env.local` in the project root
2. Add your Groq API key:

```bash
GROQ_API_KEY=gsk_your_actual_key_here
```

3. Save the file

### Step 3: Test the Integration

Run the setup verification script:

```bash
node setup-groq.js
```

If everything is configured correctly, you'll see:
- ✅ Success message
- A sample AI-generated summary
- Confirmation that the feature is ready

### Step 4: Start the Application

```bash
npm run dev
```

Visit `http://localhost:3000` and upload a document. The AI Summary feature will now work!

## Technical Details

### Model Used
- **Model**: `llama-3.3-70b-versatile`
- **Provider**: Groq
- **Max Context**: 128k tokens (very long documents supported)
- **Response Limit**: 200 tokens (for summaries)
- **Status**: Currently supported (as of January 2026)

### API Endpoint
- **URL**: `https://api.groq.com/openai/v1/chat/completions`
- **Method**: POST
- **Format**: OpenAI-compatible chat completion

### Rate Limits (Free Tier)
- **Per Minute**: 30 requests
- **Per Day**: 14,400 requests
- **Client-Side Limit**: 10 requests/minute (implemented in code)

## Troubleshooting

### "AI features are not configured"
- Ensure `GROQ_API_KEY` is added to `.env.local`
- Restart your dev server after adding the key

### "Invalid API key"
- Check that the key starts with `gsk_`
- Ensure there are no extra spaces or quotes
- Verify the key wasn't expired or deleted in Groq console

### "Rate limit exceeded"
- Free tier allows 30 req/min
- Wait 60 seconds before trying again
- Consider upgrading to paid tier if needed (though free tier is generous)

## Alternative Providers

If Groq doesn't work for your use case, these are viable alternatives:

1. **Cohere** (https://cohere.ai)
   - Free trial tier
   - Dedicated summarization endpoint
   - Requires API key

2. **Together AI** (https://together.ai)
   - Free trial tier
   - Multiple model options
   - May require credit card for extended use

## Support

- Groq Documentation: https://console.groq.com/docs
- API Status: https://status.groq.com
- Discord Community: Available through Groq console

## Migration from Hugging Face

This implementation replaces the previous Hugging Face integration due to:
- HF Inference API deprecation (410 errors)
- Router endpoint unavailability (404 errors)
- Better reliability and performance with Groq
