"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";

export interface NavBarProps {
  title: string;
  subtitle?: string;
  backLabel?: string;
  onBack?: () => void;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
  largeTitle?: boolean;
  rightContent?: React.ReactNode;
}

export function NavBar({
  title,
  subtitle,
  backLabel,
  onBack,
  actionLabel,
  onAction,
  actionDisabled = false,
  largeTitle = false,
  rightContent,
}: NavBarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [largeTitleVisible, setLargeTitleVisible] = useState(true);
  const largeTitleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 4);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!largeTitle) return;
    const el = largeTitleRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setLargeTitleVisible(entry.isIntersecting);
      },
      { threshold: 0.1, rootMargin: "-56px 0px 0px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [largeTitle]);

  const showSmallTitle = !largeTitle || !largeTitleVisible;

  return (
    <>
      {/* Mobile / standard NavBar */}
      <header
        className={`sticky top-0 z-40 pt-[env(safe-area-inset-top)] bg-surface/90 backdrop-blur-xl transition-all duration-200 motion-reduce:transition-none ${
          scrolled ? "shadow-card" : ""
        } ${
          largeTitle ? "md:hidden" : ""
        }`}
        style={{
          borderBottom: "0.5px solid",
          borderColor: scrolled ? "var(--border, var(--color-outline))" : "transparent",
        }}
      >
        <nav
          aria-label={title}
          className="grid grid-cols-[minmax(44px,auto)_minmax(0,1fr)_minmax(44px,auto)] items-center h-[56px] max-w-[1200px] mx-auto px-4 md:px-10 gap-2"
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
            <span
              className={`block truncate text-heading leading-tight font-bold text-[var(--text,var(--color-on-surface))] transition-opacity duration-200 motion-reduce:transition-none ${
                showSmallTitle ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
              aria-hidden={!showSmallTitle}
            >
              {title}
            </span>
            {subtitle && showSmallTitle && (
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

      {largeTitle && (
        <>
          {/* Mobile large title */}
          <div className="md:hidden bg-[var(--bg,var(--color-background))]">
            <div className="max-w-[1200px] mx-auto px-4 pt-1 pb-2">
              <h1
                ref={largeTitleRef}
                className="text-3xl leading-tight font-bold tracking-tight text-[var(--text,var(--color-on-surface))] truncate"
              >
                {title}
              </h1>
            </div>
          </div>

          {/* Desktop single-row header */}
          <div className="hidden md:block bg-[var(--bg,var(--color-background))]">
            <div className="max-w-[1200px] mx-auto px-10 pt-8 pb-2 flex items-center justify-between gap-4">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text,var(--color-on-surface))] truncate">
                {title}
              </h1>
              {actionLabel && onAction && (
                <button
                  type="button"
                  onClick={onAction}
                  disabled={actionDisabled}
                  className={`inline-flex items-center justify-center min-w-[44px] min-h-[40px] px-3.5 rounded-xl text-sm font-semibold tap-press motion-reduce:transition-none focus-ring ${
                    actionDisabled
                      ? "bg-surface-container-high text-on-surface-variant opacity-50 cursor-not-allowed"
                      : "bg-primary text-on-primary hover:bg-primary-dark cursor-pointer"
                  }`}
                >
                  {actionLabel}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
