"use client";

import { useState, type ComponentProps } from "react";

// Password field with a button that shows what was typed, so the renter can check it
export function PasswordInput(props: Omit<ComponentProps<"input">, "type" | "className">) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? "text" : "password"}
        autoCapitalize="none"
        spellCheck={false}
        className="min-h-11 w-full rounded-lg border border-border-strong bg-white py-2 pl-3 pr-14 text-ink placeholder:text-ink-2 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-controls={props.id}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-lg text-primary hover:bg-primary-tint focus-visible:outline-[3px] focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        {/* Eye to show, crossed-out eye to hide; the button's label names it */}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
          {visible && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </div>
  );
}
