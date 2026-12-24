export type LogoMarkProps = {
  className?: string;
  size?: number;
};

export function LogoMark({ className, size = 26 }: LogoMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16 1.5c1.05 8.2 5.7 12.85 14.5 14.05C21.7 16.75 17.05 21.4 16 29.6 14.95 21.4 10.3 16.75 1.5 15.55 10.3 14.35 14.95 9.7 16 1.5Z"
        fill="currentColor"
      />
      <circle cx="25.4" cy="6.2" r="1.7" fill="currentColor" />
    </svg>
  );
}
