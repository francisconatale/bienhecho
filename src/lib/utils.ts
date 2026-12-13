import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
export function formatCurrency(amount: number): string {
  if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1).replace(".", ",")}m`;
  if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}k`;
  return `$${amount}`;
}

const APP_TIME_ZONE = "America/Argentina/Buenos_Aires";

export function formatDateAR(
  dateInput: string | Date,
  options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }
): string {
  return new Date(dateInput).toLocaleDateString("es-AR", {
    timeZone: APP_TIME_ZONE,
    ...options,
  });
}

export function formatNumberAR(value: number): string {
  return value.toLocaleString("es-AR");
}
