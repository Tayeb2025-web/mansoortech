import { CinematicHero } from "@/components/cinematic-hero";
import { HomeSections } from "@/components/home-sections";
import { JsonLd } from "@/components/json-ld";
import {
  siteUrl,
  siteName,
  absoluteUrl,
  pageMetadata,
  siteDescription,
} from "@/lib/seo";
export const metadata = pageMetadata(
  "لپ‌تاپ و لوازم جانبی در افغانستان",
  siteDescription,
  "/",
);
export default function Home() {
  return (
    <main id="main-content">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `${siteUrl}/#organization`,
              name: siteName,
              alternateName: "Mansoortech",
              url: siteUrl,
              logo: absoluteUrl("/images/mansoortech-logo.png"),
            },
            {
              "@type": "WebSite",
              "@id": `${siteUrl}/#website`,
              name: siteName,
              alternateName: "Mansoortech",
              url: siteUrl,
              inLanguage: "fa-AF",
              publisher: { "@id": `${siteUrl}/#organization` },
            },
          ],
        }}
      />
      <CinematicHero />
      <HomeSections />
    </main>
  );
}
