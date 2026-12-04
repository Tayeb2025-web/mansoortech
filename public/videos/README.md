# Hero video

The supplied `IMG_2521.MP4` is installed. `hero-product.mp4` preserves the original HEVC/AAC file (1280×720, 30 fps, about 2.86 seconds). The source outside this project remains unchanged.

The active `hero-product-scroll.mp4` is H.264/yuv420p with every frame independently decodable, no audio and faststart enabled. This makes repeated scroll seeks more responsive. The hero fills the viewport. Desktop and landscape screens use a cover frame; phones and portrait tablets up to 1024px show the complete landscape video and poster with contain, using the existing studio-grey background above and below. The video loads at the start, remains paused and advances only with scrolling. Reverse scroll rewinds; stopping holds the frame; the last frame does not loop. Reduced-motion mode shows the matching poster without loading the video. `hero-product-web.mp4` is an earlier, unused compatibility encode.

The poster `public/images/hero-video-poster.webp` is the actual first frame. The separate conceptual hardware render remains in the flagship section.
