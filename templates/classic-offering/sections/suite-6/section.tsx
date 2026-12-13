import { section } from "@homepages/concrete";

import { SuitePage } from "../../components/SuitePage";
import { suiteDisplay, suiteSlots } from "../../lib/suites";

// Suite 6 of the property's spaces (lib/suites.ts). Six sibling sections share one render.
export const Suite6 = section({ key: "suite-6", label: "Suite 6", display: suiteDisplay(6), slots: suiteSlots(6) }, (bindings) => <SuitePage {...bindings} page="suite-6" />);
