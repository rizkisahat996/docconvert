'use client';

import React from 'react';
import styles from './ResultCard.module.css';
import type { ConversionTarget } from './ConversionCard';

interface ResultCardProps {
    originalFileName: string;
    targetFormat: ConversionTarget;
    downloadUrl: string;
    onConvertAnother: () => void;
    extractedText?: string;
    onGenerateSummary?: () => void;
    aiEnabled?: boolean;
}

export default function ResultCard({
    originalFileName,
    targetFormat,
    downloadUrl,
    onConvertAnother,
    extractedText,
    onGenerateSummary,
    aiEnabled = false,
}: ResultCardProps) {
    const newFileName = originalFileName.replace(/\.[^/.]+$/, `.${targetFormat}`);

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = newFileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className={`${styles.card} animate-scaleIn`}>
            <div className={styles.successIcon}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>

            <h2 className={styles.title}>Conversion Complete!</h2>
            <p className={styles.description}>Your file has been successfully converted.</p>

            <div className={styles.fileCard}>
                <div className={styles.fileIcon}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                </div>
                <div className={styles.fileInfo}>
                    <p className={styles.fileName}>{newFileName}</p>
                    <span className={styles.formatBadge}>{targetFormat.toUpperCase()}</span>
                </div>
            </div>

            <div className={styles.actions}>
                <button
                    className={`btn btn-primary btn-lg ${styles.downloadBtn}`}
                    onClick={handleDownload}
                >
                    <svg className="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Download File
                </button>

                <button
                    className={`btn btn-secondary ${styles.anotherBtn}`}
                    onClick={onConvertAnother}
                >
                    <svg className="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Convert Another
                </button>
            </div>

            {aiEnabled && extractedText && onGenerateSummary && (
                <div className={styles.aiSection}>
                    <button
                        className={styles.aiButton}
                        onClick={onGenerateSummary}
                    >
                        <span className={styles.sparkle}>✨</span>
                        Generate AI Summary
                    </button>
                </div>
            )}
        </div>
    );
}
