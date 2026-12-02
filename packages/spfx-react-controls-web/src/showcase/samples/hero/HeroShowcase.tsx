import React from "react";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import { Hero, Stack } from "@spteck/spfx-react-controls";
import { heroProps, heroItemProps } from "../../data/componentProps";
import {
  heroFullscreenCode,
  heroFullscreenVideoCode,
  heroSplitCode,
  heroFeaturedCode,
  heroMosaicCode,
  heroMosaicScrollCode,
  heroMosaicCompactCode,
  heroMosaicDuoCode,
  heroMosaicTrioCode,
  heroGridCode,
  heroFilmstripCode,
  heroCarouselCode,
  heroVideoCode,
  heroFullscreenRotationCode,
  heroFullscreenRefreshCode,
  heroSplitRotationCode,
  heroFeaturedRotationCode,
} from "../../data/heroShowcaseCodeSamples";
import {
  travelItems,
  newsItems,
  productItems,
  portfolioItems,
  portfolioCompactItems,
  portfolioDuoItems,
  portfolioTrioItems,
  realEstateItems,
  eventItems,
  promoItems,
  videoMixItems,
  videoFullscreenItem,
  rotatingDestinationItems,
  rotatingSplitItems,
  rotatingFeaturedItems,
} from "../../data/heroShowcaseData";

/* ─── Page Component ─── */

export const HeroShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Hero"
        description="A versatile media hero control supporting 7 layouts: fullscreen, split, featured, mosaic, grid, filmstrip, and carousel. Each item can display an image or video with an optional overlay containing title, description, and a call-to-action button."
      />

      {/* ─── Fullscreen ─── */}
      <ShowcaseSection
        title="Fullscreen — Travel Landing Page"
        description="Single full-width image fills the container. Best for impactful landing page headers."
        properties={heroProps}
        code={heroFullscreenCode}
      >
        <Hero layout="fullscreen" height="560px" items={travelItems} />
      </ShowcaseSection>

      {/* ─── Fullscreen Video ─── */}
      <ShowcaseSection
        title="Fullscreen — Cinematic Background Video"
        description="A full-width video playing silently in a loop — no controls. Overlay with title, description, and call-to-action anchored to the top-left. Requires autoPlay + loop + videoControls=false on the item."
        properties={heroItemProps}
        code={heroFullscreenVideoCode}
      >
        <Hero layout="fullscreen" height="560px" items={videoFullscreenItem} />
      </ShowcaseSection>

      {/* ─── Fullscreen Rotation — interval ─── */}
      <ShowcaseSection
        title="Fullscreen — Auto-Rotating Items (interval)"
        description="Pass a pool of 4 items and set rotation.mode='interval'. The component cycles through them one-by-one every 4 s using the usePolling hook. A subtle fade + scale animation plays on each transition."
        properties={heroProps}
        code={heroFullscreenRotationCode}
      >
        <Hero
          layout="fullscreen"
          height="560px"
          rotation={{ mode: 'interval', intervalMs: 4000 }}
          items={rotatingDestinationItems}
        />
      </ShowcaseSection>

      {/* ─── Fullscreen Rotation — refresh ─── */}
      <ShowcaseSection
        title="Fullscreen — Random Item on Refresh"
        description="Set rotation.mode='refresh' to pick a random item from the pool on each page / component mount. No polling is involved — the selection stays fixed until the user reloads."
        properties={heroProps}
        code={heroFullscreenRefreshCode}
      >
        <Hero
          layout="fullscreen"
          height="560px"
          rotation={{ mode: 'refresh' }}
          items={rotatingDestinationItems}
        />
      </ShowcaseSection>

      {/* ─── Split ─── */}
      <ShowcaseSection
        title="Split — News Front Page"
        description="Two equal columns side by side. Stacks vertically on narrow containers. Great for featured stories."
        properties={heroProps}
        code={heroSplitCode}
      >
        <Hero layout="split" height="420px" items={newsItems} />
      </ShowcaseSection>

      {/* ─── Split Rotation ─── */}
      <ShowcaseSection
        title="Split — Auto-Rotating Items (interval)"
        description="Pass a pool of 4 items — split shows 2 at a time. The visible window advances by 1 every 5 s: [0,1] → [1,2] → [2,3] → [3,0] → … Each new item fades in from a subtle scale."
        properties={heroProps}
        code={heroSplitRotationCode}
      >
        <Hero
          layout="split"
          height="420px"
          rotation={{ mode: 'interval', intervalMs: 5000 }}
          items={rotatingSplitItems}
        />
      </ShowcaseSection>

      {/* ─── Featured ─── */}
      <ShowcaseSection
        title="Featured — Product Landing Page"
        description="First item spans 2/3 of the width; second item 1/3. Ideal for highlighting a primary product alongside a secondary one."
        properties={heroProps}
        code={heroFeaturedCode}
      >
        <Hero layout="featured" height="480px" items={productItems} />
      </ShowcaseSection>

      {/* ─── Featured Rotation ─── */}
      <ShowcaseSection
        title="Featured — Auto-Rotating Items (interval)"
        description="Pass a pool of 4 products — featured shows 2 at a time (2fr + 1fr). The window advances by 1 every 5 s so every product gets equal time in both the large and small slots."
        properties={heroProps}
        code={heroFeaturedRotationCode}
      >
        <Hero
          layout="featured"
          height="480px"
          rotation={{ mode: 'interval', intervalMs: 5000 }}
          items={rotatingFeaturedItems}
        />
      </ShowcaseSection>

      {/* ─── Mosaic ─── */}
      <ShowcaseSection
        title="Mosaic — Photography Portfolio"
        description="Primary item spans both rows on the left; two smaller items stack on the right. Perfect for editorial or portfolio layouts."
        properties={heroProps}
        code={heroMosaicCode}
      >
        <Hero layout="mosaic" height="500px" items={portfolioItems} />
      </ShowcaseSection>

      {/* ─── Mosaic Scroll ─── */}
      <ShowcaseSection
        title="Mosaic — Overflow Scroll"
        description={'When items exceed 5, set mosaicOverflowMode="scroll" to let users browse the right-side overflow list manually instead of an auto-scrolling marquee.'}
        properties={heroProps}
        code={heroMosaicScrollCode}
      >
        <Hero layout="mosaic" height="500px" mosaicOverflowMode="scroll" items={portfolioItems} />
      </ShowcaseSection>

      {/* ─── Mosaic Compact (4 items) ─── */}
      <ShowcaseSection
        title="Mosaic — Architecture Portfolio (4 items)"
        description="With 4 items or fewer the right side uses a static grid — no marquee or scroll. Items are distributed evenly without empty cells."
        properties={heroProps}
        code={heroMosaicCompactCode}
      >
        <Hero layout="mosaic" height="480px" items={portfolioCompactItems} />
      </ShowcaseSection>

      {/* ─── Mosaic 3 items ─── */}
      <ShowcaseSection
        title="Mosaic — 3 items (primary + 2 stacked)"
        description="3 items: the primary fills the left, the two remaining stack vertically in a single right column with equal heights."
        properties={heroProps}
        code={heroMosaicTrioCode}
      >
        <Hero layout="mosaic" height="480px" items={portfolioTrioItems} />
      </ShowcaseSection>

      {/* ─── Mosaic 2 items ─── */}
      <ShowcaseSection
        title="Mosaic — 2 items (primary + 1 full-height)"
        description="2 items: the primary fills the left, the single remaining item fills the entire right side at full height."
        properties={heroProps}
        code={heroMosaicDuoCode}
      >
        <Hero layout="mosaic" height="480px" items={portfolioDuoItems} />
      </ShowcaseSection>

      {/* ─── Grid ─── */}
      <ShowcaseSection
        title="Grid — Real Estate Listings"
        description="All items in a responsive CSS grid (4 → 3 → 2 → 1 columns by container width). Ideal for property listings, product catalogues, or image galleries."
        properties={heroProps}
        code={heroGridCode}
      >
        <Hero layout="grid" height="260px" items={realEstateItems} />
      </ShowcaseSection>

      {/* ─── Filmstrip ─── */}
      <ShowcaseSection
        title="Filmstrip — Event Photo Gallery"
        description="All items in a horizontal scrollable strip with scroll-snap. Perfect for event galleries, team photo rows, or chronological timelines."
        properties={heroProps}
        code={heroFilmstripCode}
      >
        <Hero layout="filmstrip" height="300px" items={eventItems} />
      </ShowcaseSection>

      {/* ─── Carousel ─── */}
      <ShowcaseSection
        title="Carousel — Promotional Banners"
        description="Uses the library's Carousel control. Each item becomes a slide with navigation arrows. Ideal for rotating promotions, announcements, or featured content."
        properties={heroProps}
        code={heroCarouselCode}
      >
        <Hero layout="carousel" height="390px" items={promoItems} />
      </ShowcaseSection>

      {/* ─── Video Mix ─── */}
      <ShowcaseSection
        title="Mixed Media — Video + Image (Split)"
        description="Hero items can be video or image. Videos use VideoPlayer under the hood and support any direct URL, YouTube, or Vimeo link."
        properties={heroItemProps}
        code={heroVideoCode}
      >
        <Hero layout="split" height="380px" items={videoMixItems} />
      </ShowcaseSection>
    </Stack>
  );
};
