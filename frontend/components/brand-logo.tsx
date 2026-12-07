import { cn } from '@/config/utils';

type BrandLogoProps = {
  className?: string;
  size?: number;
  showWordmark?: boolean;
  wordmarkClassName?: string;
  priority?: boolean;
};

export function BrandLogo({
  className,
  size = 36,
  showWordmark = true,
  wordmarkClassName,
  priority = false,
}: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.svg"
        alt={showWordmark ? '' : 'EmailCampaign by MusfiqDehan'}
        width={size}
        height={size}
        className="shrink-0 rounded-xl shadow-lg shadow-primary/20"
        {...(priority ? { fetchPriority: 'high' as const } : {})}
      />
      {showWordmark && (
        <span
          className={cn('flex flex-col justify-center leading-none', wordmarkClassName)}
        >
          <span className="text-[1.05em] font-bold tracking-tight">
            EmailCampaign
          </span>
        </span>
      )}
    </span>
  );
}
