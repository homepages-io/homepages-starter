import { Back } from "@/sections/back/section";
import { Cover } from "@/sections/cover/section";
import { Flap } from "@/sections/flap/section";
import { Left } from "@/sections/left/section";
import { Middle } from "@/sections/middle/section";
import { Right } from "@/sections/right/section";

// One horizontal page per printed side, its three panels its sections in the order they lie on the
// sheet, left to right: the outside reads flap, back cover, cover; the inside left, middle,
// right.
export const OutsideSheet = () => (
  <>
    <Flap />
    <Back />
    <Cover />
  </>
);

export const InsideSheet = () => (
  <>
    <Left />
    <Middle />
    <Right />
  </>
);
