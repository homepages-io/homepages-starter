// How each vocabulary key is drawn: the still for a highlight, the glyph for a list row.
// Typed complete over the catalog's keys, so a key offered without a drawing fails the
// type check. Kept out of the schema's module graph; only the render imports it.
import type { AuthorImage } from "@homepages/concrete";

import kitchenGlyph from "@/assets/icons/kitchen.svg";
import lobbyGlyph from "@/assets/icons/lobby.svg";
import parkingGlyph from "@/assets/icons/parking.svg";
import utilitiesGlyph from "@/assets/icons/utilities.svg";
import bikeStorage from "../assets/bike-storage.jpg";
import buildingIntercom from "../assets/building-intercom.jpg";
import carCharging from "../assets/car-charging.jpg";
import centralAir from "../assets/central-air.jpg";
import deckOrPatio from "../assets/deck-or-patio.jpg";
import dogRun from "../assets/dog-run.jpg";
import dogWashStation from "../assets/dog-wash-station.jpg";
import elevator from "../assets/elevator.jpg";
import firepit from "../assets/firepit.jpg";
import gameRoom from "../assets/game-room.jpg";
import garageParking from "../assets/garage-parking.jpg";
import grill from "../assets/grill.jpg";
import gym from "../assets/gym.jpg";
import homeOffice from "../assets/home-office.jpg";
import homeTheatre from "../assets/home-theatre.jpg";
import armchairGlyph from "../assets/icons/armchair.svg";
import ballGlyph from "../assets/icons/ball.svg";
import bathtubGlyph from "../assets/icons/bathtub.svg";
import bedGlyph from "../assets/icons/bed.svg";
import bookGlyph from "../assets/icons/book.svg";
import boxesGlyph from "../assets/icons/boxes.svg";
import briefcaseGlyph from "../assets/icons/briefcase.svg";
import coffeeGlyph from "../assets/icons/coffee.svg";
import conciergeBellGlyph from "../assets/icons/concierge-bell.svg";
import diningGlyph from "../assets/icons/dining.svg";
import fireplaceGlyph from "../assets/icons/fireplace.svg";
import flowerGlyph from "../assets/icons/flower.svg";
import hangerGlyph from "../assets/icons/hanger.svg";
import leafGlyph from "../assets/icons/leaf.svg";
import mountainGlyph from "../assets/icons/mountain.svg";
import paintRollerGlyph from "../assets/icons/paint-roller.svg";
import paletteGlyph from "../assets/icons/palette.svg";
import refrigeratorGlyph from "../assets/icons/refrigerator.svg";
import showerGlyph from "../assets/icons/shower.svg";
import spaGlyph from "../assets/icons/spa.svg";
import sunGlyph from "../assets/icons/sun.svg";
import toysGlyph from "../assets/icons/toys.svg";
import treesGlyph from "../assets/icons/trees.svg";
import verticalArrowGlyph from "../assets/icons/vertical-arrow.svg";
import wavesGlyph from "../assets/icons/waves.svg";
import wineGlyph from "../assets/icons/wine.svg";
import inUnitLaundry from "../assets/in-unit-laundry.jpg";
import mailRoom from "../assets/mail-room.jpg";
import petFriendly from "../assets/pet-friendly.jpg";
import pool from "../assets/pool.jpg";
import sauna from "../assets/sauna.jpg";
import smartLockSystem from "../assets/smart-lock-system.jpg";
import smartThermostat from "../assets/smart-thermostat.jpg";
import solarPanels from "../assets/solar-panels.jpg";
import type { HighlightKey, IconKey } from "./catalog";

export type AmenityStill = { image: AuthorImage; alt: string };

const STILLS: Record<HighlightKey, AmenityStill> = {
  "bike-storage": { image: bikeStorage, alt: "A bike storage room." },
  "building-intercom": { image: buildingIntercom, alt: "A building intercom." },
  "car-charging": { image: carCharging, alt: "An electric car charging." },
  "central-air": { image: centralAir, alt: "A central air vent." },
  "deck-or-patio": { image: deckOrPatio, alt: "A deck or patio." },
  "dog-run": { image: dogRun, alt: "A dog run." },
  "dog-wash-station": { image: dogWashStation, alt: "A dog wash station." },
  elevator: { image: elevator, alt: "An elevator." },
  firepit: { image: firepit, alt: "A firepit." },
  "game-room": { image: gameRoom, alt: "A game room." },
  "garage-parking": { image: garageParking, alt: "Garage parking." },
  grill: { image: grill, alt: "An outdoor grill." },
  gym: { image: gym, alt: "A gym." },
  "home-office": { image: homeOffice, alt: "A home office." },
  "home-theatre": { image: homeTheatre, alt: "A home theatre." },
  "in-unit-laundry": { image: inUnitLaundry, alt: "In-unit laundry." },
  "mail-room": { image: mailRoom, alt: "A mail room." },
  "pet-friendly": { image: petFriendly, alt: "A pet-friendly home." },
  pool: { image: pool, alt: "A swimming pool." },
  sauna: { image: sauna, alt: "A sauna." },
  "smart-lock-system": { image: smartLockSystem, alt: "A smart lock." },
  "smart-thermostat": { image: smartThermostat, alt: "A smart thermostat." },
  "solar-panels": { image: solarPanels, alt: "Solar panels." },
};

const GLYPHS: Record<IconKey, string> = {
  palette: paletteGlyph,
  kitchen: kitchenGlyph,
  refrigerator: refrigeratorGlyph,
  dining: diningGlyph,
  bathtub: bathtubGlyph,
  shower: showerGlyph,
  bed: bedGlyph,
  hanger: hangerGlyph,
  "vertical-arrow": verticalArrowGlyph,
  sun: sunGlyph,
  mountain: mountainGlyph,
  fireplace: fireplaceGlyph,
  armchair: armchairGlyph,
  boxes: boxesGlyph,
  wine: wineGlyph,
  "paint-roller": paintRollerGlyph,
  trees: treesGlyph,
  flower: flowerGlyph,
  waves: wavesGlyph,
  "concierge-bell": conciergeBellGlyph,
  lobby: lobbyGlyph,
  spa: spaGlyph,
  ball: ballGlyph,
  briefcase: briefcaseGlyph,
  coffee: coffeeGlyph,
  book: bookGlyph,
  toys: toysGlyph,
  leaf: leafGlyph,
  parking: parkingGlyph,
  utilities: utilitiesGlyph,
};

/** A stored highlight key's still; undefined for a key the library lacks. */
export function amenityStill(key: string): AmenityStill | undefined {
  return Object.hasOwn(STILLS, key) ? STILLS[key as HighlightKey] : undefined;
}

/** A stored icon key's glyph file. Undefined for a key the vocabulary retired, which a
 *  published row may hold indefinitely (adoption keeps it) and globals.css still draws. */
export function amenityGlyph(key: string): string | undefined {
  return Object.hasOwn(GLYPHS, key) ? GLYPHS[key as IconKey] : undefined;
}
