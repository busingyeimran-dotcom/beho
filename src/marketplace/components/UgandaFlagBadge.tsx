import React from 'react';

interface UgandaFlagBadgeProps {
  sizeClass?: string;
  className?: string;
}

/**
 * Compact circular Uganda flag emblem (6 authentic bands + centered white disc & crested crane silhouette)
 * rendered inside the right end of the marketplace search bar to indicate active Uganda (UG) region.
 */
export const UgandaFlagBadge: React.FC<UgandaFlagBadgeProps> = ({
  sizeClass = 'w-5 h-5',
  className = '',
}) => (
  <span
    title="Uganda (UG) · Active Region"
    aria-label="Uganda active region"
    className={`inline-flex items-center justify-center rounded-full overflow-hidden ring-1 ring-stone-300/90 dark:ring-white/25 shadow-2xs shrink-0 select-none ${sizeClass} ${className}`}
  >
    <svg viewBox="0 0 24 24" className="w-full h-full block" aria-hidden="true">
      {/* 6 horizontal stripes: Black, Yellow, Red, Black, Yellow, Red */}
      <rect x="0" y="0" width="24" height="4" fill="#111111" />
      <rect x="0" y="4" width="24" height="4" fill="#FCDC04" />
      <rect x="0" y="8" width="24" height="4" fill="#D90000" />
      <rect x="0" y="12" width="24" height="4" fill="#111111" />
      <rect x="0" y="16" width="24" height="4" fill="#FCDC04" />
      <rect x="0" y="20" width="24" height="4" fill="#D90000" />
      {/* Center white disc */}
      <circle cx="12" cy="12" r="4.3" fill="#FFFFFF" />
      {/* Minimalist Crested Crane emblem */}
      <path
        d="M12.1 8.8c.45 0 .8.32.8.75 0 .25-.12.48-.32.62l.45 1.15c.52.2.87.64.92 1.22l.4.18-.28.45-.58-.14c-.26.32-.66.52-1.12.56l.12 1.25h.52v.42h-1.85v-.42h.56l.06-1.26c-.62-.1-1.12-.52-1.28-1.12l.42-.18c.18.35.48.55.86.58.28-.28.34-.74.16-1.14l-.45-.98c-.28-.08-.48-.34-.48-.65 0-.4.33-.74.76-.74h.33z"
        fill="#161616"
      />
      <circle cx="12.2" cy="8.5" r="0.55" fill="#D90000" />
    </svg>
  </span>
);
