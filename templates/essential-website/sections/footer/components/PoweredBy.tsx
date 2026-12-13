import type { ReactNode } from "react";

import type { RevealPhase } from "@/lib/reveal-phase";
import { AnimatedChromeText } from "./AnimatedChromeText";
import { CopyrightYear } from "./CopyrightYear";

/** The band's last row: the platform credit and the copyright line. */
export function PoweredBy({ phase, reduceMotion }: { phase: RevealPhase; reduceMotion: boolean }): ReactNode {
  return (
    <div className="flex w-[10.8125rem] flex-col gap-1 text-muted md:w-full md:flex-row md:items-start md:justify-between">
      <p className="text-small font-medium leading-[1.4]">
        <AnimatedChromeText as="span" value="Powered by" phase={phase} reduceMotion={reduceMotion} />
        {" "}
        <a
          href="https://homepages.io"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-control text-background transition-colors hover:text-background/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted"
        >
          <AnimatedChromeText as="span" value="HomePages®" phase={phase} reduceMotion={reduceMotion} />
        </a>
      </p>
      <CopyrightYear />
    </div>
  );
}
