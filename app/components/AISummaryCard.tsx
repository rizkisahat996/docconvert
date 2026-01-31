'use client';

import React, { useState } from 'react';
import styles from './AISummaryCard.module.css';

interface AISummaryCardProps {
    extractedText: string;
}

type SummaryState = 'idle' | 'loading' | 'success' | 'error';

export default function AISummaryCard({ extractedText }: AISummaryCardProps) {
    const [state, setState] = useState<SummaryState>('idle');
    const [summary, setSummary] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const generateSummary = async () => {
        setState('loading');
        setError(null);

        try {
            const response = await fetch('/api/summarize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text: extractedText }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to generate summary');
            }

            const data = await response.json();
            setSummary(data.summary);
            setState('success');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Summary unavailable right now');
            setState('error');
        }
    };

    const handleCopy = async () => {
        if (summary) {
            await navigator.clipboard.writeText(summary);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleRetry = () => {
        setState('idle');
        setError(null);
    };

    if (state === 'idle') {
        return (
            <div className={styles.container}>
                <button className={styles.generateBtn} onClick={generateSummary}>
                    <span className={styles.sparkle}>✨</span>
                    Generate AI Summary
                </button>
            </div>
        );
    }

    if (state === 'loading') {
        return (
            <div className={`${styles.card} animate-fadeIn`}>
                <div className={styles.header}>
                    <span className={styles.sparkle}>✨</span>
                    <span className={styles.title}>Analyzing document...</span>
                </div>
                <div className={styles.skeletonContainer}>
                    <div className={`${styles.skeleton} ${styles.skeletonLong}`} />
                    <div className={`${styles.skeleton} ${styles.skeletonMedium}`} />
                    <div className={`${styles.skeleton} ${styles.skeletonShort}`} />
                    <div className={`${styles.skeleton} ${styles.skeletonMedium}`} />
                </div>
            </div>
        );
    }

    if (state === 'error') {
        return (
            <div className={`${styles.card} ${styles.error} animate-fadeIn`}>
                <div className={styles.errorContent}>
                    <svg className={styles.errorIcon} viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <div>
                        <p className={styles.errorTitle}>Summary unavailable</p>
                        <p className={styles.errorMessage}>{error}</p>
                    </div>
                </div>
                <button className={styles.retryBtn} onClick={handleRetry}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className={`${styles.card} animate-fadeIn`}>
            <div className={styles.header}>
                <div className={styles.titleGroup}>
                    <span className={styles.sparkle}>✨</span>
                    <span className={styles.title}>Document Summary</span>
                    <span className={styles.badge}>AI-Generated</span>
                </div>
                <button
                    className={styles.copyBtn}
                    onClick={handleCopy}
                    title="Copy summary"
                >
                    {copied ? (
                        <svg viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                    ) : (
                        <svg viewBox="0 0 20 20" fill="currentColor">
                            <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                            <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                        </svg>
                    )}
                </button>
            </div>

            <div className={styles.content}>
                <p className={styles.summaryText}>{summary}</p>
            </div>

            <div className={styles.disclaimer}>
                <svg viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <span>This summary was generated by AI and may not capture all details. Please review the original document for accuracy.</span>
            </div>
        </div>
    );
}
