import { section } from "@homepages/concrete";

import { SuitePhotos } from "../../components/SuitePhotos";
import { suitePhotoDisplay, suitePhotoSlots } from "../../lib/suites";

// Suite 5's existing-conditions photos (lib/suites.ts).
export const Suite5Photos = section({ key: "suite-5-photos", label: "Suite 5 photos", display: suitePhotoDisplay(5), slots: suitePhotoSlots(5) }, (bindings) => (
  <SuitePhotos {...bindings} page="suite-5-photos" />
));
