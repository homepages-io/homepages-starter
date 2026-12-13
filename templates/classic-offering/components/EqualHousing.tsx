/** The Equal Housing Opportunity mark: a house over the equals sign, in the text's colour. */
export function EqualHousing({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M3 11 12 4l9 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M9 13.5h6M9 16.5h6" />
    </svg>
  );
}
