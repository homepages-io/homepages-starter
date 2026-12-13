import type { ReactNode } from "react";

/** From `lg` up, the strip's position as a progress bar (styled in styles.css). */
export function GalleryProgress({ active, count }: { active: number; count: number }): ReactNode {
  return (
    <div className="mx-auto hidden w-full max-w-[95rem] items-center justify-center lg:flex lg:px-4 bp1440:px-5 bp1920:px-0">
      <progress
        className="gallery-progress h-[0.1875rem] w-full max-w-[95rem]"
        aria-label="Gallery progress"
        value={Math.min(active + 1, Math.max(count, 1))}
        max={Math.max(count, 1)}
      />
    </div>
  );
}
