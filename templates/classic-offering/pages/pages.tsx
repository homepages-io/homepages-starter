import { Availability } from "../sections/availability/section";
import { Back } from "../sections/back/section";
import { Cover } from "../sections/cover/section";
import { Location } from "../sections/location/section";
import { Overview } from "../sections/overview/section";
import { Suite1 } from "../sections/suite-1/section";
import { Suite1Photos } from "../sections/suite-1-photos/section";
import { Suite2 } from "../sections/suite-2/section";
import { Suite2Photos } from "../sections/suite-2-photos/section";
import { Suite3 } from "../sections/suite-3/section";
import { Suite3Photos } from "../sections/suite-3-photos/section";
import { Suite4 } from "../sections/suite-4/section";
import { Suite4Photos } from "../sections/suite-4-photos/section";
import { Suite5 } from "../sections/suite-5/section";
import { Suite5Photos } from "../sections/suite-5-photos/section";
import { Suite6 } from "../sections/suite-6/section";
import { Suite6Photos } from "../sections/suite-6-photos/section";
import { TradeArea } from "../sections/trade-area/section";
import { Workforce } from "../sections/workforce/section";

// One section a page: each template page is one printed page, so a section that hides itself
// takes its page with it (components/DropEmptyPages.island.tsx). lib/page.ts, PLAN, is the
// order.

export const CoverPage = () => <Cover />;
export const OverviewPage = () => <Overview />;
export const AvailabilityPage = () => <Availability />;
export const Suite1Page = () => <Suite1 />;
export const Suite1PhotosPage = () => <Suite1Photos />;
export const Suite2Page = () => <Suite2 />;
export const Suite2PhotosPage = () => <Suite2Photos />;
export const Suite3Page = () => <Suite3 />;
export const Suite3PhotosPage = () => <Suite3Photos />;
export const Suite4Page = () => <Suite4 />;
export const Suite4PhotosPage = () => <Suite4Photos />;
export const Suite5Page = () => <Suite5 />;
export const Suite5PhotosPage = () => <Suite5Photos />;
export const Suite6Page = () => <Suite6 />;
export const Suite6PhotosPage = () => <Suite6Photos />;
export const LocationPage = () => <Location />;
export const TradeAreaPage = () => <TradeArea />;
export const WorkforcePage = () => <Workforce />;
export const BackPage = () => <Back />;
