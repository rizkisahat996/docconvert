# DocConvert - Document Conversion Web App

A production-ready document conversion system for **PDF ↔ DOCX** and **TXT ↔ PDF** conversions with AI-powered summarization, built with Next.js and deployed on Vercel.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## Features

### Core Conversions
- **PDF → DOCX** - Extract text from PDF to editable Word format
- **PDF → TXT** - Extract plain text from PDF documents
- **DOCX → PDF** - Convert Word documents to PDF via ConvertAPI
- **TXT → PDF** - Convert plain text files to formatted PDF

### AI Summary (Optional)
- **AI-powered summaries** - Generate concise document summaries using Groq
- **Free tier** - Uses Groq's free API (no credit card required)
- **Fast inference** - LPU-accelerated AI processing
- **Graceful degradation** - Works without AI configuration

### User Experience
- **No signup required** - Start converting immediately
- **Files never stored** - All processing happens in-memory
- **Instant conversion** - Fast serverless processing
- **Mobile-friendly** - Responsive design

## Live Demo

[https://docconvert.vercel.app](https://docconvert.vercel.app) *(if deployed)*

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** CSS Modules
- **Document Libraries:**
  - `pdf-parse` - PDF text extraction
  - `docx` - DOCX generation
  - `mammoth` - DOCX text extraction
  - `pdfkit` - PDF generation
- **AI:** Groq API (llama-3.3-70b-versatile)
- **Conversion API:** ConvertAPI (for DOCX → PDF)
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/docconvert.git
cd docconvert

# Install dependencies
npm install

# Create .env.local file (see Environment Variables below)
# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Environment Variables

Create a `.env.local` file in the project root:

```bash
# Required for DOCX → PDF conversion
CONVERT_API_SECRET=your-convert-api-secret

# Optional - for AI Summary feature
GROQ_API_KEY=your-groq-api-key
```

| Variable | Required | Description | How to Get |
|----------|----------|-------------|------------|
| `CONVERT_API_SECRET` | **Yes** | ConvertAPI secret for DOCX → PDF | [Get free key](https://www.convertapi.com/a/signup) (250 conversions/month free) |
| `GROQ_API_KEY` | No | Groq API key for AI summaries | [Get free key](https://console.groq.com) (30 req/min, 14,400/day free) |

**Note:** Without `CONVERT_API_SECRET`, DOCX → PDF conversions will fail. Without `GROQ_API_KEY`, the AI summary button will be hidden.

## Running Locally

### With Full Features

```bash
# 1. Add both API keys to .env.local
CONVERT_API_SECRET=your-key
GROQ_API_KEY=your-key

# 2. Install and run
npm install
npm run dev
```

### Without AI (Basic Conversion Only)

```bash
# 1. Add only ConvertAPI key to .env.local
CONVERT_API_SECRET=your-key

# 2. Install and run
npm install
npm run dev
# AI features will be disabled
```

## Deployment to Vercel

### One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/docconvert)

### Manual Deploy

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repository

3. **Add Environment Variables**
   - In Vercel project settings → Environment Variables
   - Add `CONVERT_API_SECRET` (required)
   - Add `GROQ_API_KEY` (optional)

4. **Deploy**
   - Vercel will automatically build and deploy
   - Your app will be live at `your-project.vercel.app`

### Vercel Configuration

The app is optimized for Vercel:
- ✅ No file system writes (except safe temp debug logs)
- ✅ All API keys from environment variables
- ✅ Serverless-compatible libraries
- ✅ Edge-ready Next.js App Router
- ✅ 60-second max duration for conversions

## AI Summary Feature

### Overview

The AI summary feature generates concise summaries of converted documents using the **Groq API**.

### Provider: Groq
- **Model:** `llama-3.3-70b-versatile`
- **Context:** 128k tokens (handles very long documents)
- **Speed:** Very fast (LPU-based inference)
- **Cost:** **Free** (30 requests/min, 14,400/day)
- **Setup:** No credit card required

### How It Works

1. Upload and convert a document
2. Click "Generate AI Summary"
3. AI analyzes the extracted text (up to ~4,000 characters)
4. Returns a 2-3 sentence summary highlighting key points

### Limitations

- **Text-only:** Only summarizes extracted text, not images/tables
- **Length limit:** Long documents are truncated to 4,000 characters
- **Scanned PDFs:** No OCR support, so image-based PDFs won't summarize well
- **AI accuracy:** Summaries are AI-generated, may miss nuances
- **Not a replacement:** Always read important documents in full

### Getting a Groq API Key

1. Visit [console.groq.com](https://console.groq.com)
2. Sign up (no credit card required)
3. Go to "API Keys" section
4. Create a new API key (starts with `gsk_`)
5. Add to `.env.local`: `GROQ_API_KEY=gsk_your_key`

See `GROQ_SETUP.md` for detailed setup instructions.

## Supported Conversions

| From | To | Method | Quality |
|------|-----|--------|---------|
| PDF | DOCX | Text extraction | Text-only, formatting simplified |
| PDF | TXT | Text extraction | Plain text, no formatting |
| DOCX | PDF | ConvertAPI | High quality, preserves formatting |
| TXT | PDF | PDF generation | Clean, formatted output |

## Known Limitations

1. **PDF → DOCX/TXT:**
   - Extracts text only, complex formatting is simplified
   - Tables and images may not convert perfectly
   - Scanned PDFs (OCR) not supported

2. **File Size:**
   - 5MB maximum per file (serverless constraint)

3. **Rate Limits:**
   - ConvertAPI: 250 conversions/month (free tier)
   - Groq AI: 30 requests/minute (free tier)

4. **Format Fidelity:**
   - PDF → DOCX loses complex layouts
   - Best for text-heavy documents

## Project Structure

```
docconvert/
├── app/
│   ├── api/
│   │   ├── convert/route.ts      # Document conversion endpoint
│   │   └── summarize/route.ts    # AI summary endpoint
│   ├── components/
│   │   ├── DropZone.tsx          # File upload
│   │   ├── ConversionCard.tsx    # Format selector
│   │   ├── ResultCard.tsx        # Download & results
│   │   └── AISummaryCard.tsx     # AI summary display
│   ├── globals.css               # Design system
│   ├── layout.tsx                # Root layout with SEO
│   └── page.tsx                  # Main application
├── .env.local                    # Environment variables (create this)
├── .env.example                  # Environment template
├── vercel.json                   # Vercel configuration
├── next.config.ts                # Next.js configuration
└── package.json
```

## Development

### Build for Production

```bash
npm run build
npm start
```

### Lint

```bash
npm run lint
```

### Test AI Setup

```bash
# Verify Groq API key is working
node setup-groq.js
```

## Architecture Decisions

### Why These Libraries?

| Library | Purpose | Why Chosen |
|---------|---------|------------|
| `pdf-parse` | PDF text extraction | Pure JS, serverless-compatible, reliable |
| `docx` | DOCX generation | No native dependencies, works in Vercel |
| `mammoth` | DOCX reading | Clean text extraction, stable |
| `pdfkit` | PDF generation | Streaming API, battle-tested |

### Trade-offs

- **Reliability over features:** Chose stable, pure-JS libraries over complex native dependencies
- **Serverless-first:** All processing in-memory, no file storage
- **Free tier friendly:** Works within Vercel and provider free tiers
- **Text focus:** Prioritized text conversion quality over complex formatting

## License

MIT License - see [LICENSE](LICENSE) for details.

## Author

Built as a technical demonstration for document conversion and AI integration capabilities.

---

**Privacy Note:** All files are processed entirely in-memory and are never stored on any server. Temporary debug logs may be written to the system temp directory but contain no sensitive data.
