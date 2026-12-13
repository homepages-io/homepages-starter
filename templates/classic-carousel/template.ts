// A ten-slide Instagram carousel at 1080×1350, one section per page. Page order is
// output order, the order the exported image set carries.
import { defineTemplate, instagramPortrait, facts } from "@homepages/concrete";

import "./globals.css";
import icon from "./icon.svg";
import { AgentSlide } from "./pages/agent";
import { AmenitiesSlide } from "./pages/amenities";
import { CoverSlide } from "./pages/cover";
import { CtaSlide } from "./pages/cta";
import { GallerySlide } from "./pages/gallery";
import { NeighborhoodSlide } from "./pages/neighborhood";
import { PhotoSlide } from "./pages/photo";
import { TourSlide } from "./pages/tour";
import { UnitSlide } from "./pages/unit";
import { VisionSlide } from "./pages/vision";

export default defineTemplate({
  key: "classic-carousel",
  name: "Classic Carousel",
  format: instagramPortrait,
  icon,
  access: "global",
  // Object key = page id, insertion order = output order.
  facts,
  pages: {
    cover: { label: "Cover", page: CoverSlide },
    vision: { label: "The Vision", page: VisionSlide, optional: true },
    unit: { label: "The Residence", page: UnitSlide, optional: true },
    photo: { label: "Inside", page: PhotoSlide, optional: true },
    gallery: { label: "Gallery", page: GallerySlide, optional: true },
    amenities: { label: "Amenities", page: AmenitiesSlide, optional: true },
    neighborhood: { label: "Neighborhood", page: NeighborhoodSlide, optional: true },
    tour: { label: "3D Tour", page: TourSlide, optional: true },
    agent: { label: "Your Agent", page: AgentSlide, optional: true },
    cta: { label: "Get in Touch", page: CtaSlide, optional: true },
  },
  preview: {
    blurb: "A ten-slide Instagram carousel, from cover to agent call-to-action.",
    intents: ["for_sale", "for_rent"],
    types: ["single_family", "condo_townhome", "multi_family", "investment"],
    demoUrl: null,
  },
  fixtures: "./fixtures/index.json",
});
