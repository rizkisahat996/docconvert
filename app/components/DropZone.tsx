'use client';

import React, { useCallback, useState } from 'react';
import styles from './DropZone.module.css';

interface DropZoneProps {
    onFileSelect: (file: File) => void;
    disabled?: boolean;
}

const ALLOWED_TYPES: Record<string, string> = {
    'application/pdf': 'PDF',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
    'text/plain': 'TXT',
};

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];

export default function DropZone({ onFileSelect, disabled = false }: DropZoneProps) {
    const [isDragOver, setIsDragOver] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const validateFile = (file: File): boolean => {
        // Check file type
        const isValidType = Object.keys(ALLOWED_TYPES).includes(file.type);
        const hasValidExtension = ALLOWED_EXTENSIONS.some(ext =>
            file.name.toLowerCase().endsWith(ext)
        );

        if (!isValidType && !hasValidExtension) {
            setError('Unsupported format. Please upload PDF, DOCX, or TXT files.');
            return false;
        }

        // Check file size (5MB limit)
        const MAX_SIZE = 5 * 1024 * 1024;
        if (file.size > MAX_SIZE) {
            setError('File too large. Maximum size is 5MB.');
            return false;
        }

        // Check for empty file
        if (file.size === 0) {
            setError('File is empty. Please upload a valid document.');
            return false;
        }

        setError(null);
        return true;
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        if (disabled) return;

        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0 && validateFile(files[0])) {
            onFileSelect(files[0]);
        }
    }, [onFileSelect, disabled]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) {
            setIsDragOver(true);
        }
    }, [disabled]);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    }, []);

    const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0 && validateFile(files[0])) {
            onFileSelect(files[0]);
        }
        // Reset input
        e.target.value = '';
    }, [onFileSelect]);

    const handleClick = () => {
        if (!disabled) {
            document.getElementById('file-input')?.click();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            handleClick();
        }
    };

    return (
        <div className={styles.wrapper}>
            <div
                className={`${styles.dropzone} ${isDragOver ? styles.dragOver : ''} ${disabled ? styles.disabled : ''}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={handleClick}
                onKeyDown={handleKeyDown}
                role="button"
                tabIndex={disabled ? -1 : 0}
                aria-label="Upload document"
                aria-disabled={disabled}
            >
                <input
                    id="file-input"
                    type="file"
                    accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                    onChange={handleFileInput}
                    className={styles.fileInput}
                    disabled={disabled}
                />

                <div className={styles.content}>
                    <div className={styles.iconWrapper}>
                        <svg
                            className={styles.icon}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
                            />
                        </svg>
                    </div>

                    <div className={styles.text}>
                        <p className={styles.primary}>
                            <span className={styles.highlight}>Click to upload</span> or drag and drop
                        </p>
                        <p className={styles.secondary}>
                            PDF, DOCX, or TXT (max 5MB)
                        </p>
                    </div>
                </div>

                <div className={styles.formatBadges}>
                    <span className={styles.badge}>PDF</span>
                    <span className={styles.badge}>DOCX</span>
                    <span className={styles.badge}>TXT</span>
                </div>
            </div>

            {error && (
                <div className={styles.error} role="alert">
                    <svg className={styles.errorIcon} viewBox="0 0 20 20" fill="currentColor">
                        <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                            clipRule="evenodd"
                        />
                    </svg>
                    {error}
                </div>
            )}
        </div>
    );
}
