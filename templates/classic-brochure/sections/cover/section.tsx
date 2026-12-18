import { compute, type CropConfig, facts, fill, image, process, Section, section, select, Slot, text } from "@homepages/concrete";

import { PhotosGlyph } from "@/components/icons";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { PROPERTY } from "@/fill-reads";
import { coverAddressLine } from "./lib/address-line";
import { streetWithoutType } from "./lib/street-without-type";

// The front cover: the photograph over the ink ground, then the title (the building's own
// logo, or the address wordmark: the variant, since the two are different fields and the
// user may switch to the logo case to upload one), the tagline and the address line. Coordinates are
// design px inside the 600 x 900 trim (`globals.css`).

const HERO_CROP = { mode: "locked", aspect: 600 / 450, aspectLabel: "Cover" } as const satisfies CropConfig;

const BUILDING_MARK =
  "The building's own brand mark: a wordmark, logotype or monogram for the property itself, whose caption reads as lettering or a flat graphic on a plain ground. Never a brokerage's or a developer's mark, a room, a facade, a rendering, a floor plan or signage photographed on site. Where the mark comes in a light and a dark version, choose the light one: the cover prints it on a dark ground. Leave the slot empty when no upload is such a mark: without one the cover prints the street address.";

const HERO_BRIEF =
  "The widest, best-lit exterior of this property, the building the whole subject of the frame, shot from the street or across it. Prefer a twilight or curb-appeal shot. Never an interior, a detail, an amenity or a floor plan.";

// Every text's cap is the most the cover holds before something breaks: the tagline five
// lines of the 438-wide column under a street and city on two lines, stopping short of the
// address line; a one-line text's is the most its line holds.
const TAGLINE_BRIEF =
  "The line under the property's name on the brochure's front cover, read by a buyer or renter picking it up: what the property is and the place it stands in. A short line of about ten words rather than a sentence, with no final period, and with no street address, price or count of beds or baths.";

// Declared first: the inside left panel's picks read the hero to keep it off their boxes.
const heroPhoto = image({
  label: "Cover photo",
  crop: HERO_CROP,
  from: facts.property_media,
  source: fill.pick({ brief: HERO_BRIEF, reads: [facts.uploads] }),
});

// Declared first: the variant's default computes from it.
const propertyLogo = image({
  label: "Property logo",
  when: "logo",
  crop: { mode: "free" },
  from: facts.uploads,
  process: [process.cutout()],
  source: fill.pick({ brief: BUILDING_MARK }),
});

export const Cover = section(
  {
    key: "cover",
    label: "Cover",
    required: true,
    display: {
      // The logo case when the pick found a mark; the user may switch either way. `address`
      // leads, so a failed compute lands on the case every property can draw.
      variant: select({
        values: ["address", "logo"],
        source: compute({ reads: [propertyLogo] }, (logo) => (logo ? "logo" : "address")),
      }),
    },
    slots: {
      heroPhoto,
      propertyLogo,
      // The address wordmark: the street without its type, then the city. Two slots because
      // the render sets them apart (the street in the medium weight, the city at 60 %); the
      // footer line keeps the full address. Each part's cap is the most one line of the title
      // block's 500 holds, so the lockup is two lines at most and a five-line tagline under it
      // still ends above the address line.
      street: text.short({ label: "Wordmark street", when: "address", cap: 28, source: compute({ reads: [facts.address.street] }, (street) => streetWithoutType(street) || null) }),
      city: text.short({ label: "Wordmark city", when: "address", cap: 28, source: compute({ reads: [facts.address.city] }, (city) => city?.trim() || null) }),
      tagline: text.medium({ label: "Tagline", cap: 115, source: fill.write({ reads: PROPERTY, brief: TAGLINE_BRIEF }) }),
      addressLine: text.short({
        label: "Address line",
        cap: 55,
        source: compute({ reads: [facts.address] }, (address) => coverAddressLine(address)),
      }),
    },
  },
  ({ slot, nav, variant }) => (
    <Section id={nav.selfAnchor} className="relative w-612.5 overflow-hidden bg-ink text-ground [print-color-adjust:exact]">
      <div className="absolute inset-y-bleed left-0 right-bleed">
        {/* The photograph bleeds off the top and both sides, 625 x 462.5 from the trim's corner
            outset by the bleed: the section clips the side at the fold. */}
        <Slot.Image
          slot={slot.heroPhoto}
          frame={false}
          fit="cover"
          className="concrete-image-frame absolute -top-bleed -left-bleed h-462.5 w-625 max-w-none"
        />
        {slot.heroPhoto.present ? null : (
          <MediaPlaceholder
            icon={<PhotosGlyph className="size-20" />}
            label="Photos coming soon"
            className="pointer-events-none absolute -top-bleed -left-bleed h-462.5 w-625 bg-ground-well text-ground-soft"
          />
        )}

        {/* The photograph's shade: a radial gradient, black to clear at 20 % layer opacity,
            centred on the trim's top-left corner with semi-axes 375 (turned 36.84 degrees,
            toward the photo's centre) and 440. CSS cannot turn a gradient's ellipse, so the
            box turns, clipped by the photograph's bleed box. Never a filter: Chromium
            rasterises the whole page into the PDF when one is present. */}
        <div className="pointer-events-none absolute -top-bleed -left-bleed h-462.5 w-625 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-427.5 -left-362.5 h-880 w-750 rotate-[36.84deg] bg-[image:radial-gradient(ellipse_calc(375*var(--spacing))_calc(440*var(--spacing))_at_center,var(--color-shade),transparent)]" />
        </div>

        {/* The title block: the logo 30 tall, or the wordmark, street then city on one
            baseline and the city under the street once the line is full. The logo case with
            no logo yet draws its null state, the box the user uploads into. */}
        <div className="absolute top-500 left-50 flex w-500 flex-col items-start gap-32">
          {variant !== "logo" ? (
            <h1 className="flex max-w-500 flex-wrap items-baseline gap-x-[0.25em] text-wordmark leading-wordmark font-normal">
              <Slot.Text slot={slot.street} as="span" className="font-medium text-white" />
              <Slot.Text slot={slot.city} as="span" className="text-white-dim" />
            </h1>
          ) : slot.propertyLogo.present ? (
            <Slot.Image slot={slot.propertyLogo} alt="" frame={false} fit="contain" className="h-30! w-auto! max-w-500" />
          ) : (
            <div className="relative h-60 w-240 overflow-hidden rounded-photo">
              <Slot.Image slot={slot.propertyLogo} alt="" frame={false} className="concrete-image-frame size-full" />
              <MediaPlaceholder icon={<PhotosGlyph className="size-20" />} label="Logo coming soon" className="pointer-events-none absolute inset-0 bg-ground-well text-ground-soft" />
            </div>
          )}
          <Slot.Text slot={slot.tagline} as="p" className="w-438 text-title leading-title tracking-title" />
        </div>

        <Slot.Text slot={slot.addressLine} as="p" className="absolute top-840 left-50 text-eyebrow leading-eyebrow tracking-eyebrow whitespace-nowrap text-white-soft uppercase" />
      </div>
    </Section>
  ),
);
