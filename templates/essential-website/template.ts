// The template's identity and its site map: the building page and the privacy policy
// its footer links to.
import { defineTemplate, website, facts } from "@homepages/concrete";

import "./globals.css";
import icon from "./icon.svg";
import { Home } from "./pages/home";
import { PrivacyPolicy } from "./pages/privacy-policy";

export default defineTemplate({
  key: "essential-website",
  name: "Essential Website",
  format: website,
  icon,
  access: "global",
  facts,
  pages: {
    home: { label: "Home", path: "/", page: Home },
    "privacy-policy": { label: "Privacy Policy", path: "/privacy-policy", page: PrivacyPolicy },
  },
  fixtures: "./fixtures/index.json",
});
