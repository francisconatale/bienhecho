"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";

export interface NavBarProps {
  title: string;
  subtitle?: string;
  backLabel?: string;
  onBack?: () => void;
  actionLabel?: string;
  actionAriaLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
  rightContent?: React.ReactNode;
}

export function NavBar({
  title,
  subtitle,
  backLabel,
  onBack,
  actionLabel,
  actionAriaLabel,
  onAction,
  actionDisabled = false,
  rightContent,
}: NavBarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 4);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Mobile sticky NavBar (hidden on desktop) */}
      <header
        className={`md:hidden sticky top-0 z-40 pt-[env(safe-area-inset-top)] bg-surface/90 backdrop-blur-xl transition-all duration-200 motion-reduce:transition-none ${
          scrolled ? "shadow-card" : ""
        }`}
        style={{
          borderBottom: "0.5px solid",
          borderColor: scrolled ? "var(--border, var(--color-outline))" : "transparent",
        }}
      >
        <nav
          aria-label={title}
          className="grid grid-cols-[minmax(44px,auto)_minmax(0,1fr)_minmax(44px,auto)] items-center h-[56px] mx-auto px-4 gap-2"
        >
          {/* Left: Back button */}
          <div className="justify-self-start flex items-center shrink-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label={backLabel ? `Volver a ${backLabel}` : "Volver"}
                className="inline-flex items-center justify-start gap-1 min-w-[44px] min-h-[44px] px-1.5 -ml-1.5 rounded-lg text-sm leading-none font-medium text-primary md:hover:opacity-75 tap-opacity motion-reduce:transition-none focus-ring cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" strokeWidth={2} />
                {backLabel && <span className="truncate">{backLabel}</span>}
              </button>
            )}
          </div>

          {/* Center: Title */}
          <div className="min-w-0 w-full overflow-hidden px-1 text-center">
            <span className="block truncate text-heading leading-tight font-bold text-[var(--text,var(--color-on-surface))]">
              {title}
            </span>
            {subtitle && (
              <span className="block truncate text-xs leading-tight text-[var(--muted,var(--color-on-surface-variant))]">
                {subtitle}
              </span>
            )}
          </div>

          {/* Right: Action button or custom rightContent */}
          <div className="justify-self-end flex items-center shrink-0">
            {rightContent ? (
              rightContent
            ) : actionLabel && onAction ? (
              <button
                type="button"
                onClick={onAction}
                disabled={actionDisabled}
                aria-label={actionAriaLabel}
                className={`inline-flex items-center justify-end min-w-[44px] min-h-[44px] px-2 -mr-1 rounded-lg leading-none tap-opacity motion-reduce:transition-none focus-ring ${
                  actionLabel === "+" ? "text-display font-bold" : "text-base font-semibold"
                } ${
                  actionDisabled
                    ? "text-on-surface-variant opacity-50 cursor-not-allowed"
                    : "text-primary md:hover:opacity-75 cursor-pointer"
                }`}
              >
                <span className="truncate">{actionLabel}</span>
              </button>
            ) : null}
          </div>
        </nav>
      </header>

      {/* Desktop unified page header */}
      <div className="hidden md:block">
        <div className="container-page px-10 pt-7 pb-2 flex items-center justify-between gap-4">
          <div className="min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label={backLabel ? `Volver a ${backLabel}` : "Volver"}
                className="inline-flex items-center gap-1 -ml-1 mb-1.5 px-1.5 py-0.5 rounded-lg text-xs font-medium text-on-surface-variant hover:text-primary hover:bg-surface-variant/60 transition-colors focus-ring cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                <span>{backLabel || "Volver"}</span>
              </button>
            )}
            <h1 className="text-display font-bold tracking-tight text-[var(--text,var(--color-on-surface))] truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-[var(--muted,var(--color-on-surface-variant))] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {rightContent ? (
              rightContent
            ) : actionLabel && onAction ? (
              <button
                type="button"
                onClick={onAction}
                disabled={actionDisabled}
                aria-label={actionAriaLabel}
                title={actionAriaLabel}
                className={`inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-xl leading-none tap-press motion-reduce:transition-none focus-ring ${
                  actionLabel === "+" ? "w-10 h-10 text-2xl font-semibold" : "px-4 text-sm font-semibold"
                } ${
                  actionDisabled
                    ? "bg-surface-container-high text-on-surface-variant opacity-50 cursor-not-allowed"
                    : "bg-primary text-on-primary hover:bg-primary-dark shadow-control cursor-pointer"
                }`}
              >
                {actionLabel}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
