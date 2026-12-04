# Replaceable visual slots

All current visuals are AI-generated conceptual samples, not photographs of the listed products. In particular, repeated images across brands and exploded hardware must be replaced by photographs/renders of the actual inventory before commerce goes live.

| File | Usage |
|---|---|
| hero-laptop.webp | Hero poster, Apple sample, creator section |
| hero-exploded-frame.webp | Final hardware frame, conceptual gallery/story |
| hero-laptop-cutout.webp | Previous transparent hero poster, retained for reuse |
| hero-video-poster.webp | Active hero poster extracted from the owner's supplied video; not AI-generated |
| hero-exploded-cutout.webp | Active transparent flagship hardware frame |
| thinkpad-laptop.webp | Lenovo business samples, programming category |
| silver-laptop.webp | HP/Dell samples, daily-use category |
| silver-laptop-transparent.webp | Transparent gallery variant for the existing HP/Dell silver-laptop sample; original image retained |
| thinkpad-laptop-transparent.webp | Transparent gallery image for both existing ThinkPad samples |
| hero-laptop-transparent.webp | Transparent gallery image for the existing MacBook sample |
| gaming-laptop-transparent.webp | Transparent gallery image for the existing Legion sample |
| accessories-transparent.webp | Transparent gallery image for the mouse, cable and hub sample |
| hardware-transparent.webp | Transparent version of the fallback exploded hardware gallery view |
| test-laptop-transparent.webp | Transparent gallery image for the uploaded test product photo |
| gaming-laptop.webp | Gaming sample, collection/promotional banner |
| accessories.webp | Accessory samples, category visual |

Product image sources are mapped in `src/lib/products.ts`. Add actual gallery views when available. Preserve dimensions and use WebP/AVIF where practical.

All current product gallery sources are mapped to transparent variants by exact image source in `src/lib/gallery-media.ts`; future inventory photos are not overridden by brand or product ID. Background extraction used the built-in imagegen tool with real alpha, then WebP encoding preserved the alpha channel. The outer gallery background remains unchanged. Prompts and final asset paths are recorded in `docs/product-gallery-images.md` and `docs/gallery-transparent-assets.md`. `npm run test:gallery` checks every current exported product gallery and thumbnail for transparent assets.

Generated with the built-in imagegen tool. Prompt set: premium studio silver laptop with emerald abstract display on ivory; graphite ThinkPad-style business laptop with jade display; silver business laptop with sage display; cinematic graphite gaming laptop on forest background; mouse/cable/USB-C hub on ivory; conceptual exploded laptop with motherboard, cooling, SSD and battery on ivory. No logos, text or watermarks. Two background-extraction edits preserve the silver laptop and hardware layers as transparent cutouts with subtle shadows. Original full prompts are recorded in this chat's imagegen calls.
