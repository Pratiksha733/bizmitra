// src/data/products.js

export const CATEGORIES = [
  {
    id: "electronics",
    name: "Electronics",
    description: "Laptops, Audio, Smart Devices & Tech Gadgets",
    icon: "Laptop",
    itemCount: 48,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
    color: "#e0f2fe"
  },
  {
    id: "fashion",
    name: "Fashion",
    description: "Apparel, Footwear, Ethnic & Western Wear",
    icon: "Shirt",
    itemCount: 95,
    image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&auto=format&fit=crop&q=80",
    color: "#fce7f3"
  },
  {
    id: "home-kitchen",
    name: "Home & Kitchen",
    description: "Cookware, Smart Appliances & Home Decor",
    icon: "Utensils",
    itemCount: 62,
    image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&auto=format&fit=crop&q=80",
    color: "#fef3c7"
  },
  {
    id: "beauty-personal-care",
    name: "Beauty & Personal Care",
    description: "Skincare, Grooming, Fragrances & Wellness",
    icon: "Sparkles",
    itemCount: 54,
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&auto=format&fit=crop&q=80",
    color: "#fae8ff"
  },
  {
    id: "grocery",
    name: "Grocery",
    description: "Organic Staples, Gourmet Snacks & Beverages",
    icon: "ShoppingBasket",
    itemCount: 110,
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80",
    color: "#dcfce7"
  },
  {
    id: "accessories",
    name: "Accessories",
    description: "Watches, Eyewear, Leather Bags & Wallets",
    icon: "Watch",
    itemCount: 78,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
    color: "#ffedd5"
  },
  {
    id: "stationery",
    name: "Stationery",
    description: "Premium Journals, Fine Pens & Desk Organizers",
    icon: "BookOpen",
    itemCount: 42,
    image: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600&auto=format&fit=crop&q=80",
    color: "#f3e8ff"
  }
];

export const PRODUCTS = [
  // 1. Electronics
  {
    id: 1,
    name: "AuraPro ANC Wireless Over-Ear Headphones",
    category: "Electronics",
    price: 3499,
    originalPrice: 5999,
    discount: 42,
    rating: 4.8,
    reviewsCount: 328,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Experience studio-grade acoustic performance with active noise cancellation up to 40dB. Designed with memory foam ear cushions, 50-hour battery life, and crystal-clear dual beamforming microphones.",
    features: [
      "Hybrid Active Noise Cancellation (40dB)",
      "50 Hours total playback time with fast charging",
      "Bluetooth 5.3 with ultra-low latency gaming mode",
      "Multipoint connection: Seamlessly switch between two devices",
      "Comfort plush memory-foam ear cushions"
    ],
    specifications: {
      "Brand": "AuraSound",
      "Model": "Pro-ANC-X",
      "Connectivity": "Bluetooth 5.3 / 3.5mm AUX",
      "Battery Life": "50 Hours (ANC Off), 38 Hours (ANC On)",
      "Warranty": "1 Year Manufacturer Warranty"
    },
    inStock: true,
    stockCount: 14,
    isFeatured: true,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "Best Seller"
  },
  {
    id: 2,
    name: "UltraSync 1.43\" AMOLED Smartwatch with Bluetooth Calling",
    category: "Electronics",
    price: 2199,
    originalPrice: 4999,
    discount: 56,
    rating: 4.6,
    reviewsCount: 210,
    image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Stay ahead with a vibrant 1.43-inch Always-On AMOLED screen, precision heart rate and SpO2 sensors, IP68 water resistance, and crisp Bluetooth hands-free phone calls.",
    features: [
      "1.43-inch AMOLED Display with 1000 nits peak brightness",
      "Instant Bluetooth calling with built-in mic & speaker",
      "110+ sports modes with real-time biometric metrics",
      "Comprehensive health tracking (Sleep, SpO2, Heart Rate, Stress)",
      "IP68 dust, sweat and splash resistant"
    ],
    specifications: {
      "Brand": "UltraSync",
      "Display": "1.43\" AMOLED 466x466",
      "Water Resistance": "IP68 Rating",
      "Battery": "Up to 8 days typical use",
      "Compatibility": "iOS & Android"
    },
    inStock: true,
    stockCount: 22,
    isFeatured: true,
    isBestSeller: false,
    isRecentlyAdded: true,
    badge: "Trending"
  },
  {
    id: 3,
    name: "NovaBeam 4K Ultra-Portable Mini Home Projector",
    category: "Electronics",
    price: 8499,
    originalPrice: 13999,
    discount: 39,
    rating: 4.7,
    reviewsCount: 94,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Turn your living room or backyard into a cinema. Features auto-keystone correction, 5G Wi-Fi streaming, built-in dual stereo speakers, and up to 200-inch projection support.",
    features: [
      "Native 1080P with 4K decoding support",
      "Auto keystone correction and electronic focus",
      "Dual-band 2.4G/5G Wi-Fi & Bluetooth 5.0",
      "Up to 200-inch cinematic display size",
      "Quiet cooling fans with under 28dB noise"
    ],
    specifications: {
      "Brand": "NovaBeam",
      "Brightness": "900 ANSI Lumens",
      "Lamp Life": "50,000 Hours",
      "Ports": "HDMI, USB, AUX, Type-C",
      "Warranty": "2 Years Extended Warranty"
    },
    inStock: true,
    stockCount: 8,
    isFeatured: false,
    isBestSeller: false,
    isRecentlyAdded: true,
    badge: "New"
  },

  // 2. Fashion
  {
    id: 4,
    name: "Classic Oxford Pure Linen Slim-Fit Casual Shirt",
    category: "Fashion",
    price: 1299,
    originalPrice: 2499,
    discount: 48,
    rating: 4.5,
    reviewsCount: 412,
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Crafted from 100% pre-washed French flax linen for supreme breathability. Features a spread collar, curved hem, and tailored cut ideal for work or weekend brunch.",
    features: [
      "100% Pure Certified European Linen",
      "Pre-shrunk fabric ensures exact fitting wash after wash",
      "Moisture-wicking & thermo-regulating properties",
      "Reinforced mother-of-pearl finish buttons",
      "Single patch chest pocket"
    ],
    specifications: {
      "Fit": "Tailored Slim Fit",
      "Fabric": "100% Pure Flax Linen",
      "Care": "Gentle Machine Wash in Cold Water",
      "Pattern": "Solid Neutral",
      "Country of Origin": "India"
    },
    inStock: true,
    stockCount: 35,
    isFeatured: true,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "Best Seller"
  },
  {
    id: 5,
    name: "UrbanEdge Women's Vegan Leather Minimalist Trench Coat",
    category: "Fashion",
    price: 2899,
    originalPrice: 4999,
    discount: 42,
    rating: 4.7,
    reviewsCount: 156,
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop&q=80"
    ],
    description: "An elegant timeless layer made with cruelty-free supple vegan leather. Features a detachable tie waist belt, double-breasted button placket, and deep slant pockets.",
    features: [
      "Supple water-resistant vegan PU leather",
      "Silky satin full interior lining",
      "Includes removable adjustable waist belt",
      "Wind-resistant double breasted closure",
      "Dry clean or wipe clean with damp cloth"
    ],
    specifications: {
      "Brand": "UrbanEdge",
      "Material": "Eco-friendly Vegan Leather",
      "Closure": "Double Breasted Buttons + Tie Belt",
      "Fit": "Regular Relaxed",
      "Length": "Knee Length"
    },
    inStock: true,
    stockCount: 18,
    isFeatured: false,
    isBestSeller: false,
    isRecentlyAdded: true,
    badge: "Trending"
  },
  {
    id: 6,
    name: "CloudStep Breathable Running & Walking Sneakers",
    category: "Fashion",
    price: 1899,
    originalPrice: 3299,
    discount: 42,
    rating: 4.6,
    reviewsCount: 280,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Engineered knit upper with responsive rebound EVA foam soles. Perfect for all-day commutes, marathon training, gym sessions, and casual styling.",
    features: [
      "Breathable engineered mesh upper prevents heat build-up",
      "Ultra-lightweight EVA shock-absorption midsole",
      "Anti-skid rubber traction outsole",
      "Padded collar and removable orthotic insole",
      "Reflective accents for low-light night visibility"
    ],
    specifications: {
      "Brand": "CloudStep",
      "Upper": "Engineered Knit Mesh",
      "Sole": "High-Density EVA + Rubber Grip",
      "Closure": "Lace-Up",
      "Weight": "240g per shoe"
    },
    inStock: true,
    stockCount: 40,
    isFeatured: true,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "Popular"
  },

  // 3. Home & Kitchen
  {
    id: 7,
    name: "BaristaMaster 15-Bar Espresso & Cappuccino Maker",
    category: "Home & Kitchen",
    price: 6499,
    originalPrice: 10999,
    discount: 41,
    rating: 4.9,
    reviewsCount: 189,
    image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Brew authentic Italian-style espresso, rich lattes, and velvety micro-foam cappuccinos. Features a commercial 15-bar Italian pump, high-pressure steam wand, and cup warmer plate.",
    features: [
      "15-Bar Italian high pressure extraction system",
      "Adjustable stainless steel steam wand for silky foam",
      "Dual temperature thermostats for water and steam",
      "Removable 1.5L transparent water tank",
      "Includes single and double shot stainless steel portafilter"
    ],
    specifications: {
      "Brand": "BaristaMaster",
      "Power": "1050 Watts",
      "Tank Capacity": "1.5 Liters",
      "Material": "Brushed Stainless Steel",
      "Warranty": "2 Years Hassle-Free Warranty"
    },
    inStock: true,
    stockCount: 11,
    isFeatured: true,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "Editor's Choice"
  },
  {
    id: 8,
    name: "ChefPro 3-Piece Tri-Ply Stainless Steel Cookware Set",
    category: "Home & Kitchen",
    price: 3299,
    originalPrice: 5499,
    discount: 40,
    rating: 4.7,
    reviewsCount: 245,
    image: "https://images.unsplash.com/photo-1584990347449-3990470cf599?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1584990347449-3990470cf599?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Professional multi-clad 3-ply cookware featuring an aluminum core sandwiched between 18/10 food-grade stainless steel for uniform, zero-hotspot heat distribution.",
    features: [
      "Tri-ply construction: 18/10 steel + Aluminum core + Magnetic base",
      "Induction, gas, electric, and oven safe up to 260°C",
      "Stay-cool ergonomic riveted handles",
      "Includes 24cm Fry Pan, 2.5L Saucepan, and 5L Kadai with glass lids",
      "100% toxin-free, nickel-safe, and dishwasher friendly"
    ],
    specifications: {
      "Brand": "ChefPro",
      "Material": "Tri-Ply Surgical Grade Stainless Steel",
      "Induction Base": "Yes (360° compatibility)",
      "Set Includes": "3 Pans + 2 Tempered Glass Lids",
      "Warranty": "5 Years Limited Guarantee"
    },
    inStock: true,
    stockCount: 19,
    isFeatured: false,
    isBestSeller: false,
    isRecentlyAdded: true,
    badge: "Trending"
  },
  {
    id: 9,
    name: "LumiAura Smart Ultrasonic Aroma Diffuser & Humidifier",
    category: "Home & Kitchen",
    price: 1199,
    originalPrice: 2199,
    discount: 45,
    rating: 4.6,
    reviewsCount: 138,
    image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1602928321679-560bb453f190?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Purify and scent your indoor space with 500ml ultrasonic mist technology. Includes 7 mood ambient LED lighting modes, timer settings, and automatic waterless shut-off.",
    features: [
      "500ml large capacity for up to 14 hours continuous mist",
      "Ultra-quiet operation (<21dB) for peaceful sleep",
      "7 soothing LED ambient colors with brightness toggle",
      "BPA-free medical-grade safe plastic body",
      "Auto shut-off when water level is depleted"
    ],
    specifications: {
      "Brand": "LumiAura",
      "Tank Volume": "500 ml",
      "Coverage Area": "Up to 350 sq. ft.",
      "Timer Modes": "1H / 3H / 6H / Continuous",
      "Power": "12W DC Adapter"
    },
    inStock: true,
    stockCount: 27,
    isFeatured: false,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "Top Rated"
  },

  // 4. Beauty & Personal Care
  {
    id: 10,
    name: "GlowRadiance 20% Vitamin C + Ferulic Acid Face Serum",
    category: "Beauty & Personal Care",
    price: 699,
    originalPrice: 1299,
    discount: 46,
    rating: 4.8,
    reviewsCount: 512,
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1608248597359-2e11893112be?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800&auto=format&fit=crop&q=80"
    ],
    description: "A clinical-strength brightening treatment with 20% stabilized Ethyl Ascorbic Acid, Hyaluronic Acid, and Ferulic Acid. Targets sun spots, dullness, hyperpigmentation, and fine lines.",
    features: [
      "Stabilized 20% Vitamin C formula stays clear & active",
      "Fades dark spots, sun blemishes and acne marks in 3 weeks",
      "Boosts collagen synthesis for plumper, radiant skin",
      "Dermatologically tested, fragrance-free & non-comedogenic",
      "Cruelty-free, vegan & paraben-free certification"
    ],
    specifications: {
      "Brand": "GlowRadiance",
      "Quantity": "30 ml",
      "Skin Type": "All Skin Types including sensitive",
      "Active Ingredients": "20% Vitamin C, 1% Ferulic, 0.5% Hyaluronic Acid",
      "Shelf Life": "24 Months"
    },
    inStock: true,
    stockCount: 50,
    isFeatured: true,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "Viral Hit"
  },
  {
    id: 11,
    name: "VelvetWood Eau De Parfum Luxury Unisex Fragrance",
    category: "Beauty & Personal Care",
    price: 1899,
    originalPrice: 3499,
    discount: 46,
    rating: 4.7,
    reviewsCount: 174,
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800&auto=format&fit=crop&q=80"
    ],
    description: "An artisanal Eau De Parfum blending smoky agarwood, warm amber, Calabrian bergamot, and rich Madagascar vanilla for a hypnotic 12-hour sillage.",
    features: [
      "Extrait concentration with 22% pure perfume oils",
      "Top notes: Bergamot & Pink Pepper",
      "Heart notes: Damask Rose, Cedarwood, Cardamom",
      "Base notes: Oud, Smoked Amber, Vanilla Bean",
      "Handcrafted heavy crystal glass flacon with magnetic cap"
    ],
    specifications: {
      "Brand": "Maison Noire",
      "Volume": "100 ml",
      "Concentration": "Eau De Parfum",
      "Longevity": "10-14 Hours",
      "Gender": "Unisex"
    },
    inStock: true,
    stockCount: 16,
    isFeatured: false,
    isBestSeller: false,
    isRecentlyAdded: true,
    badge: "Luxury"
  },
  {
    id: 12,
    name: "PureBotanics Restorative Moroccan Argan Hair Mask",
    category: "Beauty & Personal Care",
    price: 549,
    originalPrice: 999,
    discount: 45,
    rating: 4.5,
    reviewsCount: 230,
    image: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Deep conditioning weekly therapy infused with cold-pressed organic Moroccan argan oil, keratin protein, and shea butter to tame frizz, mend split ends, and restore mirror shine.",
    features: [
      "Intense moisture infusion for damaged, heat-treated hair",
      "Rich in Omega-6 fatty acids and Vitamin E",
      "Free of sulfates, parabens, silicones & phthalates",
      "Safe for color-treated and chemically straightened hair",
      "Salon-like silky texture in just 5 minutes"
    ],
    specifications: {
      "Brand": "PureBotanics",
      "Net Weight": "200 grams",
      "Hair Type": "Dry, Frizzy & Damaged Hair",
      "Key Ingredients": "Organic Argan Oil, Hydrolyzed Keratin, Shea Butter",
      "Country": "India"
    },
    inStock: true,
    stockCount: 38,
    isFeatured: false,
    isBestSeller: false,
    isRecentlyAdded: false,
    badge: "Sale"
  },

  // 5. Grocery
  {
    id: 13,
    name: "Himalayan Forest Raw Organic Wildflower Honey",
    category: "Grocery",
    price: 499,
    originalPrice: 799,
    discount: 38,
    rating: 4.9,
    reviewsCount: 380,
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1471943311424-646960669fbc?w=800&auto=format&fit=crop&q=80"
    ],
    description: "100% pure, unfiltered and unpasteurized raw honey ethically gathered from Himalayan wild flora. Naturally loaded with active enzymes, bee pollen, and immunity boosters.",
    features: [
      "Zero added sugar, zero corn syrup, non-pasteurized",
      "NMR tested for 100% purity & authenticity",
      "Naturally high pollen count and antioxidant profile",
      "Packed in lead-free recyclable glass jar",
      "Sourced from higher altitude ethical beekeepers"
    ],
    specifications: {
      "Brand": "Nature’s Nectar",
      "Net Weight": "500 grams",
      "Processing": "Raw & Cold-Extracted",
      "Certification": "FSSAI & Organic Certified",
      "Best Before": "24 Months"
    },
    inStock: true,
    stockCount: 60,
    isFeatured: true,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "100% Organic"
  },
  {
    id: 14,
    name: "Artisan Select Arabica Dark Roast Whole Bean Coffee",
    category: "Grocery",
    price: 599,
    originalPrice: 950,
    discount: 37,
    rating: 4.8,
    reviewsCount: 195,
    image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Single-origin shade-grown Arabica beans from the misty slopes of Chikmagalur. Micro-batch roasted to unlock deep chocolate, roasted hazelnut, and caramel undertones.",
    features: [
      "100% Grade-A Single Origin Arabica Beans",
      "Roast Profile: Vienna Dark Roast with low acidity",
      "Tasting notes: Dark Cocoa, Caramel, Toasted Pecan",
      "Nitrogen-flushed valve bag preserves freshly roasted crema",
      "Suitable for French Press, Pour Over, Espresso & Moka Pot"
    ],
    specifications: {
      "Brand": "Blue Mountain Roasters",
      "Weight": "400 grams",
      "Form": "Whole Beans (Grind fresh)",
      "Elevation": "4,200 ft above sea level",
      "Best Before": "9 Months"
    },
    inStock: true,
    stockCount: 32,
    isFeatured: false,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "Fresh Roast"
  },
  {
    id: 15,
    name: "Royal California Jumbo Roasted & Salted Almonds",
    category: "Grocery",
    price: 449,
    originalPrice: 699,
    discount: 36,
    rating: 4.6,
    reviewsCount: 310,
    image: "https://images.unsplash.com/photo-1508061252227-0c3373ab6b5d?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1508061252227-0c3373ab6b5d?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Crispy, hand-selected California nonpareil jumbo almonds slow-roasted in pink Himalayan salt without any hydrogenated oils or additives. Nutrient-packed healthy snacking.",
    features: [
      "Rich in dietary fiber, Vitamin E and healthy monounsaturated fats",
      "Slow dry roasted to retain natural crunch and aroma",
      "Seasoned with mineral-dense pink rock salt",
      "Resealable air-tight stand-up pouch",
      "Zero trans fats and zero cholesterol"
    ],
    specifications: {
      "Brand": "NutriHarbor",
      "Net Weight": "500 grams",
      "Packaging": "Vacuum sealed pouch",
      "Grade": "Jumbo Premium Nonpareil",
      "Shelf Life": "12 Months"
    },
    inStock: true,
    stockCount: 45,
    isFeatured: false,
    isBestSeller: false,
    isRecentlyAdded: true,
    badge: "Healthy Choice"
  },

  // 6. Accessories
  {
    id: 16,
    name: "Heritage Horology Chronograph Leather Wristwatch",
    category: "Accessories",
    price: 3899,
    originalPrice: 7999,
    discount: 51,
    rating: 4.8,
    reviewsCount: 167,
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80"
    ],
    description: "An homage to classic aviation timepieces. Houses a Japanese quartz chronograph movement, scratch-resistant sapphire-coated glass, 5ATM water resistance, and genuine Italian leather strap.",
    features: [
      "Precision Seiko VK63 Meca-Quartz movement",
      "Anti-reflective scratch-resistant sapphire coated crystal",
      "Top-grain vegetable-tanned genuine leather strap",
      "Subdials for 60-second stop, 60-minute counter, and 24-hr time",
      "Water resistant to 50 meters (5 ATM)"
    ],
    specifications: {
      "Brand": "Heritage Horology",
      "Case Diameter": "41 mm",
      "Case Thickness": "11.5 mm",
      "Strap Material": "Genuine Italian Calf Leather",
      "Warranty": "2 Years International Warranty"
    },
    inStock: true,
    stockCount: 15,
    isFeatured: true,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "Best Seller"
  },
  {
    id: 17,
    name: "Apex Aviator Polarized Sunglasses with Titanium Frame",
    category: "Accessories",
    price: 1499,
    originalPrice: 2899,
    discount: 48,
    rating: 4.6,
    reviewsCount: 220,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1508296695146-257a814070b4?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Ultra-lightweight aviation frames made from memory titanium alloy with UV400 tri-acetate polarized lenses that eliminate blinding glare and reduce eye fatigue.",
    features: [
      "100% UV400 Protection against UVA, UVB, and harmful blue light",
      "HD Polarized lenses eliminate water, road, and glass glare",
      "Featherlight aerospace-grade titanium alloy frame",
      "Silicone anti-slip self-adjusting nose pads",
      "Includes hard travel case and microfiber cleaning cloth"
    ],
    specifications: {
      "Brand": "Apex Eyewear",
      "Lens Material": "TAC Tri-Acetate Polarized",
      "Frame Material": "Titanium Alloy",
      "Gender": "Unisex",
      "Weight": "19 grams"
    },
    inStock: true,
    stockCount: 26,
    isFeatured: false,
    isBestSeller: false,
    isRecentlyAdded: true,
    badge: "Trending"
  },
  {
    id: 18,
    name: "Sovereign Full-Grain Leather RFID-Blocking Bifold Wallet",
    category: "Accessories",
    price: 899,
    originalPrice: 1799,
    discount: 50,
    rating: 4.7,
    reviewsCount: 340,
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Handcrafted from buttery vintage pull-up full-grain leather that patinas gorgeously over time. Features RFID-shielding inner lining to protect your cards from digital skimming.",
    features: [
      "Certified RFID-blocking technology (13.56 MHz frequency)",
      "8 credit card slots, 2 hidden slip pockets & dual cash compartments",
      "Quick-access clear ID window with thumb slide",
      "Reinforced heavy-duty nylon stitching",
      "Gift boxed in premium BizMitra embossed matte gift case"
    ],
    specifications: {
      "Brand": "Sovereign Goods",
      "Material": "100% Full-Grain Vegetable Tanned Leather",
      "Dimensions": "11 cm x 9 cm x 1.5 cm",
      "Color": "Cognac Vintage Brown",
      "Warranty": "3 Years Durability Warranty"
    },
    inStock: true,
    stockCount: 35,
    isFeatured: false,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "Gift Choice"
  },

  // 7. Stationery
  {
    id: 19,
    name: "Artisan Hardcover Lay-Flat Dotted Bullet Journal (160 GSM)",
    category: "Stationery",
    price: 649,
    originalPrice: 1199,
    discount: 46,
    rating: 4.8,
    reviewsCount: 290,
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Designed for artists, planners, and journal lovers. Features ultra-thick 160 GSM bamboo paper that guarantees zero bleeding, ghosting, or feathering with fountain pens.",
    features: [
      "160 GSM ultra-thick, acid-free ivory pages",
      "180° true lay-flat binding for effortless writing across spreads",
      "5mm subtle dot grid spacing for sketches and bullet notes",
      "Dual ribbon bookmarks, back expandable pocket & elastic band",
      "Waterproof vegan leather tactile hardcover"
    ],
    specifications: {
      "Brand": "PaperCrafters",
      "Size": "A5 (148 x 210 mm)",
      "Pages": "192 numbered pages",
      "Paper Weight": "160 GSM bleed-proof",
      "Cover": "Matte Vegan Leather"
    },
    inStock: true,
    stockCount: 42,
    isFeatured: true,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "Bestseller"
  },
  {
    id: 20,
    name: "Executive Brass Fountain Pen with 24K Gold-Plated Nib",
    category: "Stationery",
    price: 1199,
    originalPrice: 2499,
    discount: 52,
    rating: 4.7,
    reviewsCount: 145,
    image: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1585336261026-c222ff47e096?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Balanced solid brass writing instrument with an iridium-tipped medium nib plated in 24-karat gold. Delivers butter-smooth ink flow for signing contracts and daily journaling.",
    features: [
      "Hand-polished solid brass chassis with balanced center of gravity",
      "24K Gold-plated fine/medium nib with German iridium tip",
      "Screw-action piston ink converter included (supports bottled ink)",
      "Also compatible with standard international ink cartridges",
      "Comes presented in a luxury velvet-lined wooden presentation box"
    ],
    specifications: {
      "Brand": "Imperial Script",
      "Nib Size": "Medium (0.6mm)",
      "Body Material": "Lacquered Solid Brass",
      "Weight": "38 grams",
      "Includes": "Piston Converter + 2 Blue/Black Cartridges"
    },
    inStock: true,
    stockCount: 20,
    isFeatured: false,
    isBestSeller: false,
    isRecentlyAdded: true,
    badge: "Collector's Pick"
  },
  {
    id: 21,
    name: "Nordic Walnut Wood Desk Organizer & Phone Docking Stand",
    category: "Stationery",
    price: 999,
    originalPrice: 1899,
    discount: 47,
    rating: 4.6,
    reviewsCount: 110,
    image: "https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Declutter your workspace in style. Carved from sustainably harvested solid walnut wood, with precision grooves for your smartphone, stationery pens, cables, and watch.",
    features: [
      "100% Solid Natural North American Walnut timber",
      "Dedicated smartphone/tablet viewing dock with cable cutouts",
      "Slots for 4 fountain pens, sticky notes, paperclips & keys",
      "Non-slip cork base pads protect your desk surface",
      "Hand-rubbed organic beeswax natural finish"
    ],
    specifications: {
      "Brand": "Nordic Desk Co.",
      "Dimensions": "26 cm x 15 cm x 2.2 cm",
      "Material": "Solid Walnut Wood",
      "Weight": "450 grams",
      "Origin": "Handmade in India"
    },
    inStock: true,
    stockCount: 17,
    isFeatured: false,
    isBestSeller: false,
    isRecentlyAdded: true,
    badge: "Eco Friendly"
  },

  // Additional products across categories to provide deep browsing & filtering
  {
    id: 22,
    name: "SoundPulse Waterproof Rugged Bluetooth Outdoor Speaker",
    category: "Electronics",
    price: 1799,
    originalPrice: 3499,
    discount: 49,
    rating: 4.7,
    reviewsCount: 275,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Compact 20W punchy bass speaker with IPX7 submersible waterproof rating, 24-hour battery endurance, and built-in hands-free speakerphone.",
    features: [
      "20W dual neodymium drivers with passive bass radiator",
      "IPX7 100% waterproof — survives pool drops and rainstorms",
      "24 hours continuous playback on a single charge",
      "TWS wireless pairing: sync two speakers for stereo sound",
      "Integrated carabiner clip for backpacks and cycling"
    ],
    specifications: {
      "Brand": "SoundPulse",
      "Output": "20W RMS",
      "Waterproof": "IPX7",
      "Battery": "4000mAh",
      "Bluetooth": "5.3"
    },
    inStock: true,
    stockCount: 29,
    isFeatured: false,
    isBestSeller: true,
    isRecentlyAdded: false,
    badge: "Popular"
  },
  {
    id: 23,
    name: "CozyKnit Premium Heavyweight Cotton Blend Hoodie",
    category: "Fashion",
    price: 1499,
    originalPrice: 2799,
    discount: 46,
    rating: 4.6,
    reviewsCount: 198,
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=800&auto=format&fit=crop&q=80"
    ],
    description: "380 GSM fleece-lined heavyweight cotton hoodie designed for optimal warmth and structured drape. Double-layered hood, kangaroo pocket, and ribbed trims.",
    features: [
      "380 GSM super-combed organic cotton fleece",
      "Double-stitched kangaroo front pocket",
      "Structured boxy relaxed streetwear cut",
      "Metal-tipped tonal drawstrings",
      "Pre-shrunk to retain shape and warmth"
    ],
    specifications: {
      "Brand": "CozyKnit",
      "Material": "80% Cotton, 20% Polyester Fleece",
      "GSM": "380 GSM Heavyweight",
      "Gender": "Unisex",
      "Fit": "Relaxed Drop Shoulder"
    },
    inStock: true,
    stockCount: 31,
    isFeatured: false,
    isBestSeller: false,
    isRecentlyAdded: true,
    badge: "Winter Warm"
  },
  {
    id: 24,
    name: "CeramicMaster Non-Stick Air Fryer with 8 One-Touch Presets (5.5L)",
    category: "Home & Kitchen",
    price: 4999,
    originalPrice: 8999,
    discount: 44,
    rating: 4.8,
    reviewsCount: 360,
    image: "https://images.unsplash.com/photo-1585695163989-139366e66164?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1585695163989-139366e66164?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Enjoy your favorite crispy samosas, french fries, and roasted chicken with up to 90% less oil. Ceramic non-toxic non-stick basket and digital touch LED controls.",
    features: [
      "5.5L generous capacity feeds a family of 4 to 6",
      "360° rapid hot air convection circulation",
      "8 smart pre-programmed one-touch cooking presets",
      "Teflon-free ceramic non-stick dishwasher-safe basket",
      "Temperature range: 80°C to 200°C with 60-min auto timer"
    ],
    specifications: {
      "Brand": "CeramicMaster",
      "Power": "1500 Watts",
      "Capacity": "5.5 Liters",
      "Coating": "Toxin-Free Ceramic Non-Stick",
      "Warranty": "2 Years On-Site Warranty"
    },
    inStock: true,
    stockCount: 12,
    isFeatured: true,
    isBestSeller: false,
    isRecentlyAdded: true,
    badge: "Deal of Day"
  }
];

export const PROMOTIONAL_BANNERS = [
  {
    id: "mega-sale",
    title: "Mega Season Carnival",
    subtitle: "Up to 60% OFF on Top Tech & Lifestyle Brands",
    code: "BIZMITRA20",
    discountText: "Flat 20% Extra OFF on orders over ₹1,999",
    expiryDate: "Limited Time Flash Deals",
    buttonText: "Shop Deals Now",
    bgGradient: "linear-gradient(135deg, #173B68 0%, #1e4d8a 50%, #FF9F43 100%)",
    image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&auto=format&fit=crop&q=80"
  }
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: "Priya Sharma",
    role: "Verified Buyer, Mumbai",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80",
    rating: 5,
    comment: "BizMitra has completely transformed my shopping experience. Ordered the BaristaMaster espresso machine and it arrived in 48 hours in immaculate packaging. Top notch quality!"
  },
  {
    id: 2,
    name: "Rohit Verma",
    role: "Tech Enthusiast, Bengaluru",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
    rating: 5,
    comment: "The AuraPro ANC headphones are phenomenal, unbeatable at this price point. Clean website, super responsive UI, and lightning-fast checkout. Will definitely buy again."
  },
  {
    id: 3,
    name: "Ananya Iyer",
    role: "Interior Designer, Delhi",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
    rating: 5,
    comment: "From kitchenware to bullet journals, BizMitra truly delivers on its tagline 'Everything You Need, All in One Place'. Genuine brands and responsive customer support!"
  }
];
