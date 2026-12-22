import poster from '@/assets/popup/topper-poster.jpg';
import { site } from '@/data/site';

/**
 * Homepage topper pop-up. It opens on every load or reload of the homepage.
 * To feature a new topper: replace src/assets/popup/topper-poster.jpg (square works best)
 * and update `alt` below. Set `enabled: false` to switch the pop-up off.
 */
export const popup = {
  enabled: true,
  image: poster,
  alt: 'Sukanya A. of Geology Concepts: AIR 2 in UPSC CGSE 2024 as Geologist and AIR 2 again as Hydrogeologist. Join the free 5-day live demo class.',
  // Where a click on the poster goes. Set to '' to make the poster not clickable.
  href: site.whatsappDemo,
  delayMs: 700,
};
