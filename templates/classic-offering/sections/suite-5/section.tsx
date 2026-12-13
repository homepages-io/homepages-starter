import { section } from "@homepages/concrete";

import { SuitePage } from "../../components/SuitePage";
import { suiteDisplay, suiteSlots } from "../../lib/suites";

// Suite 5 of the property's spaces (lib/suites.ts). Six sibling sections share one render.
export const Suite5 = section({ key: "suite-5", label: "Suite 5", display: suiteDisplay(5), slots: suiteSlots(5) }, (bindings) => <SuitePage {...bindings} page="suite-5" />);
