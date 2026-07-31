export default function Logo({ className = "w-7 h-7" }: { className?: string }) {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
        {/* Cart basket */}
        <path
          d="M6 12H22L20.2 21.5C20.05 22.35 19.3 23 18.44 23H9.56C8.7 23 7.95 22.35 7.8 21.5L6 12Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Half-brain merged into the cart handle/top */}
        <path
          d="M9 12C9 8.5 10.8 6 14 6C15.2 6 15.6 6.9 15.4 7.6C16.6 7.4 17.6 8.4 17.3 9.5C18.4 9.7 18.8 10.9 18 11.7C18 11.8 18 11.9 18 12"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M14 6V12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="10.5" cy="26" r="1.3" fill="currentColor" />
        <circle cx="17.5" cy="26" r="1.3" fill="currentColor" />
      </svg>
    );
  }