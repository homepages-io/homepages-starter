import { Amenities } from "@/sections/amenities/section";
import { AvailableUnits } from "@/sections/available-units/section";
import { Faq } from "@/sections/faq/section";
import { FavoritePlaces } from "@/sections/favorite-places/section";
import { Footer } from "@/sections/footer/section";
import { Gallery } from "@/sections/gallery/section";
import { Header } from "@/sections/header/section";
import { Hero } from "@/sections/hero/section";
import { Neighborhood } from "@/sections/neighborhood/section";
import { PropertyOverview } from "@/sections/property-overview/section";
import { Realtor } from "@/sections/realtor/section";
import { Tour3D } from "@/sections/tour-3d/section";
import { VideoTour } from "@/sections/video-tour/section";

// The site's one building page, in the design's scroll order; every instance takes the
// `<key>-1` default id. Only the chrome is `required` (header, hero, footer); every band
// between is the owner's to drop, and the links into a band that is off go with it. The
// import order is also the stylesheet's: nothing is layered, so where two sections declare
// one class this order settles it.
export const Home = () => (
  <>
    <Header />
    <Hero />
    <PropertyOverview />
    <AvailableUnits />
    <Gallery />
    <Tour3D />
    <VideoTour />
    <Amenities />
    <Neighborhood />
    <FavoritePlaces />
    <Faq />
    <Realtor />
    <Footer />
  </>
);
