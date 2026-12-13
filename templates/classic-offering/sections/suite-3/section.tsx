import { section } from "@homepages/concrete";

import { SuitePage } from "../../components/SuitePage";
import { suiteDisplay, suiteSlots } from "../../lib/suites";

// Suite 3 of the property's spaces (lib/suites.ts). Six sibling sections share one render.
export const Suite3 = section({ key: "suite-3", label: "Suite 3", display: suiteDisplay(3), slots: suiteSlots(3) }, (bindings) => <SuitePage {...bindings} page="suite-3" />);
