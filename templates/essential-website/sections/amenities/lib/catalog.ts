// The amenity vocabularies the schema reads; how each key is drawn is ./presentation.ts.
// No image imports here: a JPEG import from the schema fails the logic build. A card shows
// a photo of one subject; a list row writes its own name for a glyph. Nothing structural
// keeps the two apart, since `list.unique` cannot reach across two slots: a subject is
// offered as a photo or as a glyph, never both, and the list's brief names every photo.

type Option = { value: string; label: string };

/** The baked highlight stills. The label is the editor's option text. */
export const HIGHLIGHT_IMAGE_OPTIONS = [
  { value: "bike-storage", label: "Bike Storage" },
  { value: "building-intercom", label: "Building Intercom" },
  { value: "car-charging", label: "Car Charging" },
  { value: "central-air", label: "Central Air" },
  { value: "deck-or-patio", label: "Deck or Patio" },
  { value: "dog-run", label: "Dog Run" },
  { value: "dog-wash-station", label: "Dog Wash Station" },
  { value: "elevator", label: "Elevator" },
  { value: "firepit", label: "Firepit" },
  { value: "game-room", label: "Game Room" },
  { value: "garage-parking", label: "Garage Parking" },
  { value: "grill", label: "Grill" },
  { value: "gym", label: "Gym" },
  { value: "home-office", label: "Home Office" },
  { value: "home-theatre", label: "Home Theatre" },
  { value: "in-unit-laundry", label: "In Unit Laundry" },
  { value: "mail-room", label: "Mail Room" },
  { value: "pet-friendly", label: "Pet Friendly" },
  { value: "pool", label: "Pool" },
  { value: "sauna", label: "Sauna" },
  { value: "smart-lock-system", label: "Smart Lock System" },
  { value: "smart-thermostat", label: "Smart Thermostat" },
  { value: "solar-panels", label: "Solar Panels" },
] as const satisfies readonly Option[];

export type HighlightKey = (typeof HIGHLIGHT_IMAGE_OPTIONS)[number]["value"];

/** The photo subjects as the list's brief names them, to keep off them. */
export const HIGHLIGHT_SUBJECTS: string = HIGHLIGHT_IMAGE_OPTIONS.map((option) => option.label.toLowerCase()).join(", ");

/** A glyph: its key, the plain name of what it draws, and the amenities it suits. */
type IconEntry = Option & { suits: string };

// The list's glyphs, each narrow enough that a row's name is written about one subject:
// the pick chooses keys and one key makes one row, so a broad glyph holds one row and
// leaves its name to drift. `suits` reaches the model only through ICON_GUIDE. At most 30
// keys, so the pick reads them in one ask, not a page at a time. Deliberately absent: every
// photo subject, the building itself, and the location (the `neighborhood` section's).
export const ICON_VOCABULARY = [
  // Inside the residence.
  { value: "palette",        label: "Palette", suits: "interior finishes, materials" },
  { value: "kitchen",        label: "Fork and Knife", suits: "kitchen, cooking" },
  { value: "refrigerator",   label: "Refrigerator", suits: "appliances" },
  { value: "dining",         label: "Dining Table", suits: "dining room, breakfast nook" },
  { value: "bathtub",        label: "Bathtub", suits: "baths, soaking tub" },
  { value: "shower",         label: "Shower", suits: "walk-in or steam shower" },
  { value: "bed",            label: "Bed", suits: "bedrooms, primary suite" },
  { value: "hanger",         label: "Coat Hanger", suits: "walk-in closets, wardrobes" },
  // Ceiling height has no object to draw, so the glyph is the measure of it.
  { value: "vertical-arrow", label: "Vertical Arrow", suits: "high ceilings, volume" },
  { value: "sun",            label: "Sun", suits: "natural light, exposure" },
  { value: "mountain",       label: "Mountain", suits: "views" },
  { value: "fireplace",      label: "Fireplace", suits: "fireplace" },
  { value: "armchair",       label: "Armchair", suits: "living room, den, family room" },
  { value: "boxes",          label: "Box", suits: "storage" },
  { value: "wine",           label: "Wine Glass", suits: "wine storage, wine cellar" },
  { value: "paint-roller",   label: "Paint Roller", suits: "renovation, updates" },
  // The building and its grounds.
  { value: "trees",          label: "Tree", suits: "yard, courtyard, fenced grounds" },
  { value: "flower",         label: "Flower", suits: "landscaped grounds, garden" },
  { value: "waves",          label: "Waves", suits: "waterfront, water access, dock, marina" },
  { value: "concierge-bell", label: "Service Bell", suits: "concierge, doorman, front desk" },
  { value: "lobby",          label: "Lobby", suits: "the lobby, the entry, a residents' lounge" },
  { value: "spa",            label: "Lotus", suits: "spa, wellness" },
  { value: "ball",           label: "Tennis Racket", suits: "sports court, tennis, pickleball" },
  { value: "briefcase",      label: "Briefcase", suits: "coworking space, business center" },
  { value: "coffee",         label: "Coffee Cup", suits: "café, coffee bar" },
  { value: "book",           label: "Open Book", suits: "library, reading room" },
  { value: "toys",           label: "Toys", suits: "playroom, children's play area" },
  { value: "leaf",           label: "Leaf", suits: "sustainable design, green building" },
  { value: "parking",        label: "Parking", suits: "surface parking, a parking space, permit street parking" },
  { value: "utilities",      label: "Utilities", suits: "included utilities, shared laundry" },
] as const satisfies readonly IconEntry[];

/** A glyph key the vocabulary offers; ./presentation.ts draws every one. */
export type IconKey = (typeof ICON_VOCABULARY)[number]["value"];

/** The icon select's options: what the editor lists and the fill answers from. */
export const AMENITY_ICON_OPTIONS: readonly Option[] = ICON_VOCABULARY.map(({ value, label }) => ({ value, label }));

/** Each glyph as the list's brief lists it: `<key> (<label>): <what it suits>`. */
export const ICON_GUIDE: string = ICON_VOCABULARY.map((entry) => `${entry.value} (${entry.label}): ${entry.suits}`).join("; ");
