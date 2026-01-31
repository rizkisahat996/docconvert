'use client';

import React, { useEffect, useState } from 'react';
import styles from './ErrorToast.module.css';

interface ErrorToastProps {
    message: string;
    onDismiss: () => void;
    autoDismiss?: boolean;
    duration?: number;
}

export default function ErrorToast({
    message,
    onDismiss,
    autoDismiss = true,
    duration = 5000
}: ErrorToastProps) {
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        if (autoDismiss) {
            const timer = setTimeout(() => {
                setIsExiting(true);
                setTimeout(onDismiss, 200);
            }, duration);

            return () => clearTimeout(timer);
        }
    }, [autoDismiss, duration, onDismiss]);

    const handleDismiss = () => {
        setIsExiting(true);
        setTimeout(onDismiss, 200);
    };

    return (
        <div
            className={`${styles.toast} ${isExiting ? styles.exiting : ''}`}
            role="alert"
            aria-live="assertive"
        >
            <div className={styles.iconWrapper}>
                <svg viewBox="0 0 20 20" fill="currentColor">
                    <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                    />
                </svg>
            </div>
            <p className={styles.message}>{message}</p>
            <button
                className={styles.dismissBtn}
                onClick={handleDismiss}
                aria-label="Dismiss error"
            >
                <svg viewBox="0 0 20 20" fill="currentColor">
                    <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                    />
                </svg>
            </button>
        </div>
    );
}
