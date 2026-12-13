import { section } from "@homepages/concrete";

import { SuitePage } from "../../components/SuitePage";
import { suiteDisplay, suiteSlots } from "../../lib/suites";

// Suite 1 of the property's spaces (lib/suites.ts). Six sibling sections share one render.
export const Suite1 = section({ key: "suite-1", label: "Suite 1", display: suiteDisplay(1), slots: suiteSlots(1) }, (bindings) => <SuitePage {...bindings} page="suite-1" />);
