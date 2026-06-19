import mongoose from "mongoose";

// Robust enterprise fallback data store seed
const dbSeed = {
  categories: [
    { id: "cat-flagships", name: "Flagships", slug: "flagships", count: 8, icon: "Smartphone", description: "Top-tier smartphones with cutting-edge innovations." },
    { id: "cat-gaming", name: "Gaming Phones", slug: "gaming-phones", count: 4, icon: "Gamepad2", description: "Engineered with vapor cooling and overclocked GPUs." },
    { id: "cat-budget", name: "Budget Killers", slug: "budget-killers", count: 6, icon: "TrendingDown", description: "Uncompromised performance at an accessible rate." },
    { id: "cat-foldables", name: "Foldables", slug: "foldables", count: 3, icon: "Fold", description: "Bendable display technologies reshaping productivity." },
    { id: "cat-acc", name: "Accessories", slug: "accessories", count: 12, icon: "Headphones", description: "Charging hubs, screen glass protectors, and leather cases." }
  ],
  brands: [
    { id: "brand-apple", name: "Apple", slug: "apple", logo: "Apple", count: 24, description: "Innovating with industry-leading silicon and high-precision premium tier software ecosystems." },
    { id: "brand-samsung", name: "Samsung", slug: "samsung", logo: "SmartphoneCharging", count: 18, description: "Pioneering fluid OLED displays and premium hybrid camera systems." },
    { id: "brand-xiaomi", name: "Xiaomi", slug: "xiaomi", logo: "Zap", count: 14, description: "Delivering flagship specifications with excellent cost performance ratios directly to users." },
    { id: "brand-oneplus", name: "OnePlus", slug: "oneplus", logo: "Sparkles", count: 11, description: "Never Settle design ethos prioritising ultra-high refresh rates and supercharging speeds." },
    { id: "brand-google", name: "Google", slug: "google", logo: "Focus", count: 9, description: "Pure Android software with highly advanced AI camera computations and Pixel processing." }
  ],
  users: [
    {
      id: "usr-admin",
      name: "Alex Mercer",
      email: "admin@mobilehub.com",
      passwordHash: "admin123",
      role: "admin",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
      createdAt: "2026-01-10T11:00:00Z",
      addresses: [
        { id: "addr-1", title: "Office Headquarters", phone: "+1 (555) 901-3847", street: "101 Enterprise Parkway, Suite 400", city: "San Jose", state: "CA", zip: "95112", country: "United States" }
      ]
    },
    {
      id: "usr-david",
      name: "David Kross",
      email: "customer@mobilehub.com",
      passwordHash: "user123",
      role: "user",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
      createdAt: "2026-03-15T09:30:00Z",
      addresses: [
        { id: "addr-2", title: "Primary Residence", phone: "+1 (415) 880-1234", street: "740 Oak Ridge Lane", city: "San Francisco", state: "CA", zip: "94103", country: "United States" }
      ]
    }
  ],
  coupons: [
    { id: "coup-hub20", code: "HUB20", discountPercentage: 20, minPurchase: 500, active: true, description: "20% off high-end handsets over $500" },
    { id: "coup-welcome10", code: "WELCOME10", discountPercentage: 10, minPurchase: 200, active: true, description: "10% off for new shoppers" },
    { id: "coup-flagship50", code: "SUPER50", discountPercentage: 15, minPurchase: 1000, active: true, description: "15% off premium foldables and titans" }
  ],
  products: [
    {
      id: "prod-iphone-15-pro",
      name: "iPhone 15 Pro Max Titanium",
      description: "Forged in aerospace-grade titanium, the iPhone 15 Pro Max houses the revolutionary A17 Pro system chip, dynamic customisable Action Button, and the most advanced 5x zoom telephoto camera system ever engineered for mobile phones.",
      brandId: "brand-apple",
      brandName: "Apple",
      categoryId: "cat-flagships",
      categoryName: "Flagships",
      price: 1199,
      discountPrice: 1099,
      images: [
        "https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=600&auto=format&fit=crop"
      ],
      stock: 35,
      rating: 4.9,
      reviewsCount: 142,
      specs: {
        processor: "Apple A17 Pro (3nm)",
        screen: "6.7-inch Super Retina XDR ProMotion OLED (120Hz)",
        battery: "4441 mAh with 25W fast charging",
        camera: "48MP Main + 12MP Telephoto (5x optical) + 12MP Ultra-wide",
        ram: "8GB LPDDR5X",
        storageOptions: ["256GB", "512GB", "1TB"],
        colors: ["Natural Titanium", "Blue Titanium", "White Titanium", "Black Titanium"]
      },
      featured: true,
      topSelling: true,
      newArrival: false,
      createdAt: "2026-01-20T08:00:00Z"
    },
    {
      id: "prod-samsung-s24-ultra",
      name: "Galaxy S24 Ultra AI Titan",
      description: "Empowered by Galaxy AI. Draft emails, translate incoming calls, and Circle to Search instantly. Protected by a reinforced Titanium exterior, containing an embedded Bluetooth super-precise S-Pen styler, and the visual absolute standard 200MP sensor array.",
      brandId: "brand-samsung",
      brandName: "Samsung",
      categoryId: "cat-flagships",
      categoryName: "Flagships",
      price: 1299,
      discountPrice: 1149,
      images: [
        "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600&auto=format&fit=crop"
      ],
      stock: 48,
      rating: 4.8,
      reviewsCount: 98,
      specs: {
        processor: "Snapdragon 8 Gen 3 for Galaxy (4nm)",
        screen: "6.8-inch Dynamic AMOLED 2X, QHD+ (120Hz, Flat)",
        battery: "5000 mAh with 45W super fast charging",
        camera: "200MP Main + 50MP Periscope (5x) + 10MP Telephoto (3x) + 12MP Ultra-wide",
        ram: "12GB LPDDR5X",
        storageOptions: ["256GB", "512GB", "1TB"],
        colors: ["Titanium Gray", "Titanium Yellow", "Titanium Violet", "Titanium Black"]
      },
      featured: true,
      topSelling: true,
      newArrival: true,
      createdAt: "2026-02-14T09:15:00Z"
    },
    {
      id: "prod-xiaomi-14-ultra",
      name: "Xiaomi 14 Ultra Leica Pro",
      description: "Co-engineered with Leica. A massive 1-inch quad camera system with dynamic variable physical apertures, designed for photography purists. Built on luxurious nano-tech vegan leather back and Snapdragon 8 Gen 3 speed profiles.",
      brandId: "brand-xiaomi",
      brandName: "Xiaomi",
      categoryId: "cat-flagships",
      categoryName: "Flagships",
      price: 1099,
      discountPrice: 999,
      images: [
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop"
      ],
      stock: 15,
      rating: 4.7,
      reviewsCount: 36,
      specs: {
        processor: "Qualcomm Snapdragon 8 Gen 3 (4nm)",
        screen: "6.73-inch LTPO AMOLED (3200 x 1440, 120Hz, 3000 nits)",
        battery: "5000 mAh with 90W HyperCharge wired / 80W wireless",
        camera: "50MP Leica Main (1-inch) + 50MP Floating Tele + 50MP Periscope + 50MP Ultra-wide",
        ram: "16GB",
        storageOptions: ["512GB"],
        colors: ["Vegan Black", "Vegan White"]
      },
      featured: true,
      topSelling: false,
      newArrival: true,
      createdAt: "2026-03-01T12:00:00Z"
    },
    {
      id: "prod-oneplus-12",
      name: "OnePlus 12 Flow Silky Smooth",
      description: "Boasting an advanced fourth-generation Hassleblad camera for mobile, supercharged with 100W power bricks, and an ultra-bright 4500 nits screen ensuring legibility in peak summer sunlight. This is premium speed redefined.",
      brandId: "brand-oneplus",
      brandName: "OnePlus",
      categoryId: "cat-flagships",
      categoryName: "Flagships",
      price: 799,
      discountPrice: 749,
      images: [
        "https://images.unsplash.com/photo-1565630916779-e303be97b6f5?q=80&w=600&auto=format&fit=crop"
      ],
      stock: 22,
      rating: 4.6,
      reviewsCount: 54,
      specs: {
        processor: "Snapdragon 8 Gen 3 (4nm)",
        screen: "6.82-inch BOE X1 2K Flexible OLED (120Hz)",
        battery: "5400 mAh with 100W wired charging",
        camera: "50MP Sony LYT-808 + 64MP OmniVision Periscope (3x) + 48MP Ultra-wide",
        ram: "16GB LPDDR5X",
        storageOptions: ["256GB", "512GB"],
        colors: ["Flowy Emerald", "Silky Black"]
      },
      featured: false,
      topSelling: true,
      newArrival: false,
      createdAt: "2026-01-05T10:00:00Z"
    },
    {
      id: "prod-pixel-8-pro",
      name: "Google Pixel 8 Pro Bay Blue",
      description: "Powered by Google Tensor G3, custom-engineered with Google AI to deliver advanced photo and video features, magic audio eraser, and seamless live translation. Features a bright Super Actua display.",
      brandId: "brand-google",
      brandName: "Google",
      categoryId: "cat-flagships",
      categoryName: "Flagships",
      price: 999,
      discountPrice: 849,
      images: [
        "https://images.unsplash.com/photo-1610945415295-d9b236bfb826?q=80&w=600&auto=format&fit=crop"
      ],
      stock: 14,
      rating: 4.7,
      reviewsCount: 63,
      specs: {
        processor: "Google Tensor G3 (4nm)",
        screen: "6.7-inch Super Actua LTPO OLED (120Hz, 2400 nits)",
        battery: "5050 mAh with 30W charging",
        camera: "50MP Main + 48MP Ultra-wide + 48MP Telephoto (5x zoom)",
        ram: "12GB LPDDR5X",
        storageOptions: ["128GB", "256GB", "512GB"],
        colors: ["Bay", "Porcelain", "Obsidian"]
      },
      featured: true,
      topSelling: false,
      newArrival: false,
      createdAt: "2026-01-12T14:20:00Z"
    },
    {
      id: "prod-rog-8-pro",
      name: "ROG Phone 8 Pro Extreme",
      description: "The absolute zenith of gaming hardware. Houses dedicated side-mounted AirTrigger ultrasonic touch sensors, active thermo-electric cooling fan accessories, and customizable Matrix LED rear display panels.",
      brandId: "brand-oneplus",
      brandName: "ROG",
      categoryId: "cat-gaming",
      categoryName: "Gaming Phones",
      price: 1199,
      discountPrice: 1099,
      images: [
        "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?q=80&w=600&auto=format&fit=crop"
      ],
      stock: 8,
      rating: 4.9,
      reviewsCount: 29,
      specs: {
        processor: "Overclocked Snapdragon 8 Gen 3",
        screen: "6.78-inch Samsung Flexible AMOLED (165Hz refresh rate)",
        battery: "5500 mAh split layout with 65W HyperCharge",
        camera: "50MP Main (Sony IMX890 Gimbal) + 32MP Telephoto + 13MP Ultra-wide",
        ram: "24GB LPDDR5X",
        storageOptions: ["1TB (UFS 4.0)"],
        colors: ["Phantom Black"]
      },
      featured: false,
      topSelling: false,
      newArrival: true,
      createdAt: "2026-04-10T15:00:00Z"
    },
    {
      id: "prod-samsung-z-fold5",
      name: "Galaxy Z Fold 5 Cosmic Flex",
      description: "A supercharged productive tablet sized workspace that folds directly into your front pocket. Employs a zero-gap Flex Hinge, cinematic dual screens, and optimized desktop-level multi-window system mechanics.",
      brandId: "brand-samsung",
      brandName: "Samsung",
      categoryId: "cat-foldables",
      categoryName: "Foldables",
      price: 1799,
      discountPrice: 1599,
      images: [
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop"
      ],
      stock: 6,
      rating: 4.5,
      reviewsCount: 41,
      specs: {
        processor: "Snapdragon 8 Gen 2 for Galaxy",
        screen: "7.6-inch Foldable Dynamic AMOLED 2X + 6.2-inch Cover Dynamic AMOLED",
        battery: "4400 mAh dual cellular setup",
        camera: "50MP Main + 10MP Telephoto (3x) + 12MP Ultra-wide + 4MP Under-Display lens",
        ram: "12GB",
        storageOptions: ["512GB", "1TB"],
        colors: ["Icy Blue", "Phantom Black", "Cream"]
      },
      featured: true,
      topSelling: false,
      newArrival: false,
      createdAt: "2025-11-10T10:00:00Z"
    },
    {
      id: "prod-pocof6",
      name: "Poco F6 Edge Speed Edition",
      description: "Disrupting pricing paradigms. Packaged with Qualcomm's high performing Snapdragon 8s Gen 3, a liquid cool vapor chamber, and crisp Dolby Vision OLED panel.",
      brandId: "brand-xiaomi",
      brandName: "Xiaomi",
      categoryId: "cat-budget",
      categoryName: "Budget Killers",
      price: 399,
      discountPrice: 359,
      images: [
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=600&auto=format&fit=crop"
      ],
      stock: 62,
      rating: 4.6,
      reviewsCount: 88,
      specs: {
        processor: "Snapdragon 8s Gen 3 (3.0 GHz)",
        screen: "6.67-inch Flow AMOLED Display (120Hz refresh rate)",
        battery: "5000 mAh with 90W charger inside box",
        camera: "50MP Sony IMX882 (OIS) + 8MP Ultra-wide",
        ram: "12GB",
        storageOptions: ["256GB", "512GB"],
        colors: ["Titanium", "Black", "Green"]
      },
      featured: false,
      topSelling: true,
      newArrival: true,
      createdAt: "2026-05-01T11:30:00Z"
    }
  ],
  reviews: [
    {
      id: "rev-1",
      productId: "prod-iphone-15-pro",
      userName: "David Kross",
      rating: 5,
      comment: "The Titanium chassis feels incredible in hand. The telemetry of 5x zoom captures pin-sharp photographs across distances. Superb battery lifetime so far!",
      createdAt: "2026-03-20T10:00:00Z"
    },
    {
      id: "rev-2",
      productId: "prod-iphone-15-pro",
      userName: "Michael Chen",
      rating: 5,
      comment: "Action button is extremely useful to invoke the torch or record voicenotes instantly. Highly recommend!",
      createdAt: "2026-04-05T14:30:00Z"
    },
    {
      id: "rev-3",
      productId: "prod-samsung-s24-ultra",
      userName: "David Kross",
      rating: 5,
      comment: "Unmatched screen anti-reflectivity. Perfect outdoor brightness and the custom Google Circle-to-Search makes research workflows incredibly easy.",
      createdAt: "2026-03-18T09:15:00Z"
    },
    {
      id: "rev-4",
      productId: "prod-samsung-s24-ultra",
      userName: "Sarah Jenkins",
      rating: 4,
      comment: "Fantastic camera zoom but the frame is slightly wider than S23, takes a bit to get used to details.",
      createdAt: "2026-04-22T11:00:00Z"
    }
  ],
  articles: [
    {
      id: "art-1",
      title: "Mobile Silicon Showdown: Apple A17 Pro vs. Snapdragon 8 Gen 3",
      slug: "silicon-showdown-a17-snapdragon",
      summary: "We push both 3nm and 4nm micro-architectures to their extreme structural limits. Read about frame rendering scores, thermo regulation, and energy draw.",
      content: "Inside the contemporary smartphone space, semiconductor innovation determines everything from daily UI fluidity to premium high-refresh gaming execution and on-device generative AI operations. The Apple A17 Pro competing directly against Qualcomm's powerhouse Snapdragon 8 Gen 3. In our extensive synthetic testing, Apple holds the single-core efficiency crown, while Qualcomm's Adreno 750 leads multi-core GPU benchmarks. Read further to see thermal mapping data during intensive workloads.",
      category: "Mobile Comparisons",
      author: "David Fletcher",
      image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=600&auto=format&fit=crop",
      createdAt: "2026-05-12T09:00:00Z",
      readTime: "6 min read"
    },
    {
      id: "art-2",
      title: "A Comprehensive Deep-Dive Into Leica's Mobile Optics Physics",
      slug: "leica-optics-camera-deepdive",
      summary: "Exploring the variable-aperture 1-inch sensor stack on Xiaomi's latest, examining background bokeh rendering and high-dynamic-range tone reproduction.",
      content: "Smartphones have entirely democratized high-fidelity storytelling, yet fitting physics-defying lensing elements in 8mm phone bodies is one of engineering's finest challenges. Working alongside Leica, Xiaomi has implemented a true mechanical physical iris aperture on their 50-megapixel LYT-900 sensor array.",
      category: "Mobile Reviews",
      author: "Mia Thorne",
      image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop",
      createdAt: "2026-05-28T14:15:00Z",
      readTime: "8 min"
    }
  ],
  orders: [
    {
      id: "ord-1",
      userId: "usr-david",
      items: [
        {
          productId: "prod-iphone-15-pro",
          name: "iPhone 15 Pro Max Titanium",
          image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=200&auto=format&fit=crop",
          price: 1099,
          quantity: 1,
          selectedColor: "Natural Titanium"
        }
      ],
      shippingAddress: { id: "addr-2", title: "Primary Residence", phone: "+1 (415) 880-1234", street: "740 Oak Ridge Lane", city: "San Francisco", state: "CA", zip: "94103", country: "United States" },
      paymentMethod: "Credit Card",
      status: "Delivered",
      total: 1099,
      discount: 0,
      createdAt: "2026-04-12T14:00:00Z"
    }
  ],
  wishlist: [],
  cart: []
};

// Local persistent/volatile database reference
export const localDatabase = { ...dbSeed };

export const isMongooseEnabled = () => !!process.env.MONGODB_URI;

export const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.log("MongoDB credentials absent. Resilient local fallback memory array mode initialized.");
    return;
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Successful secure handshake with Cloud MongoDB instance.");
  } catch (err) {
    console.error("Cloud database handshaking failure. Slipping into resilient local memory array fallback mode.", err);
  }
};

export default connectDB;
