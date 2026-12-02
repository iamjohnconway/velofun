import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** تابع استاندارد shadcn برای ترکیب کلاس‌ها. کامپوننت‌هایی که با `shadcn add` می‌آیند از همین استفاده می‌کنند. */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
