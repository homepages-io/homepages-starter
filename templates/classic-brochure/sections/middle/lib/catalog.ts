// The features list's glyph vocabulary: Lucide's amenity glyphs. A row picks one glyph and
// its title is written for it; `suits` reaches the model only through ICON_GUIDE.

export type Option = { value: string; label: string };

/** A glyph: its key, the plain name of what it draws, and the features it suits. */
export type IconEntry = Option & { suits: string };

export const ICON_VOCABULARY = [
  // Inside the residence.
  { value: "swatch-book",   label: "Swatch Book", suits: "interior finishes, materials" },
  { value: "chef-hat",      label: "Chef's Hat", suits: "kitchen, cooking" },
  { value: "refrigerator",  label: "Refrigerator", suits: "appliances" },
  { value: "utensils",      label: "Knife and Fork", suits: "dining room, breakfast nook" },
  { value: "bath",          label: "Bathtub", suits: "baths, soaking tub" },
  { value: "shower-head",   label: "Shower Head", suits: "walk-in or steam shower" },
  { value: "bed-double",    label: "Double Bed", suits: "bedrooms, primary suite" },
  { value: "shirt",         label: "Shirt", suits: "walk-in closets, wardrobes" },
  // Ceiling height has no object to draw, so the glyph is the MEASURE of it —
  // the same move the design's own spec sheets make.
  { value: "move-vertical", label: "Vertical Arrow", suits: "high ceilings, volume" },
  { value: "sun",           label: "Sun", suits: "natural light, exposure" },
  { value: "mountain",      label: "Mountain", suits: "views" },
  { value: "flame",         label: "Flame", suits: "fireplace" },
  { value: "armchair",      label: "Armchair", suits: "living room, den, family room" },
  { value: "laptop",        label: "Laptop", suits: "home office, study" },
  { value: "tv",            label: "Television", suits: "media room" },
  { value: "boxes",         label: "Boxes", suits: "storage" },
  { value: "wine",          label: "Wine Glass", suits: "wine storage, wine cellar" },
  { value: "paint-roller",  label: "Paint Roller", suits: "renovation, updates" },
  // The building and its grounds.
  { value: "trees",         label: "Trees", suits: "private outdoor space, patio, yard" },
  { value: "flower-2",      label: "Flower", suits: "landscaped grounds, garden" },
  { value: "fence",         label: "Fence", suits: "fenced yard, enclosed grounds" },
  { value: "sunset",        label: "Sunset", suits: "roof deck, terrace" },
  { value: "cooking-pot",   label: "Cooking Pot", suits: "outdoor kitchen, grilling area" },
  { value: "waves-ladder",  label: "Pool Ladder", suits: "swimming pool" },
  { value: "waves",         label: "Waves", suits: "waterfront, water access" },
  { value: "sailboat",      label: "Sailboat", suits: "marina, dock, boat slip" },
  { value: "concierge-bell", label: "Service Bell", suits: "concierge, doorman, front desk" },
  { value: "dumbbell",      label: "Dumbbell", suits: "fitness center, gym" },
  { value: "sparkles",      label: "Sparkles", suits: "spa, sauna, wellness" },
  { value: "volleyball",    label: "Ball", suits: "sports court, tennis, pickleball" },
  { value: "sofa",          label: "Sofa", suits: "resident lounge, clubroom" },
  { value: "briefcase",     label: "Briefcase", suits: "coworking space, business center" },
  { value: "clapperboard",  label: "Clapperboard", suits: "screening room, theater" },
  { value: "gamepad-2",     label: "Game Controller", suits: "game room" },
  { value: "coffee",        label: "Coffee Cup", suits: "café, coffee bar" },
  { value: "book-open",     label: "Open Book", suits: "library, reading room" },
  { value: "baby",          label: "Baby", suits: "playroom, children's play area" },
  { value: "bike",          label: "Bicycle", suits: "bike storage, bike room" },
  { value: "leaf",          label: "Leaf", suits: "sustainable design, green building" },
  { value: "solar-panel",   label: "Solar Panel", suits: "solar power" },
] as const satisfies readonly IconEntry[];

/** A glyph key the vocabulary offers; `../components/FeatureGlyph.tsx` draws every one. */
export type IconKey = (typeof ICON_VOCABULARY)[number]["value"];

/** The icon select's options: what the editor lists and the fill answers from. */
export const ICON_OPTIONS: readonly Option[] = ICON_VOCABULARY.map(({ value, label }) => ({ value, label }));

/** Each glyph as the features brief lists it: `<key> (<label>): <what it suits>`. */
export const ICON_GUIDE: string = ICON_VOCABULARY.map((entry) => `${entry.value} (${entry.label}): ${entry.suits}`).join("; ");
