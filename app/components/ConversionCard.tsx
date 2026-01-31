'use client';

import React from 'react';
import styles from './ConversionCard.module.css';

export type FileType = 'pdf' | 'docx' | 'txt';
export type ConversionTarget = 'pdf' | 'docx' | 'txt';

interface ConversionCardProps {
    file: File;
    selectedTarget: ConversionTarget | null;
    onTargetSelect: (target: ConversionTarget) => void;
    onConvert: () => void;
    onRemove: () => void;
    isConverting: boolean;
}

const FILE_ICONS: Record<FileType, React.ReactNode> = {
    pdf: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
    ),
    docx: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
    ),
    txt: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
    ),
};

const FILE_TYPE_COLORS: Record<FileType, string> = {
    pdf: '#ef4444',
    docx: '#3b82f6',
    txt: '#10b981',
};

export function getFileType(file: File): FileType | null {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension === 'pdf' || file.type === 'application/pdf') return 'pdf';
    if (extension === 'docx' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return 'docx';
    if (extension === 'txt' || file.type === 'text/plain') return 'txt';
    return null;
}

export function getAvailableTargets(fileType: FileType): ConversionTarget[] {
    switch (fileType) {
        case 'pdf':
            return ['docx', 'txt'];
        case 'docx':
            return ['pdf'];
        case 'txt':
            return ['pdf'];
        default:
            return [];
    }
}

function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export default function ConversionCard({
    file,
    selectedTarget,
    onTargetSelect,
    onConvert,
    onRemove,
    isConverting,
}: ConversionCardProps) {
    const fileType = getFileType(file);

    if (!fileType) return null;

    const availableTargets = getAvailableTargets(fileType);
    const showSizeWarning = file.size > 2 * 1024 * 1024;

    return (
        <div className={`${styles.card} animate-scaleIn`}>
            <div className={styles.header}>
                <div className={styles.fileInfo}>
                    <div
                        className={styles.iconWrapper}
                        style={{ '--file-color': FILE_TYPE_COLORS[fileType] } as React.CSSProperties}
                    >
                        {FILE_ICONS[fileType]}
                    </div>
                    <div className={styles.details}>
                        <p className={styles.fileName}>{file.name}</p>
                        <div className={styles.meta}>
                            <span className={styles.fileType}>{fileType.toUpperCase()}</span>
                            <span className={styles.dot}>•</span>
                            <span className={styles.fileSize}>{formatFileSize(file.size)}</span>
                            {showSizeWarning && (
                                <>
                                    <span className={styles.dot}>•</span>
                                    <span className={styles.warning}>May take longer</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <button
                    className={styles.removeBtn}
                    onClick={onRemove}
                    disabled={isConverting}
                    aria-label="Remove file"
                >
                    <svg viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>

            <div className={styles.conversion}>
                <p className={styles.label}>Convert to:</p>
                <div className={styles.targets}>
                    {availableTargets.map((target) => (
                        <button
                            key={target}
                            className={`${styles.targetBtn} ${selectedTarget === target ? styles.selected : ''}`}
                            onClick={() => onTargetSelect(target)}
                            disabled={isConverting}
                            aria-pressed={selectedTarget === target}
                        >
                            <span className={styles.targetIcon}>
                                {FILE_ICONS[target]}
                            </span>
                            <span className={styles.targetLabel}>{target.toUpperCase()}</span>
                        </button>
                    ))}
                </div>
            </div>

            <button
                className={`btn btn-primary btn-lg ${styles.convertBtn}`}
                onClick={onConvert}
                disabled={!selectedTarget || isConverting}
            >
                {isConverting ? (
                    <>
                        <span className="spinner" />
                        Converting...
                    </>
                ) : (
                    <>
                        <svg className="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                        </svg>
                        Convert File
                    </>
                )}
            </button>
        </div>
    );
}
