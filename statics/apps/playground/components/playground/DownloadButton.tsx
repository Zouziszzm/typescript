"use client";

import React, { useState } from "react";

interface DownloadButtonProps {
  slug: string;
  className?: string;
}

export function DownloadButton({ slug, className = "text-[#141414]" }: DownloadButtonProps) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const res = await fetch(`/api/download/${encodeURIComponent(slug)}`);
      if (!res.ok) {
        throw new Error(`Download failed (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slug}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download component:", err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={downloading}
      className={`group inline-flex items-center gap-1.5 px-1.5 py-1 bg-transparent disabled:opacity-50 font-mono text-xs uppercase tracking-widest cursor-pointer shrink-0 ${className}`}
    >
      <span
        aria-hidden="true"
        className="inline-block opacity-0 -translate-x-1.5 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
      >
        [
      </span>
      <svg
        width="13"
        height="13"
        viewBox="0 0 14 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M7 1.75V9.25M7 9.25L3.75 6M7 9.25L10.25 6M2.25 11.75H11.75"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
      <span>{downloading ? "PACKAGING..." : "DOWNLOAD CODE"}</span>
      <span
        aria-hidden="true"
        className="inline-block opacity-0 translate-x-1.5 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
      >
        ]
      </span>
    </button>
  );
}

