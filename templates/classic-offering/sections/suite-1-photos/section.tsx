import { section } from "@homepages/concrete";

import { SuitePhotos } from "../../components/SuitePhotos";
import { suitePhotoDisplay, suitePhotoSlots } from "../../lib/suites";

// Suite 1's existing-conditions photos (lib/suites.ts).
export const Suite1Photos = section({ key: "suite-1-photos", label: "Suite 1 photos", display: suitePhotoDisplay(1), slots: suitePhotoSlots(1) }, (bindings) => (
  <SuitePhotos {...bindings} page="suite-1-photos" />
));
