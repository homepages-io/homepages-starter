import { section } from "@homepages/concrete";

import { SuitePage } from "../../components/SuitePage";
import { suiteDisplay, suiteSlots } from "../../lib/suites";

// Suite 4 of the property's spaces (lib/suites.ts). Six sibling sections share one render.
export const Suite4 = section({ key: "suite-4", label: "Suite 4", display: suiteDisplay(4), slots: suiteSlots(4) }, (bindings) => <SuitePage {...bindings} page="suite-4" />);
