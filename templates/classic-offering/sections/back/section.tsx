import { bindItems, compute, type CropConfig, email, facts, fill, image, list, object, phone, row, Section, section, Slot, text, url } from "@homepages/concrete";

import { EqualHousing } from "../../components/EqualHousing";
import { Icon } from "../../components/Icon";
import { MediaPlaceholder } from "../../components/MediaPlaceholder";
import { PhotosGlyph } from "../../components/PhotosGlyph";
import { PAGE } from "../../lib/page";
import { localityLine } from "../cover/lib/locality";
import { Cover } from "../cover/section";
import { Suite1 } from "../suite-1/section";
import { Suite2 } from "../suite-2/section";
import { Suite3 } from "../suite-3/section";
import { Suite4 } from "../suite-4/section";
import { Suite5 } from "../suite-5/section";
import { Suite6 } from "../suite-6/section";

// Contact: an ink panel with the property, a line
// and four live links, the mark and the web address at its foot; the entrance photo, the team
// with their photos, and the one legal block.

const PHOTO_CROP = { mode: "free" } as const satisfies CropConfig;

const lead = row({ label: "Contact", from: facts.contacts, hidden: true });

/** "thecorbel.homepages.io" from the site address, for the legal line. */
const host = (site: string | null): string | null => {
  if (!site) return null;
  try {
    return new URL(site).host;
  } catch {
    return null;
  }
};

const anchor = (site: string | null, id: string): string | null => (site ? `${site.replace(/\/$/, "")}#${id}` : null);

const legal = (site: string | null, brokerage: string | null): string => {
  return [
    "Plans, maps and imagery are for marketing purposes only, and some images may be virtually staged or rendered. Dimensions, distances and travel times are approximate.",
    "Sizes and availability may change without notice.",
    `Information is deemed reliable but not guaranteed${host(site) ? `; see ${host(site)} for current availability` : ""}.`,
    `Presented by ${brokerage ?? "the listing brokerage"}, [broker of record], MA licence #[number]. If your property is listed with another broker, this is not a solicitation of that listing.`,
  ].join(" ");
};

export const Back = section(
  {
    key: "back",
    label: "Back cover",
    required: true,
    slots: {
      lead,
      logo: image({ label: "Brokerage logo", source: lead.logo_light, crop: { mode: "free" } }),
      name: text.short({ label: "Property name", hidden: true, source: Cover.slots.cover.fields.name }),
      locality: text.short({ label: "City, state and ZIP", hidden: true, source: compute({ reads: [facts.address] }, (address) => localityLine(address)) }),
      closing: text.medium({
        label: "Closing line",
        cap: 110,
        source: compute({ reads: [Cover.slots.cover.fields.name] }, (name) => `To tour ${name ?? "the property"} or ask about terms, contact the team.`),
      }),
      tours: url({ label: "Tours link", source: compute({ reads: [facts.site_url] }, (site) => anchor(site, "tours")) }),
      tour_label: text.short({
        label: "Tours button",
        hidden: true,
        source: compute({ reads: [Suite1.slots.tour, Suite2.slots.tour, Suite3.slots.tour, Suite4.slots.tour, Suite5.slots.tour, Suite6.slots.tour] }, (...tours) => {
          const n = tours.filter(Boolean).length;
          return n > 0 ? `Virtual tours (${String(n)})` : "";
        }),
      }),
      plans: url({ label: "Floor plans link", source: compute({ reads: [facts.site_url] }, (site) => anchor(site, "plans")) }),
      tour: url({ label: "Showing link", source: compute({ reads: [facts.site_url] }, (site) => anchor(site, "showing")) }),
      host: text.short({ label: "Web address", hidden: true, source: compute({ reads: [facts.site_url] }, (site) => (site ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "")) }),
      listing: url({ label: "Listing link", source: facts.site_url }),
      photo: image({
        label: "Photo",
        crop: PHOTO_CROP,
        from: facts.property_media,
        source: fill.pick({ brief: "The street entrance, or an inviting detail of the building's front.", reads: [facts.uploads] }),
      }),
      team: list({
        label: "Team",
        max: 3,
        source: facts.contacts,
        item: (el) => {
          const contact = row({ label: "Contact", from: facts.contacts, source: el });
          const name = text.short({ label: "Name", source: contact.name });
          return object({
            label: name,
            fields: {
              contact,
              headshot: image({ label: "Portrait", source: contact.headshot }),
              name,
              title: text.short({ label: "Role", source: contact.title }),
              phone: phone({ label: "Phone", source: contact.phone }),
              email: email({ label: "Email", source: contact.email }),
            },
          });
        },
      }),
      legal: text.long({
        label: "Legal text",
        cap: 900,
        source: compute({ reads: [facts.site_url, lead.org_name] }, (site, brokerage) => legal(site, brokerage)),
      }),
    },
  },
  ({ slot, nav }) => {
    const team = bindItems(slot.team);
    const button = "type-eyebrow flex h-38 items-center justify-between rounded-xs border border-white px-16";
    return (
      <Section id={nav.selfAnchor} className={PAGE}>
        <div className="on-ink absolute top-0 left-0 flex h-816 w-412 flex-col bg-ink px-48 py-48">
          <p className="type-eyebrow">Get in touch</p>
          <Slot.Text slot={slot.name} as="h2" className="type-display mt-16 text-white" />
          <Slot.Text slot={slot.locality} as="p" className="type-eyebrow mt-12" />
          <Slot.Text slot={slot.closing} as="p" className="type-body mt-12 text-white" />
          <div className="mt-auto flex flex-col gap-9">
            <Slot.Url slot={slot.listing} as="a" className={`${button} bg-white text-ink!`}>
              View the listing online <Icon name="arrow" className="size-14" />
            </Slot.Url>
            <Slot.Url slot={slot.tours} as="a" className={slot.tour_label.present ? `${button} text-white!` : "hidden"}>
              <Slot.Text slot={slot.tour_label} as="span" selectable={false} /> <Icon name="play" className="size-14" />
            </Slot.Url>
            <Slot.Url slot={slot.plans} as="a" className={`${button} text-white!`}>
              Download floor plans <Icon name="download" className="size-14" />
            </Slot.Url>
            <Slot.Url slot={slot.tour} as="a" className={`${button} text-white!`}>
              Schedule a showing <Icon name="cal" className="size-14" />
            </Slot.Url>
          </div>
          <div className="mt-18 flex flex-col gap-10 border-t border-white-24 pt-16">
            <Slot.Image slot={slot.logo} frame={false} fit="contain" className="h-40 w-142 max-w-none shrink-0 object-left" />
            <Slot.Text slot={slot.host} as="p" className="type-small min-w-0 truncate text-white" />
          </div>
        </div>

        <div className="absolute top-0 left-412 flex h-816 w-644 flex-col">
          <div className="relative min-h-0 flex-1 bg-tint">
            <Slot.Image slot={slot.photo} frame={false} fit="cover" className="concrete-image-frame absolute inset-0 h-full w-full max-w-none" />
            {slot.photo.present ? null : <MediaPlaceholder icon={<PhotosGlyph className="size-28" />} label="Photo" className="pointer-events-none absolute inset-0 text-mute" />}
          </div>
          <Slot.List
            slot={slot.team}
            as="ul"
            className={`grid gap-24 border-t border-line pt-20 pr-48 pl-32 ${team.length === 3 ? "grid-cols-3" : team.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}
          >
            {team.map((item) => (
              <Slot.Object key={item.index} slot={item} as="li" className={`flex min-w-0 ${team.length === 3 ? "flex-col gap-8" : "gap-14"}`}>
                <div className={`shrink-0 overflow-hidden bg-tint ${team.length === 3 ? "h-104 w-96" : "h-119 w-96"}`}>
                  <Slot.Image slot={item.headshot} frame={false} fit="cover" className="concrete-image-frame h-full w-full max-w-none" />
                </div>
                <div className="flex min-w-0 flex-col">
                  <Slot.Text slot={item.name} as="p" className="type-head" />
                  <Slot.Text slot={item.title} as="p" className="type-small mt-2 text-mute" />
                  <Slot.Phone slot={item.phone} as="a" className="type-small mt-8" />
                  <Slot.Email slot={item.email} as="a" className="type-small truncate" />
                </div>
              </Slot.Object>
            ))}
          </Slot.List>
          <div className="mt-14 mr-48 mb-48 ml-32 flex flex-col gap-4 border-t border-line pt-8">
            <Slot.Text slot={slot.legal} as="p" className="type-fine" />
            <p className="type-fine flex items-center gap-8">
              <EqualHousing className="size-14 shrink-0" />
              Equal Housing Opportunity
            </p>
          </div>
        </div>
      </Section>
    );
  },
);
