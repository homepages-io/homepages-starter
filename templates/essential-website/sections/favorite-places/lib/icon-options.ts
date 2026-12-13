export const LISTING_ICON_OPTIONS = [
  { value: "parking", label: "Parking" },
  { value: "garage", label: "Garage" },
  { value: "security", label: "Security" },
  { value: "utilities", label: "Utilities" },
  { value: "climate", label: "Climate control" },
  { value: "outdoor-space", label: "Outdoor space" },
  { value: "lobby", label: "Lobby" },
  { value: "kitchen", label: "Kitchen" },
  { value: "architecture", label: "Architecture" },
  { value: "package-room", label: "Package room" },
  { value: "bike-storage", label: "Bike storage" },
  { value: "pet-friendly", label: "Pet-friendly" },
  { value: "school", label: "Education" },
  { value: "transit", label: "Public transportation" },
  { value: "healthcare", label: "Healthcare" },
] as const;

export type ListingIcon = (typeof LISTING_ICON_OPTIONS)[number]["value"];
