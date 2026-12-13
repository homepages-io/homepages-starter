import { section } from "@homepages/concrete";

import { SuitePhotos } from "../../components/SuitePhotos";
import { suitePhotoDisplay, suitePhotoSlots } from "../../lib/suites";

// Suite 2's existing-conditions photos (lib/suites.ts).
export const Suite2Photos = section({ key: "suite-2-photos", label: "Suite 2 photos", display: suitePhotoDisplay(2), slots: suitePhotoSlots(2) }, (bindings) => (
  <SuitePhotos {...bindings} page="suite-2-photos" />
));
