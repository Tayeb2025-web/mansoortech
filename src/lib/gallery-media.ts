// Match the image itself, so a future replacement photo keeps its own content.
// Public source identities are shared across the current demo catalog.
const silverCutout = "/images/silver-laptop-transparent.webp";
const cutouts = new Map([
  ["/images/silver-laptop.webp", silverCutout],
  [
    "https://qpigjfjixaqjuusotabj.supabase.co/storage/v1/object/public/product-media/0197a981-a65c-42ca-a806-6118e91bf107.webp",
    silverCutout,
  ],
  ["/images/thinkpad-laptop.webp", "/images/thinkpad-laptop-transparent.webp"],
  [
    "https://qpigjfjixaqjuusotabj.supabase.co/storage/v1/object/public/product-media/37247524-394f-46c5-b14b-22eea67e2d51.webp",
    "/images/thinkpad-laptop-transparent.webp",
  ],
  ["/images/hero-laptop.webp", "/images/hero-laptop-transparent.webp"],
  [
    "https://qpigjfjixaqjuusotabj.supabase.co/storage/v1/object/public/product-media/c5a0798c-b412-456e-94e0-7c49e7bfbd31.webp",
    "/images/hero-laptop-transparent.webp",
  ],
  ["/images/gaming-laptop.webp", "/images/gaming-laptop-transparent.webp"],
  [
    "https://qpigjfjixaqjuusotabj.supabase.co/storage/v1/object/public/product-media/7cbe4af3-4e26-44b6-88d4-89f33e61a55b.webp",
    "/images/gaming-laptop-transparent.webp",
  ],
  ["/images/accessories.webp", "/images/accessories-transparent.webp"],
  [
    "https://qpigjfjixaqjuusotabj.supabase.co/storage/v1/object/public/product-media/05bfd668-eb40-40a6-b846-a01c27a44109.webp",
    "/images/accessories-transparent.webp",
  ],
  ["/images/hero-exploded-frame.webp", "/images/hardware-transparent.webp"],
  [
    "https://qpigjfjixaqjuusotabj.supabase.co/storage/v1/object/public/product-media/fe25fb3b-c656-4666-8f41-237e3c270920.webp",
    "/images/test-laptop-transparent.webp",
  ],
]);

export function galleryMedia(source: string) {
  const cutout = cutouts.get(source.split(/[?#]/)[0]);
  return { src: cutout || source, transparent: Boolean(cutout) };
}
