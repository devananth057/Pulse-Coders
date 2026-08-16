import { cn } from '@/lib/utils';

/**
 * CivicPulse mark — a stylised pulse/heartbeat line inside a rounded civic seal.
 * The pulse is the through-line of the brand: a city that responds.
 */
export function Logo({
  className,
  size = 36,
  tone = 'brand',
}: {
  className?: string;
  size?: number;
  tone?: 'brand' | 'light';
}) {
  const ring = tone === 'light' ? '#ffffff' : 'var(--primary)';
  const pulse = tone === 'light' ? '#ffffff' : 'var(--primary)';
  const gold = tone === 'light' ? 'rgba(255,255,255,0.6)' : 'var(--gold)';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={cn('shrink-0', className)}
      role="img"
      aria-label="CivicPulse"
    >
      <rect
        x="2.5"
        y="2.5"
        width="35"
        height="35"
        rx="11"
        stroke={ring}
        strokeWidth="2.5"
      />
      <path
        d="M8 21.5h5.2l2.4-6.4a1 1 0 0 1 1.9.05l3.6 12.2a1 1 0 0 0 1.9.06l2.2-6.9a1 1 0 0 1 .95-.7H32"
        stroke={pulse}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="31.5" cy="20.4" r="2.4" fill={gold} />
    </svg>
  );
}

export function Wordmark({
  className,
  tone = 'brand',
}: {
  className?: string;
  tone?: 'brand' | 'light';
}) {
  return (
    <span
      className={cn(
        'flex items-center gap-2.5 font-heading text-lg font-bold tracking-tight',
        tone === 'light' ? 'text-white' : 'text-foreground',
        className
      )}
    >
      <Logo tone={tone} size={30} />
      <span>
        Civic
        <span className={tone === 'light' ? 'text-white/80' : 'text-primary'}>
          Pulse
        </span>
      </span>
    </span>
  );
}
