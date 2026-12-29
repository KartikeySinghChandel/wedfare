interface AureliaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function AureliaLogo({ size = 'md', className = '' }: AureliaLogoProps) {
  const iconSize = size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const textSize =
    size === 'lg'
      ? 'text-[40px]'
      : size === 'sm'
      ? 'text-[24px]'
      : 'text-[31px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={`${iconSize} shrink-0 text-[#d4af72]`}
        aria-hidden
      >
        <path
          d="M16 2L28 16L16 30L4 16L16 2Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M16 8.5L22 16L16 23.5L10 16L16 8.5Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle cx="16" cy="16" r="1.8" fill="currentColor" />
      </svg>
      <span
        className={`font-serif-display ${textSize} font-medium italic leading-none tracking-[-0.02em] text-[#f5f1eb]`}
      >
        Aurelia
      </span>
    </span>
  );
}
