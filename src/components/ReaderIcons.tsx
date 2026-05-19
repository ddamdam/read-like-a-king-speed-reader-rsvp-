type IconProps = { className?: string };

const svgBase = "block shrink-0";

export function IconPlay({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg
      className={`${svgBase} ${className}`}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M8 5v14l11-7-11-7z" />
    </svg>
  );
}

export function IconPause({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg
      className={`${svgBase} ${className}`}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
    </svg>
  );
}

export function IconSkipBack({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      className={`${svgBase} ${className}`}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M6 6h2v12H6V6zm4 0l10 6-10 6V6z" />
    </svg>
  );
}

export function IconSkipForward({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      className={`${svgBase} ${className}`}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M4 6h2v12H4V6zm4 0l10 6-10 6V6zm10 0h2v12h-2V6z" />
    </svg>
  );
}

export function IconPage({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      className={`${svgBase} ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M7 4h7l5 5v11H7V4z" />
      <path d="M14 4v5h5M9 12h6M9 16h4" />
    </svg>
  );
}
