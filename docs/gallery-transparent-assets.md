# تصاویر شفاف باقی‌ماندهٔ گالری

ابزار: built-in imagegen، ویرایش background-extraction با transparent_background=true. فایل‌های اصلی حفظ شده‌اند. خروجی‌های PNG تولیدشده با حفظ alpha به WebP تبدیل و در public/images ذخیره شدند. تصویر بزرگ و بندانگشتی‌ها از همین نسخه‌ها استفاده می‌کنند؛ قاب بزرگ گالری و تصاویر بخش‌های دیگر عوض نشده‌اند.

نتیجهٔ بررسی خروجی: `npm run test:gallery` برای هر ۹ صفحهٔ محصول و تمام ۱۱ تصویر اصلی/بندانگشتی موفق بود. تمام فایل‌های استفاده‌شده alpha واقعی و گوشه‌های شفاف دارند. تصویر سخت‌افزار جایگزین نیز جداگانه از نظر alpha بررسی شد. ساخت cPanel و آزمون‌های سئوی خروجی موفق بودند.

## thinkpad-laptop-transparent

- ورودی: `public/images/thinkpad-laptop.webp`
- فایل نهایی: [thinkpad-laptop-transparent.webp](../public/images/thinkpad-laptop-transparent.webp)
- پرامپت:

> Use case: background-extraction. The referenced image is the EDIT TARGET, not a style reference. Remove only the background, studio floor, backdrop gradients and environmental props. Output one genuine transparent RGBA product cutout, keeping the original canvas aspect ratio, subject placement, perspective, scale, colors, materials and fine details. Transparent must mean actual alpha, not a checkerboard or a black/white solid backdrop. All empty space, including holes and gaps between separate objects, must have zero alpha. Preserve antialiased product edges; retain at most a tight subtle semi-transparent contact shadow under the object. No broad matte, background halo, framing rectangle, new objects, logos or extra text. Preserve exactly the black business laptop, red pointing stick and accents, keyboard, ports and emerald flowing-wave screen. Do not redraw or change the laptop.

## hero-laptop-transparent

- ورودی: `public/images/hero-laptop.webp`
- فایل نهایی: [hero-laptop-transparent.webp](../public/images/hero-laptop-transparent.webp)
- پرامپت:

> Use case: background-extraction. The referenced image is the EDIT TARGET, not a style reference. Remove only the background, studio floor, backdrop gradients and environmental props. Output one genuine transparent RGBA product cutout, keeping the original canvas aspect ratio, subject placement, perspective, scale, colors, materials and fine details. Transparent must mean actual alpha, not a checkerboard or a black/white solid backdrop. All empty space, including holes and gaps between separate objects, must have zero alpha. Preserve antialiased product edges; retain at most a tight subtle semi-transparent contact shadow under the object. No broad matte, background halo, framing rectangle, new objects, logos or extra text. Preserve exactly the silver floating ultrabook, screen bezel, keyboard, chassis, ports and emerald flowing-wave screen. Keep the whole laptop and original floating pose.

## gaming-laptop-transparent

- ورودی: `public/images/gaming-laptop.webp`
- فایل نهایی: [gaming-laptop-transparent.webp](../public/images/gaming-laptop-transparent.webp)
- پرامپت:

> Use case: background-extraction. The referenced image is the EDIT TARGET, not a style reference. Remove only the background, studio floor, backdrop gradients and environmental props. Output one genuine transparent RGBA product cutout, keeping the original canvas aspect ratio, subject placement, perspective, scale, colors, materials and fine details. Transparent must mean actual alpha, not a checkerboard or a black/white solid backdrop. All empty space, including holes and gaps between separate objects, must have zero alpha. Preserve antialiased product edges; retain at most a tight subtle semi-transparent contact shadow under the object. No broad matte, background halo, framing rectangle, new objects, logos or extra text. Preserve exactly the charcoal gaming laptop, green-lit keyboard, ports, vents and green geometric wallpaper. Keep illumination on the device, but remove all green environmental glow, reflective floor and dark surrounding backdrop.

## accessories-transparent

- ورودی: `public/images/accessories.webp`
- فایل نهایی: [accessories-transparent.webp](../public/images/accessories-transparent.webp)
- پرامپت:

> Use case: background-extraction. The referenced image is the EDIT TARGET, not a style reference. Remove only the background, studio floor, backdrop gradients and environmental props. Output one genuine transparent RGBA product cutout, keeping the original canvas aspect ratio, subject placement, perspective, scale, colors, materials and fine details. Transparent must mean actual alpha, not a checkerboard or a black/white solid backdrop. All empty space, including holes and gaps between separate objects, must have zero alpha. Preserve antialiased product edges; retain at most a tight subtle semi-transparent contact shadow under the object. No broad matte, background halo, framing rectangle, new objects, logos or extra text. Preserve exactly all THREE product objects in their original arrangement: dark wireless mouse, braided USB-C cable with both plugs, and silver USB-C multiport hub with its short lead. Remove all ivory background and decorative glass ribbons. Keep gaps inside the cable loop transparent. Do not remove product cables or ports.

## hardware-transparent

- ورودی: `public/images/hero-exploded-frame.webp`
- فایل نهایی: [hardware-transparent.webp](../public/images/hardware-transparent.webp)
- پرامپت:

> Use case: background-extraction. The referenced image is the EDIT TARGET, not a style reference. Remove only the background, studio floor, backdrop gradients and environmental props. Output one genuine transparent RGBA product cutout, keeping the original canvas aspect ratio, subject placement, perspective, scale, colors, materials and fine details. Transparent must mean actual alpha, not a checkerboard or a black/white solid backdrop. All empty space, including holes and gaps between separate objects, must have zero alpha. Preserve antialiased product edges; retain at most a tight subtle semi-transparent contact shadow under the object. No broad matte, background halo, framing rectangle, new objects, logos or extra text. Preserve every separated layer and all visible components of the exploded laptop: screen and keyboard assembly, cooling fan, copper heat pipes, motherboard, SSD, battery and bottom shell. Remove only the pale backdrop and studio floor, including empty gaps between layers. Keep every small component.

## test-laptop-transparent

- ورودی: `test-results/gallery-test-source.webp`
- فایل نهایی: [test-laptop-transparent.webp](../public/images/test-laptop-transparent.webp)
- پرامپت:

> Use case: background-extraction. The referenced image is the EDIT TARGET, not a style reference. Remove only the background, studio floor, backdrop gradients and environmental props. Output one genuine transparent RGBA product cutout, keeping the original canvas aspect ratio, subject placement, perspective, scale, colors, materials and fine details. Transparent must mean actual alpha, not a checkerboard or a black/white solid backdrop. All empty space, including holes and gaps between separate objects, must have zero alpha. Preserve antialiased product edges; retain at most a tight subtle semi-transparent contact shadow under the object. No broad matte, background halo, framing rectangle, new objects, logos or extra text. This is a photograph: preserve the exact black laptop and its original colorful Windows screen, desktop icons, bezel, ports, keyboard, angle, perspective and proportions. Remove only the gray wall and tabletop outside the laptop. Do not reinterpret or replace this real photo.

با تغییر URL عکس در پنل، نگاشت تصاویر قبلی به عکس تازه تحمیل نمی‌شود. عکس‌های جدید نیز باید با زمینهٔ شفاف بارگذاری شوند تا همین نتیجه را داشته باشند. آزمون `npm run test:gallery` همهٔ عکس‌های اصلی و بندانگشتی‌های خروجی فعلی را از نظر نگاشت کامل و alpha واقعی بررسی می‌کند.

