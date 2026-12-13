import type { LucideIcon } from "lucide-react";
import Armchair from "lucide-react/dist/esm/icons/armchair.mjs";
import Baby from "lucide-react/dist/esm/icons/baby.mjs";
import Bath from "lucide-react/dist/esm/icons/bath.mjs";
import BedDouble from "lucide-react/dist/esm/icons/bed-double.mjs";
import Bike from "lucide-react/dist/esm/icons/bike.mjs";
import BookOpen from "lucide-react/dist/esm/icons/book-open.mjs";
import Boxes from "lucide-react/dist/esm/icons/boxes.mjs";
import Briefcase from "lucide-react/dist/esm/icons/briefcase.mjs";
import ChefHat from "lucide-react/dist/esm/icons/chef-hat.mjs";
import Clapperboard from "lucide-react/dist/esm/icons/clapperboard.mjs";
import Coffee from "lucide-react/dist/esm/icons/coffee.mjs";
import ConciergeBell from "lucide-react/dist/esm/icons/concierge-bell.mjs";
import CookingPot from "lucide-react/dist/esm/icons/cooking-pot.mjs";
import Dumbbell from "lucide-react/dist/esm/icons/dumbbell.mjs";
import Fence from "lucide-react/dist/esm/icons/fence.mjs";
import Flame from "lucide-react/dist/esm/icons/flame.mjs";
import Flower2 from "lucide-react/dist/esm/icons/flower-2.mjs";
import Gamepad2 from "lucide-react/dist/esm/icons/gamepad-2.mjs";
import Laptop from "lucide-react/dist/esm/icons/laptop.mjs";
import Leaf from "lucide-react/dist/esm/icons/leaf.mjs";
import Mountain from "lucide-react/dist/esm/icons/mountain.mjs";
import MoveVertical from "lucide-react/dist/esm/icons/move-vertical.mjs";
import PaintRoller from "lucide-react/dist/esm/icons/paint-roller.mjs";
import Refrigerator from "lucide-react/dist/esm/icons/refrigerator.mjs";
import Sailboat from "lucide-react/dist/esm/icons/sailboat.mjs";
import Shirt from "lucide-react/dist/esm/icons/shirt.mjs";
import ShowerHead from "lucide-react/dist/esm/icons/shower-head.mjs";
import Sofa from "lucide-react/dist/esm/icons/sofa.mjs";
import SolarPanel from "lucide-react/dist/esm/icons/solar-panel.mjs";
import Sparkles from "lucide-react/dist/esm/icons/sparkles.mjs";
import Sun from "lucide-react/dist/esm/icons/sun.mjs";
import Sunset from "lucide-react/dist/esm/icons/sunset.mjs";
import SwatchBook from "lucide-react/dist/esm/icons/swatch-book.mjs";
import Trees from "lucide-react/dist/esm/icons/trees.mjs";
import Tv from "lucide-react/dist/esm/icons/tv.mjs";
import Utensils from "lucide-react/dist/esm/icons/utensils.mjs";
import Volleyball from "lucide-react/dist/esm/icons/volleyball.mjs";
import Waves from "lucide-react/dist/esm/icons/waves.mjs";
import WavesLadder from "lucide-react/dist/esm/icons/waves-ladder.mjs";
import Wine from "lucide-react/dist/esm/icons/wine.mjs";

import { type IconKey, ICON_VOCABULARY } from "../lib/catalog";

// A feature row's glyph. Each Lucide glyph is its own module path, never a name off the
// barrel: `concrete check`'s stylesheet walk over the barrel exhausts its memory
// (`lucide-icons.d.ts` types these paths).

// Keyed by the vocabulary's own type, so a glyph missing or extra is a type error.
const GLYPH_BY_KEY: Record<IconKey, LucideIcon> = {
  "swatch-book": SwatchBook,
  "chef-hat": ChefHat,
  refrigerator: Refrigerator,
  utensils: Utensils,
  bath: Bath,
  "shower-head": ShowerHead,
  "bed-double": BedDouble,
  shirt: Shirt,
  "move-vertical": MoveVertical,
  sun: Sun,
  mountain: Mountain,
  flame: Flame,
  armchair: Armchair,
  laptop: Laptop,
  tv: Tv,
  boxes: Boxes,
  wine: Wine,
  "paint-roller": PaintRoller,
  trees: Trees,
  "flower-2": Flower2,
  fence: Fence,
  sunset: Sunset,
  "cooking-pot": CookingPot,
  "waves-ladder": WavesLadder,
  waves: Waves,
  sailboat: Sailboat,
  "concierge-bell": ConciergeBell,
  dumbbell: Dumbbell,
  sparkles: Sparkles,
  volleyball: Volleyball,
  sofa: Sofa,
  briefcase: Briefcase,
  clapperboard: Clapperboard,
  "gamepad-2": Gamepad2,
  coffee: Coffee,
  "book-open": BookOpen,
  baby: Baby,
  bike: Bike,
  leaf: Leaf,
  "solar-panel": SolarPanel,
};

const isIconKey = (value: string): value is IconKey => ICON_VOCABULARY.some((entry) => entry.value === value);

/** The row's glyph, or nothing for a key the vocabulary does not hold. Drawn 15 px in a 24 px
 *  box, a 1.75 stroke is the design's 1.09 px line. */
export function FeatureGlyph({ icon, className }: { icon: string | null | undefined; className?: string }) {
  if (!icon || !isIconKey(icon)) return null;
  const Glyph = GLYPH_BY_KEY[icon];
  return <Glyph aria-hidden="true" strokeWidth={1.75} className={className} />;
}
