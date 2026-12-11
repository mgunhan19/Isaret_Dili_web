export default function HandLingoLogo({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Sade geometrik marka amblemi: stilize el & iki parmak H formu */}
      <rect width="32" height="32" rx="8" fill="var(--brand)" />
      <path
        d="M10 9.5V22.5M16 7.5V17.5M22 10.5V19.5C22 21.7091 20.2091 23.5 18 23.5H13.5C11.567 23.5 10 21.933 10 20"
        stroke="#FAF7F2"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22" cy="8.5" r="2" fill="var(--accent)" />
    </svg>
  );
}
