import { section } from "@homepages/concrete";

import { SuitePhotos } from "../../components/SuitePhotos";
import { suitePhotoDisplay, suitePhotoSlots } from "../../lib/suites";

// Suite 3's existing-conditions photos (lib/suites.ts).
export const Suite3Photos = section({ key: "suite-3-photos", label: "Suite 3 photos", display: suitePhotoDisplay(3), slots: suitePhotoSlots(3) }, (bindings) => (
  <SuitePhotos {...bindings} page="suite-3-photos" />
));
