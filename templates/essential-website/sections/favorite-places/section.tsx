import "./styles.css";

import { compute, facts, fill, image, object, Section, section, select, text } from "@homepages/concrete";

import FavoritePlacesMotion from "./FavoritePlacesMotion.island";
import { LISTING_ICON_OPTIONS, type ListingIcon } from "./lib/icon-options";
import { localReadTitle } from "./lib/local-read-title";

// The primary contact: the first of `facts.contacts`, so the page follows the user's
// order in Details. The header and each section showing the agent state this same rule.
const agent = compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null);

// Every text's cap is the most the section holds before something breaks, all at their caps
// at once: the cards are a fixed height at 768, where a summary past 1.12 times the 220 it
// was drawn for spills its card, so the summaries, the quote and the title take that factor.
// A card's title keeps its 60, which the card holds beside a summary at its cap.

// One fixed local-information card: its category and icon are editable defaults, its
// summary written for the property. Three slots, not a list: the categories are the
// design's, so no fill originates the rows, and a computed list's rows cannot carry a fill.
const localCard = (category: string, icon: ListingIcon, summary: ReturnType<typeof fill.write>) => {
  const title = text.short({ label: "Title", cap: 60, source: compute(() => category) });
  return object({
    label: title,
    fields: {
      title,
      icon: select({ label: "Icon", values: LISTING_ICON_OPTIONS, source: compute(() => icon) }),
      summary: text.long({ label: "Summary", cap: 246, source: summary }),
    },
  });
};

// The agent's read on the area: a title from their first name, their quote and byline,
// and three local-information cards.
export const FavoritePlaces = section(
  {
    key: "favorite-places",
    label: "Favorite Places",
    slots: {
      section_title: text.medium({
        label: "Section title",
        cap: 100,
        source: compute({ reads: [agent.name] }, (name) => localReadTitle(name)),
      }),
      agent_recommendation: object({
        label: compute(() => "Agent recommendation"),
        fields: {
          agent_quote: text.long({
            label: "Agent quote",
            cap: 168,
            // One person answering one buyer's question. It speaks to the area as a whole,
            // so this reads no map list (the rows place the pins) and nothing
            // of the home itself, which is not the question.
            source: fill.write({
              reads: [facts.address, agent.name, agent.title],
              brief:
                "The listing agent's own words, in the first person, to a buyer who has just toured this home: what the agent knows of the neighborhood as a place to live, the whole of it rather than any one place, in one or two sentences a person would say across a kitchen counter. Never a distance, a rating, how good the schools are or who lives here.",
            }),
          }),
          agent_headshot: image({
            label: "Agent headshot",
            source: agent.headshot,
          }),
          agent_name: text.short({
            label: "Agent name",
            cap: 80,
            source: agent.name,
          }),
          agent_title: text.short({
            label: "Agent title",
            cap: 80,
            source: agent.title,
          }),
        },
      }),
      // The cards read the address alone: each is the writer's own research, and what the
      // property's documents say of the area would stand in for it.
      schools_card: localCard(
        "Schools",
        "school",
        fill.write({
          reads: [facts.address],
          brief: "What the listing agent tells someone weighing this home about the schools around it, in the first person, found by searching the web: the specifics that let them judge for themselves. It names the public district with an award or ranking the search found, saying who gave it, and the notable private schools nearby. Where the search finds no award or ranking, it gives the private schools or how schooling works here. It states those facts and leaves the conclusion to the reader, with no word of its own on how good any school is. Never which school or district this address is zoned for, who the schools suit, a drive time, a date or deadline, or anything about the agent's own life or clients.",
        }),
      ),
      transit_card: localCard(
        "Public Transportation",
        "transit",
        fill.write({
          reads: [facts.address],
          brief: "What the listing agent tells someone weighing this home about getting around from it, in the first person, found by searching the web: the line or road people here rely on to reach work and the city, what it connects to, and whether daily life here takes a car. Never a schedule, a frequency, a distance, a travel time, the exact path of a route, or anything about the agent's own life or clients.",
        }),
      ),
      healthcare_card: localCard(
        "Healthcare",
        "healthcare",
        fill.write({
          reads: [facts.address],
          brief: "What the listing agent tells someone weighing this home about healthcare around it, in the first person, found by searching the web: the major hospitals people here turn to and what they are recognized for, and where everyday care is. Never a drive time, a rating, opening hours, a phone number, or anything about the agent's own life or clients.",
        }),
      ),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="overflow-x-clip bg-background text-ink">
      <div className="flex w-full flex-col px-3 pb-12 bp390:px-4 md:max-lg:px-5 lg:px-4 lg:pb-20 bp1440:!px-5 bp1440:!pb-[6.25rem] bp1920:mx-auto bp1920:max-w-[95rem] bp1920:!px-0 bp1920:!pb-[9.375rem]">
        <FavoritePlacesMotion bindings={slot} />
      </div>
    </Section>
  ),
);
