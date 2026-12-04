export type Product = {
  id: string;
  brand: string;
  name: string;
  category: "laptop" | "accessory";
  use: "everyday" | "developer" | "gaming" | "creator";
  price: number;
  oldPrice?: number;
  cpu: string;
  gpu: string;
  ram: number;
  storage: number;
  screen: number;
  resolution: string;
  condition: string;
  available: boolean;
  image: string;
  badge?: string;
  description: string;
  gallery?: string[];
  modelId?: string;
  warranty?: string;
};
export const products: Product[] = [
  {
    id: "thinkpad-t14",
    brand: "Lenovo",
    name: "ThinkPad T14",
    category: "laptop",
    use: "developer",
    price: 24500,
    oldPrice: 27500,
    cpu: "Intel Core i5 · 10th Gen",
    gpu: "Intel UHD",
    ram: 16,
    storage: 512,
    screen: 14,
    resolution: "Full HD · 60Hz",
    condition: "دست‌دوم · درجه A",
    available: true,
    image: "/images/thinkpad-laptop.webp",
    badge: "انتخاب منصورتک",
    description:
      "همراهی قابل‌اعتماد برای ساعت‌های طولانی کدنویسی؛ با کیبورد راحت، بدنه محکم و توان متعادل.",
  },
  {
    id: "elitebook-840",
    brand: "HP",
    name: "EliteBook 840 G7",
    category: "laptop",
    use: "everyday",
    price: 22000,
    cpu: "Intel Core i5 · 10th Gen",
    gpu: "Intel UHD",
    ram: 8,
    storage: 256,
    screen: 14,
    resolution: "Full HD · 60Hz",
    condition: "دست‌دوم · درجه A",
    available: true,
    image: "/images/silver-laptop.webp",
    description:
      "سبک، خوش‌ساخت و آماده کارهای روزمره. انتخابی اقتصادی برای درس، کار و جلسات.",
  },
  {
    id: "macbook-air-m1",
    brand: "Apple",
    name: "MacBook Air M1",
    category: "laptop",
    use: "creator",
    price: 42000,
    cpu: "Apple M1 · 8-Core",
    gpu: "Apple 7-Core",
    ram: 8,
    storage: 256,
    screen: 13.3,
    resolution: "Retina · 60Hz",
    condition: "دست‌دوم · درجه A",
    available: true,
    image: "/images/hero-laptop.webp",
    badge: "سبک و قدرتمند",
    description:
      "طراحی مینیمال و عملکرد روان برای خلق ایده‌ها. مناسب طراحی، برنامه‌نویسی و کارهای روزانه.",
  },
  {
    id: "latitude-5420",
    brand: "Dell",
    name: "Latitude 5420",
    category: "laptop",
    use: "developer",
    price: 26500,
    cpu: "Intel Core i7 · 11th Gen",
    gpu: "Intel Iris Xe",
    ram: 16,
    storage: 512,
    screen: 14,
    resolution: "Full HD · 60Hz",
    condition: "دست‌دوم · درجه A",
    available: true,
    image: "/images/silver-laptop.webp",
    description:
      "توان بیشتر برای کارهای جدی؛ با حافظه سریع و طراحی حرفه‌ای برای برنامه‌نویسان و کسب‌وکارها.",
  },
  {
    id: "legion-5",
    brand: "Lenovo",
    name: "Legion 5",
    category: "laptop",
    use: "gaming",
    price: 58000,
    oldPrice: 62000,
    cpu: "AMD Ryzen 7 5800H",
    gpu: "NVIDIA RTX 3060",
    ram: 16,
    storage: 512,
    screen: 15.6,
    resolution: "Full HD · 165Hz",
    condition: "دست‌دوم · درجه A",
    available: true,
    image: "/images/gaming-laptop.webp",
    badge: "برای بازی، برای برد",
    description:
      "گرافیک اختصاصی، نمایشگر سریع و خنک‌کاری قدرتمند؛ برای بازی و پروژه‌های گرافیکی.",
  },
  {
    id: "thinkpad-x1",
    brand: "Lenovo",
    name: "ThinkPad X1 Carbon",
    category: "laptop",
    use: "developer",
    price: 35000,
    cpu: "Intel Core i7 · 10th Gen",
    gpu: "Intel UHD",
    ram: 16,
    storage: 512,
    screen: 14,
    resolution: "Full HD · 60Hz",
    condition: "دست‌دوم · درجه A",
    available: false,
    image: "/images/thinkpad-laptop.webp",
    description:
      "قدرت کاری در بدنه‌ای سبک. برای حرفه‌ای‌هایی که همیشه در حرکت هستند.",
  },
  {
    id: "usb-c-hub",
    brand: "Generic",
    name: "USB-C Multiport Hub",
    category: "accessory",
    use: "everyday",
    price: 1800,
    cpu: "USB-C · HDMI · USB 3.0",
    gpu: "—",
    ram: 0,
    storage: 0,
    screen: 0,
    resolution: "HDMI output",
    condition: "نو · نمونه",
    available: true,
    image: "/images/accessories.webp",
    description:
      "اتصال ساده لوازم جانبی، نمایشگر و حافظه به لپ‌تاپ؛ یک میز کار مرتب‌تر، با یک اتصال.",
  },
  {
    id: "wireless-mouse",
    brand: "Generic",
    name: "Wireless Precision Mouse",
    category: "accessory",
    use: "everyday",
    price: 950,
    cpu: "Wireless · USB receiver",
    gpu: "—",
    ram: 0,
    storage: 0,
    screen: 0,
    resolution: "Adjustable DPI",
    condition: "نو · نمونه",
    available: true,
    image: "/images/accessories.webp",
    description:
      "حرکت دقیق و طراحی راحت برای استفاده روزانه؛ مکمل ساده میز کار شما.",
  },
];
export const currency = (value: number) =>
  new Intl.NumberFormat("fa-AF").format(value);
export const useLabels = {
  everyday: "روزمره و دانشجویی",
  developer: "برنامه‌نویسی و کار",
  gaming: "گیمینگ",
  creator: "طراحی و تولید محتوا",
};
