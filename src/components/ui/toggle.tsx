"use client";

interface ToggleProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[30px] w-[52px] shrink-0 cursor-pointer rounded-full transition-colors duration-300 ease-in-out focus-ring border ${
        checked
          ? "bg-primary border-transparent shadow-primary-glow"
          : "bg-surface-container-high border-outline-variant/40"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-[24px] w-[24px] transform rounded-full bg-surface shadow-sm ring-0 transition-transform duration-300 ease-in-out mt-[2px] ml-[2px] ${
          checked ? "translate-x-[22px]" : "translate-x-0"
        }`}
      />
    </button>
  );
}
