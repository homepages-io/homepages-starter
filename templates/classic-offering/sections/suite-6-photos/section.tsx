import { section } from "@homepages/concrete";

import { SuitePhotos } from "../../components/SuitePhotos";
import { suitePhotoDisplay, suitePhotoSlots } from "../../lib/suites";

// Suite 6's existing-conditions photos (lib/suites.ts).
export const Suite6Photos = section({ key: "suite-6-photos", label: "Suite 6 photos", display: suitePhotoDisplay(6), slots: suitePhotoSlots(6) }, (bindings) => (
  <SuitePhotos {...bindings} page="suite-6-photos" />
));
