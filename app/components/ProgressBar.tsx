'use client';

import React from 'react';
import styles from './ProgressBar.module.css';

interface ProgressBarProps {
    progress: number; // 0-100
    status: string;
}

export default function ProgressBar({ progress, status }: ProgressBarProps) {
    return (
        <div className={`${styles.container} animate-fadeIn`}>
            <div className={styles.header}>
                <span className={styles.status}>{status}</span>
                <span className={styles.percentage}>{Math.round(progress)}%</span>
            </div>
            <div className={styles.track}>
                <div
                    className={styles.bar}
                    style={{ width: `${progress}%` }}
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                />
            </div>
        </div>
    );
}
