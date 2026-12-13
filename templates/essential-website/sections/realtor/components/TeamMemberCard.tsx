"use client";

// One team member's card. `data-mode` (solo, collapsed, expanded) is the whole layout
// switch: styles.css places the same slot markers in each mode's grid, so no Slot.* node
// is drawn twice.

import { type FieldBinding, type ItemBinding, Slot, type SlotBinding, type SlotBindingMap } from "@homepages/concrete";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import { ReadMoreWords } from "@/components/ReadMoreWords";
import type { RevealPhase } from "@/lib/reveal-phase";
import instagramIcon from "../assets/instagram.svg";
import linkedinIcon from "../assets/linkedin.svg";
import whatsappIcon from "../assets/whatsapp.svg";
import { whatsappHref } from "../lib/whatsapp-href";
import type { Realtor } from "../section";

type TeamMembersBinding = SlotBindingMap<typeof Realtor.schema>["team_members"];
type TeamRow = TeamMembersBinding extends SlotBinding<infer Data> ? ItemBinding<Data> : never;

// The bio's designed length: past it the bio folds behind a Read more, and the schema's
// cap (section.tsx) is the room beyond the fold.
const BIO_FOLD_AT = 350;

const SOCIAL_LINK_CLASS =
  "realtor-social-link grid place-items-center rounded-control transition-colors hover:bg-divider focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink";

type TeamMemberCardProps = {
  row: TeamRow;
  carousel: boolean;
  expanded: boolean;
  /** The section's reveal, for the name and title. */
  phase: RevealPhase;
  /** The bio and quote's reveal: hidden on a collapsed card. */
  copyPhase: RevealPhase;
  reduceMotion: boolean;
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  /** Called with this card's row index: a pointer's end position, or the activating key. */
  onActivate: (index: number, event: CardActivation) => void;
};

export type CardActivation = { clientX: number; clientY: number } | KeyboardEvent<HTMLElement>;

export function TeamMemberCard({
  row,
  carousel,
  expanded,
  phase,
  copyPhase,
  reduceMotion,
  onPointerDown,
  onActivate,
}: TeamMemberCardProps): ReactNode {
  const mode = !carousel ? "solo" : expanded ? "expanded" : "collapsed";
  const name = row.name.present ? row.name.value : "realtor";

  return (
    <Slot.Object
      slot={row}
      as="article"
      data-mode={mode}
      tabIndex={carousel ? 0 : undefined}
      aria-expanded={carousel ? expanded : undefined}
      aria-label={carousel ? (expanded ? `Hide ${name} profile` : `Show ${name} profile`) : undefined}
      className={`realtor-card min-w-0 ${carousel ? "cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink" : ""}`}
      onPointerDown={carousel ? onPointerDown : undefined}
      onClick={
        carousel
          ? (event) => {
              onActivate(row.index, { clientX: event.clientX, clientY: event.clientY });
            }
          : undefined
      }
      onKeyDown={
        carousel
          ? (event) => {
              if (event.target !== event.currentTarget) return;
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              onActivate(row.index, event);
            }
          : undefined
      }
    >
      <div aria-hidden={(carousel && expanded) || undefined} className="realtor-card__image w-full overflow-hidden">
        <Slot.Image
          slot={row.headshot}
          fit="cover"
          sizes={carousel ? "16.25rem" : "100vw"}
          className="size-full object-cover"
        />
      </div>
      <div className="realtor-card__details min-w-0 flex-col gap-3">
        <Slot.Text
          slot={row.bio}
          as="p"
          multiline
          hidden={!row.bio.present}
          className="w-full text-[1.125rem] leading-[1.4] lg:text-base bp1440:text-[1.25rem]"
        >
          {row.bio.present ? (
            <ReadMoreWords value={row.bio.value} budget={BIO_FOLD_AT} multiline phase={copyPhase} reduceMotion={reduceMotion} />
          ) : null}
        </Slot.Text>
        <Slot.Text
          slot={row.quote}
          as="p"
          hidden={!row.quote.present}
          className="w-full text-small leading-[1.4] text-ink/40 bp1440:text-base"
        >
          {row.quote.present ? (
            <>
              <span aria-hidden="true">“</span>
              <AnimatedWords value={row.quote.value} phase={copyPhase} reduceMotion={reduceMotion} />
              <span aria-hidden="true">”</span>
            </>
          ) : null}
        </Slot.Text>
      </div>
      <div className="realtor-card__identity min-w-0">
        <Slot.Text slot={row.name} as="p" className="max-bp1440:text-small leading-[1.4] bp1440:text-base">
          {row.name.present ? <AnimatedWords value={row.name.value} phase={phase} reduceMotion={reduceMotion} /> : null}
        </Slot.Text>
        <Slot.Text slot={row.title} as="p" className="max-bp1440:text-small leading-[1.4] text-ink/40 bp1440:text-base">
          {row.title.present ? <AnimatedWords value={row.title.value} phase={phase} reduceMotion={reduceMotion} /> : null}
        </Slot.Text>
      </div>
      <div className="realtor-card__socials items-center">
        <SocialLink slot={row.instagram_url} icon={instagramIcon} label="Instagram" />
        <WhatsAppLink slot={row.phone} />
        <SocialLink slot={row.linkedin_url} icon={linkedinIcon} label="LinkedIn" />
      </div>
      <div className="realtor-card__logo shrink-0">
        <Slot.Image
          slot={row.logo}
          fit="contain"
          frame={false}
          sizes={carousel ? "12.5rem" : "16.25rem"}
        />
      </div>
    </Slot.Object>
  );
}

/** A profile link, or its marker alone (screen-reader text) while the URL is empty. */
function SocialLink<D extends { type: "url" }>({
  slot,
  icon,
  label,
}: {
  slot: FieldBinding<D>;
  icon: string;
  label: string;
}): ReactNode {
  if (!slot.present) {
    return (
      <Slot.Url slot={slot} as="span" className="sr-only">
        {label}
      </Slot.Url>
    );
  }

  return (
    <Slot.Url
      slot={slot}
      as="a"
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className={SOCIAL_LINK_CLASS}
      onClick={(event) => event.stopPropagation()}
    >
      <img src={icon} alt="" aria-hidden="true" className="size-[87.5%]" />
    </Slot.Url>
  );
}

/** The phone, drawn only as a WhatsApp chat link; its marker alone when it has no digits. */
function WhatsAppLink({ slot }: { slot: TeamRow["phone"] }): ReactNode {
  const href = slot.present ? whatsappHref(slot.value) : null;

  if (!href) {
    return <Slot.Text slot={slot} as="span" className="sr-only" />;
  }

  return (
    <Slot.Text
      slot={slot}
      as="a"
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp"
      className={`${SOCIAL_LINK_CLASS} text-ink`}
      onClick={(event) => event.stopPropagation()}
    >
      <img src={whatsappIcon} alt="" aria-hidden="true" className="size-full" />
    </Slot.Text>
  );
}
