// Types for the per-icon Lucide modules the sections import by path
// (`lucide-react/dist/esm/icons/bath.mjs`). The package ships no declarations for
// them; each module's default export is the named export its barrel re-exports.
//
// By path, not from the barrel: `homepages check`'s stylesheet stage resolves every
// module a barrel re-exports (~1,800 icons), which exhausts its memory.
declare module "lucide-react/dist/esm/icons/*.mjs" {
  import type { LucideIcon } from "lucide-react";

  const icon: LucideIcon;
  export default icon;
}
