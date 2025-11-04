import { type SVGProps } from 'react';
import { cn } from '@/lib/utils';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
      className={cn('text-primary', props.className)}
    >
      <path d="M12 2L12 6" />
      <path d="M12 18L12 22" />
      <path d="M18 6L18 8" />
      <path d="M18 16L18 18" />
      <path d="M6 12L6 12" />
      <path d="M18 12L18 12" />
      <path d="M6 6L6 8" />
      <path d="M6 16L6 18" />
      <path d="M12 6a6 6 0 0 1 6 6h-4a2 2 0 0 0-2-2V6Z" />
      <path d="M12 18a6 6 0 0 0 6-6h-4a2 2 0 0 1-2 2v4Z" />
      <path d="M6 12a6 6 0 0 1 6-6v4a2 2 0 0 0-2 2H6Z" />
      <path d="M6 12a6 6 0 0 0 6 6v-4a2 2 0 0 1-2-2H6Z" />
    </svg>
  );
}
