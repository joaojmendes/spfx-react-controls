/* ─── Hero Showcase — Code Samples ─── */

export const heroFullscreenCode = `import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="fullscreen"
  height="560px"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/travel1/1600/900',
      title: 'Discover Hidden Gems',
      description: 'Explore breathtaking destinations off the beaten path.',
      callToActionLabel: 'Plan Your Trip',
      callToActionUrl: '#',
      textPosition: 'center',
      overlayOpacity: 0.55,
    },
  ]}
/>`;

export const heroSplitCode = `import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="split"
  height="420px"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/news1/800/500',
      title: 'Breaking: Summit Agreement Reached',
      description: 'World leaders sign landmark climate accord after marathon talks.',
      callToActionLabel: 'Read Full Story',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/news2/800/500',
      title: 'Tech Giants Report Record Earnings',
      description: 'AI investments drive unprecedented quarterly growth across the sector.',
      callToActionLabel: 'Read More',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
    },
  ]}
/>`;

export const heroFeaturedCode = `import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="featured"
  height="480px"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/product1/1200/700',
      title: 'MacBook Pro 16"',
      description: 'Supercharged by M3 Pro. The ultimate pro laptop redefined.',
      callToActionLabel: 'Shop Now',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.5,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/product2/600/700',
      title: 'iPhone 16 Pro',
      description: 'Titanium. So strong. So light. So Pro.',
      callToActionLabel: 'Learn More',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
    },
  ]}
/>`;

export const heroMosaicCode = `import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="mosaic"
  height="500px"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio1/900/600',
      title: 'Golden Hour',
      description: 'Landscape photography series — Patagonia, 2024.',
      callToActionLabel: 'View Gallery',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.4,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio2/450/300',
      title: 'Urban Geometry',
      description: 'Architectural lines and symmetry from a winter city walk.',
      callToActionLabel: 'View Story',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
    },
    {
      id: '3',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio3/450/300',
      title: 'Ocean Calm',
      description: 'Long-exposure seascapes captured at sunrise.',
      callToActionLabel: 'See Collection',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
    },
    {
      id: '4',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio4/450/300',
      title: 'Forest Mist',
      textPosition: 'bottom-right',
    },
    {
      id: '5',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio5/450/300',
      title: 'Desert Dunes',
      textPosition: 'bottom-right',
    },
    {
      id: '6',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio6/450/300',
      title: 'Neon Alleys',
      description: 'Night street series with cinematic color grading.',
      callToActionLabel: 'Open Project',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
      overlayOpacity: 0.35,
    },
    {
      id: '7',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio7/450/300',
      title: 'Arctic Silence',
      description: 'Minimal compositions from Nordic winter expeditions.',
      callToActionLabel: 'Explore Series',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
      overlayOpacity: 0.4,
    },
    {
      id: '8',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio8/450/300',
      title: 'Monsoon Trails',
      description: 'Documentary frames from the western ghats in monsoon.',
      callToActionLabel: 'Read Journal',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
      overlayOpacity: 0.45,
    },
  ]}
/>`;

export const heroMosaicScrollCode = `import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="mosaic"
  height="500px"
  mosaicOverflowMode="scroll"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio1/900/600',
      title: 'Golden Hour',
      description: 'Landscape photography series — Patagonia, 2024.',
      callToActionLabel: 'View Gallery',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.4,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio2/450/300',
      title: 'Urban Geometry',
      description: 'Architectural lines and symmetry from a winter city walk.',
      callToActionLabel: 'View Story',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
    },
    {
      id: '3',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio3/450/300',
      title: 'Ocean Calm',
      description: 'Long-exposure seascapes captured at sunrise.',
      callToActionLabel: 'See Collection',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
    },
    {
      id: '4',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio4/450/300',
      title: 'Forest Mist',
      textPosition: 'bottom-right',
    },
    {
      id: '5',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio5/450/300',
      title: 'Desert Dunes',
      textPosition: 'bottom-right',
    },
    {
      id: '6',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio6/450/300',
      title: 'Neon Alleys',
      description: 'Night street series with cinematic color grading.',
      callToActionLabel: 'Open Project',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
      overlayOpacity: 0.35,
    },
    {
      id: '7',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio7/450/300',
      title: 'Arctic Silence',
      description: 'Minimal compositions from Nordic winter expeditions.',
      callToActionLabel: 'Explore Series',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
      overlayOpacity: 0.4,
    },
    {
      id: '8',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/portfolio8/450/300',
      title: 'Monsoon Trails',
      description: 'Documentary frames from the western ghats in monsoon.',
      callToActionLabel: 'Read Journal',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
      overlayOpacity: 0.45,
    },
  ]}
/>`;

export const heroMosaicCompactCode = `import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="mosaic"
  height="480px"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/arch1/900/600',
      title: 'Concrete Canvas',
      description: 'Raw brutalist forms captured across Eastern Europe.',
      callToActionLabel: 'View Series',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.45,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/arch2/450/300',
      title: 'Glass & Steel',
      description: 'Modern towers reflecting the skyline at dusk.',
      callToActionLabel: 'Explore',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
    },
    {
      id: '3',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/arch3/450/300',
      title: 'Arched Passages',
      description: 'Centuries-old vaulted corridors from Seville to Istanbul.',
      callToActionLabel: 'Open Gallery',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
      overlayOpacity: 0.5,
    },
    {
      id: '4',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/arch4/450/300',
      title: 'Staircase Studies',
      description: 'Geometric stairwells from above and below.',
      callToActionLabel: 'See Project',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
    },
  ]}
/>`;

export const heroMosaicDuoCode = `import { Hero } from '@spteck/spfx-react-controls';

// 2 items: primary on the left + 1 full-height cell on the right
<Hero
  layout="mosaic"
  height="480px"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/duo1/900/600',
      title: 'Sahara at Twilight',
      description: 'Sand dunes bathed in amber light just before sunset.',
      callToActionLabel: 'View Gallery',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.45,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/duo2/450/600',
      title: 'Frozen Lake',
      description: 'Abstract ice patterns from a Nordic winter.',
      callToActionLabel: 'Explore',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
      overlayOpacity: 0.4,
    },
  ]}
/>`;

export const heroMosaicTrioCode = `import { Hero } from '@spteck/spfx-react-controls';

// 3 items: primary on the left + 2 equal cells stacked on the right
<Hero
  layout="mosaic"
  height="480px"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/trio1/900/600',
      title: 'Volcanic Horizon',
      description: "Dramatic skylines from Iceland's active volcanic region.",
      callToActionLabel: 'View Series',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.5,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/trio2/450/300',
      title: 'Misty Peaks',
      description: 'Mountain ridges disappearing into morning cloud cover.',
      callToActionLabel: 'See More',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
    },
    {
      id: '3',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/trio3/450/300',
      title: 'Salt Flats',
      description: "Bolivia's Salar de Uyuni stretching to the horizon.",
      callToActionLabel: 'Open Gallery',
      callToActionUrl: '#',
      textPosition: 'bottom-right',
      overlayOpacity: 0.4,
    },
  ]}
/>`;

export const heroGridCode = `import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="grid"
  height="260px"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/house1/600/400',
      title: 'Modern Villa — Lisbon',
      description: '4 bed · 3 bath · €1.2M',
      callToActionLabel: 'View Property',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.3,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/house2/600/400',
      title: 'City Loft — Porto',
      description: '2 bed · 1 bath · €380K',
      callToActionLabel: 'Book a Visit',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
    },
    {
      id: '3',
      mediaType: 'video',
      src: 'https://youtu.be/XbPcFgYIbms?si=KxagRbCnWI47iNwl',
      alt: 'Luxury beach house tour',
      title: 'Beach House — Algarve',
      description: '5 bed · 4 bath · €2.1M',
      callToActionLabel: 'Watch Tour',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.4,
    },
    {
      id: '4',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/house4/600/400',
      title: 'Mountain Chalet — Serra',
      description: '3 bed · 2 bath · €560K',
      callToActionLabel: 'View Property',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
    },
    {
      id: '5',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/house5/600/400',
      title: 'Penthouse — Cascais',
      description: '3 bed · 2 bath · €890K',
      callToActionLabel: 'Schedule Visit',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.45,
    },
    {
      id: '6',
      mediaType: 'video',
      src: 'https://youtu.be/hWRmyqrq2MM?si=s3H1XaGLpnrMEpiQ',
      alt: 'Modern apartment video tour',
      title: 'Smart Apartment — Braga',
      description: '2 bed · 2 bath · €295K',
      callToActionLabel: 'Watch Tour',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.35,
    },
    {
      id: '7',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/house7/600/400',
      title: 'Countryside Estate — Alentejo',
      description: '6 bed · 5 bath · €1.8M',
      callToActionLabel: 'View Property',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
    },
    {
      id: '8',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/house8/600/400',
      title: 'Studio Flat — Funchal',
      description: '1 bed · 1 bath · €165K',
      callToActionLabel: 'View Details',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.2,
    },
    {
      id: '9',
      mediaType: 'video',
      src: 'https://youtu.be/kqv7C_qr9Zc?si=jr6zX9zMRdmAIZTO',
      alt: 'Madeira',
      title: 'Madeira - Portugal',
    },
  ]}
/>`;

export const heroFilmstripCode = `import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="filmstrip"
  height="300px"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/event1/700/400',
      title: 'Opening Keynote',
      textPosition: 'bottom-left',
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/event2/700/400',
      title: 'Workshop A',
      textPosition: 'bottom-left',
    },
    {
      id: '3',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/event3/700/400',
      title: 'Panel Discussion',
      textPosition: 'bottom-left',
    },
    {
      id: '4',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/event4/700/400',
      title: 'Award Ceremony',
      textPosition: 'bottom-left',
    },
    {
      id: '5',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/event5/700/400',
      title: 'Networking Dinner',
      textPosition: 'bottom-left',
    },
  ]}
/>`;

export const heroCarouselCode = `import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="carousel"
  height="390px"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/promo1/1200/600',
      title: 'Summer Collection 2025',
      description: 'Fresh styles for the season. Up to 40% off.',
      callToActionLabel: 'Shop the Collection',
      callToActionUrl: '#',
      textPosition: 'center',
      overlayOpacity: 0.5,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/promo2/1200/600',
      title: 'New Arrivals',
      description: 'Be the first to wear it. Limited edition drops every Friday.',
      callToActionLabel: 'Explore New In',
      callToActionUrl: '#',
      textPosition: 'center-right',
    },
    {
      id: '3',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/promo3/1200/600',
      title: 'Free Shipping Worldwide',
      description: 'On all orders over €75. No code needed.',
      callToActionLabel: 'Start Shopping',
      callToActionUrl: '#',
      textPosition: 'center-left',
    },
    {
      id: '4',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/promo4/1200/600',
      title: 'Flash Sale — 24 Hours Only',
      description: 'Up to 60% off selected items. Today only.',
      callToActionLabel: 'Grab the Deal',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.45,
    },
    {
      id: '5',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/promo5/1200/600',
      title: 'Members Get More',
      description: 'Exclusive early access, rewards and perks for members.',
      callToActionLabel: 'Join for Free',
      callToActionUrl: '#',
      textPosition: 'center',
    },
    {
      id: '6',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/promo6/1200/600',
      title: 'Outdoor Essentials',
      description: 'Gear up for adventure. Weather-proof and trail-ready.',
      callToActionLabel: 'Shop Outdoor',
      callToActionUrl: '#',
      textPosition: 'center-right',
      overlayOpacity: 0.4,
    },
    {
      id: '7',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/promo7/1200/600',
      title: 'Back to School',
      description: 'Everything you need for a great semester start.',
      callToActionLabel: 'Shop School',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
    },
    {
      id: '8',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/promo8/1200/600',
      title: 'Tech Accessories',
      description: 'Cables, cases, and more — fast shipping, great prices.',
      callToActionLabel: 'Browse Tech',
      callToActionUrl: '#',
      textPosition: 'center-left',
      overlayOpacity: 0.5,
    },
    {
      id: '9',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/promo9/1200/600',
      title: 'Gift Ideas',
      description: 'Find the perfect gift for every occasion and budget.',
      callToActionLabel: 'Find a Gift',
      callToActionUrl: '#',
      textPosition: 'center',
    },
    {
      id: '10',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/promo10/1200/600',
      title: 'Sustainability First',
      description: 'Eco-friendly packaging. Carbon-neutral shipping by 2026.',
      callToActionLabel: 'Our Commitment',
      callToActionUrl: '#',
      textPosition: 'center-right',
      overlayOpacity: 0.45,
    },
  ]}
/>`;

export const heroFullscreenVideoCode = `import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="fullscreen"
  height="560px"
  items={[
    {
      id: '1',
      mediaType: 'video',
      src: 'https://www.youtube.com/watch?v=Lu4cWjsS_Po',
      alt: 'Aerial cinematic nature landscape',
      title: 'Helsinki, Finland',
      description: 'Experience the serene beauty of Helsinki\'s natural landscapes in this cinematic aerial video.',
      callToActionLabel: 'Explore More',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.4,
      // autoplay + loop without controls — silent background video
      autoPlay: true,
      loop: true,
      videoControls: false,
    },
  ]}
/>`;

export const heroVideoCode = `import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="split"
  height="380px"
  items={[
    {
      id: '1',
      mediaType: 'video',
      src: 'https://www.youtube.com/watch?v=LXb3EKWsInQ',
      title: 'Watch Our Story',
      description: 'See how we craft every product from start to finish.',
      callToActionLabel: 'Learn More',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/brand1/800/500',
      title: 'Crafted With Purpose',
      description: 'Sustainable materials. Responsible sourcing. Real impact.',
      callToActionLabel: 'Our Mission',
      callToActionUrl: '#',
      textPosition: 'center',
    },
  ]}
/>`;

/* ─── Rotation code samples ───────────────────────────────────────────────── */

export const heroFullscreenRotationCode = `import { Hero } from '@spteck/spfx-react-controls';

// Pool of 4 items — fullscreen shows 1 at a time.
// rotation.mode="interval" advances by 1 every 4 s using usePolling.
<Hero
  layout="fullscreen"
  height="560px"
  rotation={{ mode: 'interval', intervalMs: 4000 }}
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/dest1/1600/900',
      title: 'Swiss Alps',
      description: 'Majestic peaks and pristine snow — a winter paradise.',
      callToActionLabel: 'Plan Your Trip',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.5,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/dest2/1600/900',
      title: 'Santorini, Greece',
      description: 'Whitewashed cliffs, cobalt domes and Aegean sunsets.',
      callToActionLabel: 'Explore Greece',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.45,
    },
    {
      id: '3',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/dest3/1600/900',
      title: 'Kyoto, Japan',
      description: 'Ancient temples, bamboo groves and cherry blossom season.',
      callToActionLabel: 'Discover Japan',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.5,
    },
    {
      id: '4',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/dest4/1600/900',
      title: 'Patagonia',
      description: 'Glaciers, fjords and untouched wilderness at the end of the earth.',
      callToActionLabel: 'Book an Expedition',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.55,
    },
  ]}
/>`;

export const heroFullscreenRefreshCode = `import { Hero } from '@spteck/spfx-react-controls';

// rotation.mode="refresh" picks a random item on each page / component mount.
// No polling — the selection never changes until the user reloads.
<Hero
  layout="fullscreen"
  height="560px"
  rotation={{ mode: 'refresh' }}
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/dest1/1600/900',
      title: 'Swiss Alps',
      description: 'Majestic peaks and pristine snow — a winter paradise.',
      callToActionLabel: 'Plan Your Trip',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.5,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/dest2/1600/900',
      title: 'Santorini, Greece',
      description: 'Whitewashed cliffs, cobalt domes and Aegean sunsets.',
      callToActionLabel: 'Explore Greece',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.45,
    },
    {
      id: '3',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/dest3/1600/900',
      title: 'Kyoto, Japan',
      description: 'Ancient temples, bamboo groves and cherry blossom season.',
      callToActionLabel: 'Discover Japan',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.5,
    },
    {
      id: '4',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/dest4/1600/900',
      title: 'Patagonia',
      description: 'Glaciers, fjords and untouched wilderness at the end of the earth.',
      callToActionLabel: 'Book an Expedition',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.55,
    },
  ]}
/>`;

export const heroSplitRotationCode = `import { Hero } from '@spteck/spfx-react-controls';

// Pool of 4 items — split shows 2 at a time.
// Window advances by 1 every 5 s: [0,1] → [1,2] → [2,3] → [3,0] → …
<Hero
  layout="split"
  height="420px"
  rotation={{ mode: 'interval', intervalMs: 5000 }}
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/rnews1/800/500',
      title: 'AI Transforms Healthcare',
      description: 'Machine learning models are now diagnosing rare conditions faster than specialists.',
      callToActionLabel: 'Read Story',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.5,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/rnews2/800/500',
      title: 'Ocean Clean-Up Milestone',
      description: 'The Great Pacific patch reduced by 12% following a coordinated global effort.',
      callToActionLabel: 'Read Story',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.45,
    },
    {
      id: '3',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/rnews3/800/500',
      title: 'Mars Mission Update',
      description: 'Crew Dragon completes orbital insertion — Mars transit begins next month.',
      callToActionLabel: 'Read Story',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.5,
    },
    {
      id: '4',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/rnews4/800/500',
      title: 'Renewable Energy Record',
      description: 'Solar and wind together covered 62% of global electricity demand last quarter.',
      callToActionLabel: 'Read Story',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.45,
    },
  ]}
/>`;

export const heroFeaturedRotationCode = `import { Hero } from '@spteck/spfx-react-controls';

// Pool of 4 items — featured shows 2 at a time (2fr + 1fr).
// Window advances by 1 every 5 s: [0,1] → [1,2] → [2,3] → [3,0] → …
<Hero
  layout="featured"
  height="480px"
  rotation={{ mode: 'interval', intervalMs: 5000 }}
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/rprod1/1200/700',
      title: 'Studio Monitor XR',
      description: 'Reference-grade sound in a compact form factor. Built for creators.',
      callToActionLabel: 'Shop Now',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.5,
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/rprod2/600/700',
      title: 'Mechanical Keyboard Pro',
      description: 'Tactile precision for the discerning developer.',
      callToActionLabel: 'Learn More',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.45,
    },
    {
      id: '3',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/rprod3/1200/700',
      title: '4K Portable Display',
      description: 'Ultra-slim, colour-accurate, USB-C powered — work anywhere.',
      callToActionLabel: 'Shop Now',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.45,
    },
    {
      id: '4',
      mediaType: 'image',
      src: 'https://picsum.photos/seed/rprod4/600/700',
      title: 'Ergonomic Mouse Elite',
      description: 'Sculpted for comfort across marathon sessions.',
      callToActionLabel: 'Learn More',
      callToActionUrl: '#',
      textPosition: 'bottom-left',
      overlayOpacity: 0.5,
    },
  ]}
/>`;
