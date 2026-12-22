'use client';

import React from 'react';
import styles from '../styles.module.css';

function ArrowIcon({ className }: { className: string }) {
  return (
    <svg
      className={className}
      width="13"
      height="13"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M2.5 7H11.5M11.5 7L7.5 3M11.5 7L7.5 11"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowPill({ label }: { label?: string }) {
  return (
    <span className={styles.buttonArrow}>
      {label ? <span className={styles.buttonTitle}>{label}</span> : null}
      <span className={styles.buttonArrowCircle}>
        <ArrowIcon className={`${styles.arrowIcon} ${styles.arrowOne}`} />
        <ArrowIcon className={`${styles.arrowIcon} ${styles.arrowTwo}`} />
      </span>
    </span>
  );
}
