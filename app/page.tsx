'use client';

import React, { useState, useEffect, useCallback } from 'react';
import DropZone from './components/DropZone';
import ConversionCard, { ConversionTarget } from './components/ConversionCard';
import ProgressBar from './components/ProgressBar';
import ResultCard from './components/ResultCard';
import ErrorToast from './components/ErrorToast';
import AISummaryCard from './components/AISummaryCard';
import styles from './page.module.css';

type AppState = 'idle' | 'selected' | 'converting' | 'success';

export default function Home() {
  const [appState, setAppState] = useState<AppState>('idle');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState<ConversionTarget | null>(null);
  const [progress, setProgress] = useState(0);
  const [progressStatus, setProgressStatus] = useState('');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [aiEnabled, setAiEnabled] = useState(false);

  // Check if AI is enabled on mount
  useEffect(() => {
    fetch('/api/summarize')
      .then(res => res.json())
      .then(data => setAiEnabled(data.enabled))
      .catch(() => setAiEnabled(false));
  }, []);

  // Cleanup download URL on unmount
  useEffect(() => {
    return () => {
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
      }
    };
  }, [downloadUrl]);

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setTargetFormat(null);
    setAppState('selected');
    setError(null);
  }, []);

  const handleTargetSelect = useCallback((target: ConversionTarget) => {
    setTargetFormat(target);
  }, []);

  const handleRemove = useCallback(() => {
    setSelectedFile(null);
    setTargetFormat(null);
    setAppState('idle');
    setError(null);
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
  }, [downloadUrl]);

  const handleConvert = useCallback(async () => {
    if (!selectedFile || !targetFormat) return;

    setAppState('converting');
    setProgress(0);
    setProgressStatus('Preparing file...');
    setError(null);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          return 90;
        }
        const increment = Math.random() * 15 + 5;
        return Math.min(prev + increment, 90);
      });
    }, 300);

    // Update status messages
    setTimeout(() => setProgressStatus('Uploading document...'), 500);
    setTimeout(() => setProgressStatus('Converting format...'), 1500);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('targetFormat', targetFormat);

      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Conversion failed');
      }

      // Get extracted text from header
      const extractedTextBase64 = response.headers.get('X-Extracted-Text');
      if (extractedTextBase64) {
        try {
          const decodedText = Buffer.from(extractedTextBase64, 'base64').toString('utf-8');
          setExtractedText(decodedText);
        } catch {
          setExtractedText(null);
        }
      }

      // Get the blob and create download URL
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      setProgress(100);
      setProgressStatus('Complete!');
      setDownloadUrl(url);

      // Short delay to show 100% before transitioning
      setTimeout(() => {
        setAppState('success');
      }, 500);

    } catch (err) {
      clearInterval(progressInterval);
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setAppState('selected');
      setProgress(0);
    }
  }, [selectedFile, targetFormat]);

  const handleConvertAnother = useCallback(() => {
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
    }
    setSelectedFile(null);
    setTargetFormat(null);
    setDownloadUrl(null);
    setExtractedText(null);
    setProgress(0);
    setAppState('idle');
  }, [downloadUrl]);

  const handleDismissError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.logo}>
            <svg className={styles.logoIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            <h1 className={styles.title}>DocConvert</h1>
          </div>
          <p className={styles.subtitle}>Convert documents instantly. PDF, DOCX, TXT.</p>
        </header>

        {/* Main Content */}
        <div className={styles.content}>
          {appState === 'idle' && (
            <DropZone onFileSelect={handleFileSelect} />
          )}

          {appState === 'selected' && selectedFile && (
            <ConversionCard
              file={selectedFile}
              selectedTarget={targetFormat}
              onTargetSelect={handleTargetSelect}
              onConvert={handleConvert}
              onRemove={handleRemove}
              isConverting={false}
            />
          )}

          {appState === 'converting' && (
            <ProgressBar progress={progress} status={progressStatus} />
          )}

          {appState === 'success' && downloadUrl && selectedFile && targetFormat && (
            <>
              <ResultCard
                originalFileName={selectedFile.name}
                targetFormat={targetFormat}
                downloadUrl={downloadUrl}
                onConvertAnother={handleConvertAnother}
                extractedText={extractedText || undefined}
                aiEnabled={aiEnabled}
              />
              {aiEnabled && extractedText && (
                <AISummaryCard extractedText={extractedText} />
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <footer className={styles.footer}>
          <div className={styles.footerContent}>
            <div className={styles.footerBadges}>
              <span className={styles.footerBadge}>
                <svg viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
                </svg>
                Files never stored
              </span>
              <span className={styles.footerBadge}>
                <svg viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                </svg>
                Instant conversion
              </span>
              <span className={styles.footerBadge}>
                <svg viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                No signup required
              </span>
            </div>
          </div>
        </footer>
      </div>

      {/* Error Toast */}
      {error && (
        <ErrorToast message={error} onDismiss={handleDismissError} />
      )}
    </main>
  );
}
