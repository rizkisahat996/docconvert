import { NextRequest, NextResponse } from 'next/server';
import ConvertApi from 'convertapi';
import fs from 'fs';
import path from 'path';
import os from 'os';

export const maxDuration = 60;

// Dynamic imports for extraction libraries to avoid bundling issues
async function getPdfParse() {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('pdf-parse');
}

async function getMammoth() {
    return import('mammoth');
}

type ConversionType = 'pdf-docx' | 'pdf-txt' | 'docx-pdf' | 'docx-txt' | 'txt-pdf';

function getConversionType(sourceType: string, targetFormat: string): ConversionType | null {
    const key = `${sourceType}-${targetFormat}`;
    const validTypes: ConversionType[] = ['pdf-docx', 'pdf-txt', 'docx-pdf', 'docx-txt', 'txt-pdf'];
    return validTypes.includes(key as ConversionType) ? (key as ConversionType) : null;
}

function getSourceType(file: File): string | null {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension === 'pdf' || file.type === 'application/pdf') return 'pdf';
    if (extension === 'docx' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return 'docx';
    if (extension === 'txt' || file.type === 'text/plain') return 'txt';
    return null;
}

// Dedicated extraction function for Summarization support
async function extractTextForSummary(buffer: Buffer, type: string): Promise<string> {
    try {
        console.log(`Attempting text extraction for ${type} summarization...`);

        if (type === 'txt') {
            return buffer.toString('utf-8');
        }

        if (type === 'pdf') {
            const pdfParseModule = await getPdfParse();
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let pdfParse = (pdfParseModule as any).default || pdfParseModule;

            if (typeof pdfParse !== 'function') {
                // Fallback: Check for PDFParse named export which happens in some bundling scenarios
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                if ((pdfParse as any).PDFParse) {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    pdfParse = (pdfParse as any).PDFParse;
                }
            }

            if (typeof pdfParse !== 'function') {
                throw new Error(`pdf-parse resolution failed. Import type: ${typeof pdfParse}`);
            }

            let data;
            try {
                data = await pdfParse(buffer);
            } catch (e: unknown) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const err = e as any;
                if (err.message && err.message.includes("cannot be invoked without 'new'")) {
                    data = await new pdfParse(buffer);
                } else {
                    throw e;
                }
            }
            const text = data.text || '';
            return text;
        }

        if (type === 'docx') {
            const mammoth = await getMammoth();
            // extractRawText is faster and sufficient for summary
            const result = await mammoth.extractRawText({ buffer });
            return result.value || '';
        }

    } catch (error) {
        console.error(`Text extraction failed for ${type}:`, error);
    }

    return '';
}

export async function POST(request: NextRequest) {
    let tempInputPath = '';
    let tempOutputDir = '';
    let debugTextPath = '';

    try {
        const formData = await request.formData();
        const file = formData.get('file') as File | null;
        const targetFormat = formData.get('targetFormat') as string | null;

        // 1. Validation
        if (!file || !targetFormat) {
            return NextResponse.json({ error: 'Missing file or target format' }, { status: 400 });
        }

        const apiKey = process.env.CONVERT_API_SECRET;
        if (!apiKey) {
            return NextResponse.json(
                {
                    error: 'Server configuration error. Missing CONVERT_API_SECRET.',
                    details: 'Sign up at https://www.convertapi.com/ to get a free key.'
                },
                { status: 500 }
            );
        }

        const sourceType = getSourceType(file);
        if (!sourceType) {
            return NextResponse.json({ error: 'Unsupported file format' }, { status: 415 });
        }

        const conversionType = getConversionType(sourceType, targetFormat);
        if (!conversionType) {
            return NextResponse.json({ error: `Cannot convert ${sourceType} to ${targetFormat}` }, { status: 400 });
        }

        // 2. Prepare file
        const buffer = Buffer.from(await file.arrayBuffer());
        const tempDir = os.tmpdir();
        const timestamp = Date.now();
        const fileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');

        tempInputPath = path.join(tempDir, `input_${timestamp}_${fileName}`);
        tempOutputDir = path.join(tempDir, `output_${timestamp}`);

        await fs.promises.writeFile(tempInputPath, buffer);
        await fs.promises.mkdir(tempOutputDir, { recursive: true });

        // 3. Parallel Execution: ConvertAPI + Text Extraction
        // We do extraction in parallel purely for the Summary feature
        // It does not block the conversion call setup, but we await both before responding to simplify logic

        const conversionPromise = (async () => {
            console.log(`Converting ${sourceType} to ${targetFormat} via ConvertAPI...`);
            const convertapi = new ConvertApi(apiKey);
            const result = await convertapi.convert(
                targetFormat,
                { File: tempInputPath },
                sourceType
            );
            return result.saveFiles(tempOutputDir);
        })();

        const extractionPromise = extractTextForSummary(buffer, sourceType);

        const [conversionFiles, extractedText] = await Promise.all([
            conversionPromise,
            extractionPromise
        ]);

        // 4. Debug/Verification: Persist extracted text
        // As requested: "Persist the extracted TXT output (temporary or debug location is fine)"
        if (extractedText) {
            debugTextPath = path.join(tempDir, `debug_text_${timestamp}.txt`);
            await fs.promises.writeFile(debugTextPath, extractedText);
            console.log(`[DEBUG] Extracted text persisted to: ${debugTextPath} (${extractedText.length} chars)`);
        } else {
            console.log(`[DEBUG] No text extracted (or empty) for ${file.name}`);
        }

        // 5. Handle Result
        const outputFile = conversionFiles[0];
        const outputBuffer = await fs.promises.readFile(outputFile);

        // Clean up
        try {
            if (tempInputPath) await fs.promises.unlink(tempInputPath);
            if (tempOutputDir) await fs.promises.rm(tempOutputDir, { recursive: true, force: true });
            if (debugTextPath) await fs.promises.unlink(debugTextPath); // Optional cleanup of debug file
        } catch { /* ignore */ }

        // 6. Respond
        const newFileName = fileName.replace(/\.[^/.]+$/, `.${targetFormat}`);

        let mimeType = 'application/octet-stream';
        if (targetFormat === 'pdf') mimeType = 'application/pdf';
        if (targetFormat === 'docx') mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        if (targetFormat === 'txt') mimeType = 'text/plain';

        return new NextResponse(new Uint8Array(outputBuffer), {
            status: 200,
            headers: {
                'Content-Type': mimeType,
                'Content-Disposition': `attachment; filename="${newFileName}"`,
                // Pass extracted text for AI Summary feature regardless of output format
                'X-Extracted-Text': extractedText
                    ? Buffer.from(extractedText.slice(0, 50000)).toString('base64')
                    : '',
            },
        });

    } catch (error) {
        // Cleanup
        try {
            if (tempInputPath) await fs.promises.unlink(tempInputPath);
            if (tempOutputDir) await fs.promises.rm(tempOutputDir, { recursive: true, force: true });
        } catch { /* ignore */ }

        console.error('Conversion error:', error);

        const errorMessage = error instanceof Error ? error.message : String(error);
        return NextResponse.json(
            { error: 'Conversion failed', details: errorMessage },
            { status: 500 }
        );
    }
}
