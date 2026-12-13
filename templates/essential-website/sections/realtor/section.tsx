import "./styles.css";

import { compute, facts, fill, image, list, object, row, Section, section, select, text, url } from "@homepages/concrete";
import { PROPERTY } from "@/fill-reads";

import { FavoritePlaces } from "@/sections/favorite-places/section";
import RealtorCarousel from "./RealtorCarousel.island";

const team_members = list({
  source: facts.contacts,
  label: "Team members",
  required: true,
  item: (el) => {
    const contact = row({ label: "Contact", from: facts.contacts, source: el });
    const name = text.short({
      label: "Name",
      cap: 80,
      required: true,
      source: contact.name,
    });
    return object({
      label: name,
      fields: {
        contact,
        headshot: image({
          label: "Headshot",
          // Free: the frame follows the member count (portrait in the carousel, square solo,
          // fixed height side by side), and a locked cut follows only the viewport.
          crop: { mode: "free" },
          required: true,
          source: contact.headshot,
        }),
        // The bio folds behind a Read more at the 350 characters it was drawn for
        // (components/TeamMemberCard.tsx), so its cap is about three folds and its brief names
        // the length. The cards grow with their text, so the quote breaks nothing at any
        // length and keeps the 170 it was drawn for.
        bio: text.long({
          label: "Bio",
          cap: 1050,
          source: fill.write({
            reads: [...PROPERTY, contact.name, contact.title, contact.org_name, contact.bio],
            brief: "A team member's short biography on their card in the listing team section, in the third person and about fifty words, for a visitor getting to know who they would work with: their role and the experience that bears on this property, told from the name, title, brokerage and bio they submitted and nothing beyond them. It keeps years in the business, the neighborhoods they cover, how they came to real estate and what they do on this listing, and leaves out awards, hobbies, family and mission statements. A sparse bio gives a biography as short as what it holds, and an empty one a single sentence from their title and brokerage.",
          }),
        }),
        quote: text.long({
          label: "Quote",
          cap: 170,
          source: fill.write({
            // A bound row's fill sees only its reads, so the member's own facts are
            // listed. The favorite-places line is read so this one takes another
            // subject; that section imports nothing of this one, so it is acyclic.
            reads: [contact.name, contact.title, contact.bio, ...PROPERTY, FavoritePlaces.slots.agent_recommendation.fields.agent_quote],
            // The brief's empty answer is valid; without `none` it is retried.
            none: true,
            brief: "This team member's own words on their card, in the first person, to a buyer weighing this home: the one thing they would tell that buyer to check before buying, where their bio and this home meet, on a subject other than the area (favorite-places.agent_recommendation.agent_quote in reads). When nothing in their bio bears on this home, answer with nothing.",
          }),
        }),
        name,
        title: text.short({
          label: "Title",
          cap: 80,
          required: true,
          source: contact.title,
        }),
        instagram_url: url({
          label: "Instagram",
          source: contact.instagram,
        }),
        phone: text.short({
          label: "Phone",
          cap: 40,
          required: true,
          source: contact.phone,
        }),
        linkedin_url: url({
          label: "LinkedIn",
          source: contact.linkedin,
        }),
        logo: image({
          label: "Logo",
          source: contact.logo_dark,
        }),
      },
    });
  },
});

// The listing team, one card per attached contact (RealtorCarousel.island.tsx); the
// section hides itself while its list holds none, so a member removed here counts. Only
// the bio and quote are written.
export const Realtor = section(
  {
    key: "realtor",
    label: "Realtor",
    display: {
      visibility: select({
        from: ["visible", "hidden"],
        source: compute({ reads: [team_members] }, (rows) => ((rows ?? []).length > 0 ? "visible" : "hidden")),
      }),
    },
    slots: {
      section_title: text.medium({
        label: "Section title",
        cap: 90,
        source: compute(() => "Meet the listing team"),
      }),
      team_members,
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="overflow-x-clip bg-background text-ink lg:[container-type:inline-size]">
      <div className="flex w-full flex-col px-3 py-12 bp390:px-4 md:px-5 lg:px-4 lg:py-20 bp1440:px-5 bp1440:py-[6.25rem] bp1920:px-0 bp1920:py-[9.375rem]">
        <RealtorCarousel bindings={slot} />
      </div>
    </Section>
  ),
);
