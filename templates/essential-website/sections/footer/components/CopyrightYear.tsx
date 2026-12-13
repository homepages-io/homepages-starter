"use client";

// The year is no slot (it is not property content) and is read here, in client code,
// which `concrete/server/no-nondeterminism` exempts: the published HTML carries the
// publish year and hydration re-renders the viewing year.

import type { ReactNode } from "react";

export function CopyrightYear(): ReactNode {
  return (
    <p className="text-[0.75rem] leading-[1.4] tracking-[-0.0075rem] lg:text-small lg:tracking-normal lg:text-background">
      {new Date().getFullYear()}
      © All Rights Reserved
    </p>
  );
}
