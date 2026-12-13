import { section } from "@homepages/concrete";

import { SuitePhotos } from "../../components/SuitePhotos";
import { suitePhotoDisplay, suitePhotoSlots } from "../../lib/suites";

// Suite 4's existing-conditions photos (lib/suites.ts).
export const Suite4Photos = section({ key: "suite-4-photos", label: "Suite 4 photos", display: suitePhotoDisplay(4), slots: suitePhotoSlots(4) }, (bindings) => (
  <SuitePhotos {...bindings} page="suite-4-photos" />
));
