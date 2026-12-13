import { section } from "@homepages/concrete";

import { SuitePage } from "../../components/SuitePage";
import { suiteDisplay, suiteSlots } from "../../lib/suites";

// Suite 2 of the property's spaces (lib/suites.ts). Six sibling sections share one render.
export const Suite2 = section({ key: "suite-2", label: "Suite 2", display: suiteDisplay(2), slots: suiteSlots(2) }, (bindings) => <SuitePage {...bindings} page="suite-2" />);
