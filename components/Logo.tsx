export default function Logo({
    className = "w-8 h-8",
    accentClassName = "text-accent",
  }: {
    className?: string;
    accentClassName?: string;
  }) {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
        <path
          d="M9 13H23L21 27H11L9 13Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M12 13C12 9 14 7 16 7C18 7 20 9 20 13"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <line x1="16" y1="13" x2="16" y2="27" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="16" cy="20" r="1.7" className={accentClassName} fill="currentColor" />
      </svg>
    );
  }