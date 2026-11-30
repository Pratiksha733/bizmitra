export const CATEGORIES = [
  {
    "id": "fashion",
    "name": "Fashion",
    "description": "Apparel, Footwear, Ethnic & Western Wear",
    "icon": "Shirt",
    "itemCount": 4,
    "image": "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&auto=format&fit=crop&q=80",
    "color": "#fce7f3"
  },
  {
    "id": "grocery",
    "name": "Grocery",
    "description": "Organic Staples, Gourmet Snacks & Beverages",
    "icon": "ShoppingBasket",
    "itemCount": 3,
    "image": "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80",
    "color": "#dcfce7"
  },
  {
    "id": "accessories",
    "name": "Accessories",
    "description": "Handmade jewellery, bracelets, earrings, necklaces and decorative accessories",
    "icon": "Gem",
    "itemCount": 7,
    "image": "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&auto=format&fit=crop&q=80",
    "color": "#ffedd5"
  },
  {
    "id": "stationery",
    "name": "Stationery",
    "description": "Premium Journals, Fine Pens & Desk Organizers",
    "icon": "BookOpen",
    "itemCount": 3,
    "image": "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600&auto=format&fit=crop&q=80",
    "color": "#f3e8ff"
  }
];

export const PRODUCTS = [
  {
    "id": 4,
    "name": "Classic Oxford Pure Linen Slim-Fit Casual Shirt",
    "category": "Fashion",
    "price": 1299,
    "originalPrice": 2499,
    "discount": 48,
    "rating": 4.5,
    "reviewsCount": 412,
    "image": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "Crafted from 100% pre-washed French flax linen for supreme breathability. Features a spread collar, curved hem, and tailored cut ideal for work or weekend brunch.",
    "features": [
      "100% Pure Certified European Linen",
      "Pre-shrunk fabric ensures exact fitting wash after wash",
      "Moisture-wicking & thermo-regulating properties",
      "Reinforced mother-of-pearl finish buttons",
      "Single patch chest pocket"
    ],
    "specifications": {
      "Fit": "Tailored Slim Fit",
      "Fabric": "100% Pure Flax Linen",
      "Care": "Gentle Machine Wash in Cold Water",
      "Pattern": "Solid Neutral",
      "Country of Origin": "India"
    },
    "inStock": true,
    "stockCount": 35,
    "isFeatured": true,
    "isBestSeller": true,
    "isRecentlyAdded": false,
    "badge": "Best Seller"
  },
  {
    "id": 5,
    "name": "UrbanEdge Women's Vegan Leather Minimalist Trench Coat",
    "category": "Fashion",
    "price": 2899,
    "originalPrice": 4999,
    "discount": 42,
    "rating": 4.7,
    "reviewsCount": 156,
    "image": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "An elegant timeless layer made with cruelty-free supple vegan leather. Features a detachable tie waist belt, double-breasted button placket, and deep slant pockets.",
    "features": [
      "Supple water-resistant vegan PU leather",
      "Silky satin full interior lining",
      "Includes removable adjustable waist belt",
      "Wind-resistant double breasted closure",
      "Dry clean or wipe clean with damp cloth"
    ],
    "specifications": {
      "Brand": "UrbanEdge",
      "Material": "Eco-friendly Vegan Leather",
      "Closure": "Double Breasted Buttons + Tie Belt",
      "Fit": "Regular Relaxed",
      "Length": "Knee Length"
    },
    "inStock": true,
    "stockCount": 18,
    "isFeatured": false,
    "isBestSeller": false,
    "isRecentlyAdded": true,
    "badge": "Trending"
  },
  {
    "id": 6,
    "name": "CloudStep Breathable Running & Walking Sneakers",
    "category": "Fashion",
    "price": 1899,
    "originalPrice": 3299,
    "discount": 42,
    "rating": 4.6,
    "reviewsCount": 280,
    "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "Engineered knit upper with responsive rebound EVA foam soles. Perfect for all-day commutes, marathon training, gym sessions, and casual styling.",
    "features": [
      "Breathable engineered mesh upper prevents heat build-up",
      "Ultra-lightweight EVA shock-absorption midsole",
      "Anti-skid rubber traction outsole",
      "Padded collar and removable orthotic insole",
      "Reflective accents for low-light night visibility"
    ],
    "specifications": {
      "Brand": "CloudStep",
      "Upper": "Engineered Knit Mesh",
      "Sole": "High-Density EVA + Rubber Grip",
      "Closure": "Lace-Up",
      "Weight": "240g per shoe"
    },
    "inStock": true,
    "stockCount": 40,
    "isFeatured": true,
    "isBestSeller": true,
    "isRecentlyAdded": false,
    "badge": "Popular"
  },
  {
    "id": 13,
    "name": "Himalayan Forest Raw Organic Wildflower Honey",
    "category": "Grocery",
    "price": 499,
    "originalPrice": 799,
    "discount": 38,
    "rating": 4.9,
    "reviewsCount": 380,
    "image": "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1471943311424-646960669fbc?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "100% pure, unfiltered and unpasteurized raw honey ethically gathered from Himalayan wild flora. Naturally loaded with active enzymes, bee pollen, and immunity boosters.",
    "features": [
      "Zero added sugar, zero corn syrup, non-pasteurized",
      "NMR tested for 100% purity & authenticity",
      "Naturally high pollen count and antioxidant profile",
      "Packed in lead-free recyclable glass jar",
      "Sourced from higher altitude ethical beekeepers"
    ],
    "specifications": {
      "Brand": "Nature’s Nectar",
      "Net Weight": "500 grams",
      "Processing": "Raw & Cold-Extracted",
      "Certification": "FSSAI & Organic Certified",
      "Best Before": "24 Months"
    },
    "inStock": true,
    "stockCount": 60,
    "isFeatured": true,
    "isBestSeller": true,
    "isRecentlyAdded": false,
    "badge": "100% Organic"
  },
  {
    "id": 14,
    "name": "Artisan Select Arabica Dark Roast Whole Bean Coffee",
    "category": "Grocery",
    "price": 599,
    "originalPrice": 950,
    "discount": 37,
    "rating": 4.8,
    "reviewsCount": 195,
    "image": "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "Single-origin shade-grown Arabica beans from the misty slopes of Chikmagalur. Micro-batch roasted to unlock deep chocolate, roasted hazelnut, and caramel undertones.",
    "features": [
      "100% Grade-A Single Origin Arabica Beans",
      "Roast Profile: Vienna Dark Roast with low acidity",
      "Tasting notes: Dark Cocoa, Caramel, Toasted Pecan",
      "Nitrogen-flushed valve bag preserves freshly roasted crema",
      "Suitable for French Press, Pour Over, Espresso & Moka Pot"
    ],
    "specifications": {
      "Brand": "Blue Mountain Roasters",
      "Weight": "400 grams",
      "Form": "Whole Beans (Grind fresh)",
      "Elevation": "4,200 ft above sea level",
      "Best Before": "9 Months"
    },
    "inStock": true,
    "stockCount": 32,
    "isFeatured": false,
    "isBestSeller": true,
    "isRecentlyAdded": false,
    "badge": "Fresh Roast"
  },
  {
    "id": 15,
    "name": "Royal California Jumbo Roasted & Salted Almonds",
    "category": "Grocery",
    "price": 449,
    "originalPrice": 699,
    "discount": 36,
    "rating": 4.6,
    "reviewsCount": 310,
    "image": "https://images.unsplash.com/photo-1508061252227-0c3373ab6b5d?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1508061252227-0c3373ab6b5d?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "Crispy, hand-selected California nonpareil jumbo almonds slow-roasted in pink Himalayan salt without any hydrogenated oils or additives. Nutrient-packed healthy snacking.",
    "features": [
      "Rich in dietary fiber, Vitamin E and healthy monounsaturated fats",
      "Slow dry roasted to retain natural crunch and aroma",
      "Seasoned with mineral-dense pink rock salt",
      "Resealable air-tight stand-up pouch",
      "Zero trans fats and zero cholesterol"
    ],
    "specifications": {
      "Brand": "NutriHarbor",
      "Net Weight": "500 grams",
      "Packaging": "Vacuum sealed pouch",
      "Grade": "Jumbo Premium Nonpareil",
      "Shelf Life": "12 Months"
    },
    "inStock": true,
    "stockCount": 45,
    "isFeatured": false,
    "isBestSeller": false,
    "isRecentlyAdded": true,
    "badge": "Healthy Choice"
  },
  {
    "id": 16,
    "name": "Heritage Horology Chronograph Leather Wristwatch",
    "category": "Accessories",
    "price": 3899,
    "originalPrice": 7999,
    "discount": 51,
    "rating": 4.8,
    "reviewsCount": 167,
    "image": "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "An homage to classic aviation timepieces. Houses a Japanese quartz chronograph movement, scratch-resistant sapphire-coated glass, 5ATM water resistance, and genuine Italian leather strap.",
    "features": [
      "Precision Seiko VK63 Meca-Quartz movement",
      "Anti-reflective scratch-resistant sapphire coated crystal",
      "Top-grain vegetable-tanned genuine leather strap",
      "Subdials for 60-second stop, 60-minute counter, and 24-hr time",
      "Water resistant to 50 meters (5 ATM)"
    ],
    "specifications": {
      "Brand": "Heritage Horology",
      "Case Diameter": "41 mm",
      "Case Thickness": "11.5 mm",
      "Strap Material": "Genuine Italian Calf Leather",
      "Warranty": "2 Years International Warranty"
    },
    "inStock": true,
    "stockCount": 15,
    "isFeatured": true,
    "isBestSeller": true,
    "isRecentlyAdded": false,
    "badge": "Best Seller"
  },
  {
    "id": 17,
    "name": "Apex Aviator Polarized Sunglasses with Titanium Frame",
    "category": "Accessories",
    "price": 1499,
    "originalPrice": 2899,
    "discount": 48,
    "rating": 4.6,
    "reviewsCount": 220,
    "image": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1508296695146-257a814070b4?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "Ultra-lightweight aviation frames made from memory titanium alloy with UV400 tri-acetate polarized lenses that eliminate blinding glare and reduce eye fatigue.",
    "features": [
      "100% UV400 Protection against UVA, UVB, and harmful blue light",
      "HD Polarized lenses eliminate water, road, and glass glare",
      "Featherlight aerospace-grade titanium alloy frame",
      "Silicone anti-slip self-adjusting nose pads",
      "Includes hard travel case and microfiber cleaning cloth"
    ],
    "specifications": {
      "Brand": "Apex Eyewear",
      "Lens Material": "TAC Tri-Acetate Polarized",
      "Frame Material": "Titanium Alloy",
      "Gender": "Unisex",
      "Weight": "19 grams"
    },
    "inStock": true,
    "stockCount": 26,
    "isFeatured": false,
    "isBestSeller": false,
    "isRecentlyAdded": true,
    "badge": "Trending"
  },
  {
    "id": 18,
    "name": "Sovereign Full-Grain Leather RFID-Blocking Bifold Wallet",
    "category": "Accessories",
    "price": 899,
    "originalPrice": 1799,
    "discount": 50,
    "rating": 4.7,
    "reviewsCount": 340,
    "image": "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "Handcrafted from buttery vintage pull-up full-grain leather that patinas gorgeously over time. Features RFID-shielding inner lining to protect your cards from digital skimming.",
    "features": [
      "Certified RFID-blocking technology (13.56 MHz frequency)",
      "8 credit card slots, 2 hidden slip pockets & dual cash compartments",
      "Quick-access clear ID window with thumb slide",
      "Reinforced heavy-duty nylon stitching",
      "Gift boxed in premium BizMitra embossed matte gift case"
    ],
    "specifications": {
      "Brand": "Sovereign Goods",
      "Material": "100% Full-Grain Vegetable Tanned Leather",
      "Dimensions": "11 cm x 9 cm x 1.5 cm",
      "Color": "Cognac Vintage Brown",
      "Warranty": "3 Years Durability Warranty"
    },
    "inStock": true,
    "stockCount": 35,
    "isFeatured": false,
    "isBestSeller": true,
    "isRecentlyAdded": false,
    "badge": "Gift Choice"
  },
  {
    "id": 19,
    "name": "Artisan Hardcover Lay-Flat Dotted Bullet Journal (160 GSM)",
    "category": "Stationery",
    "price": 649,
    "originalPrice": 1199,
    "discount": 46,
    "rating": 4.8,
    "reviewsCount": 290,
    "image": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "Designed for artists, planners, and journal lovers. Features ultra-thick 160 GSM bamboo paper that guarantees zero bleeding, ghosting, or feathering with fountain pens.",
    "features": [
      "160 GSM ultra-thick, acid-free ivory pages",
      "180° true lay-flat binding for effortless writing across spreads",
      "5mm subtle dot grid spacing for sketches and bullet notes",
      "Dual ribbon bookmarks, back expandable pocket & elastic band",
      "Waterproof vegan leather tactile hardcover"
    ],
    "specifications": {
      "Brand": "PaperCrafters",
      "Size": "A5 (148 x 210 mm)",
      "Pages": "192 numbered pages",
      "Paper Weight": "160 GSM bleed-proof",
      "Cover": "Matte Vegan Leather"
    },
    "inStock": true,
    "stockCount": 42,
    "isFeatured": true,
    "isBestSeller": true,
    "isRecentlyAdded": false,
    "badge": "Bestseller"
  },
  {
    "id": 20,
    "name": "Executive Brass Fountain Pen with 24K Gold-Plated Nib",
    "category": "Stationery",
    "price": 1199,
    "originalPrice": 2499,
    "discount": 52,
    "rating": 4.7,
    "reviewsCount": 145,
    "image": "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1585336261026-c222ff47e096?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "Balanced solid brass writing instrument with an iridium-tipped medium nib plated in 24-karat gold. Delivers butter-smooth ink flow for signing contracts and daily journaling.",
    "features": [
      "Hand-polished solid brass chassis with balanced center of gravity",
      "24K Gold-plated fine/medium nib with German iridium tip",
      "Screw-action piston ink converter included (supports bottled ink)",
      "Also compatible with standard international ink cartridges",
      "Comes presented in a luxury velvet-lined wooden presentation box"
    ],
    "specifications": {
      "Brand": "Imperial Script",
      "Nib Size": "Medium (0.6mm)",
      "Body Material": "Lacquered Solid Brass",
      "Weight": "38 grams",
      "Includes": "Piston Converter + 2 Blue/Black Cartridges"
    },
    "inStock": true,
    "stockCount": 20,
    "isFeatured": false,
    "isBestSeller": false,
    "isRecentlyAdded": true,
    "badge": "Collector's Pick"
  },
  {
    "id": 21,
    "name": "Nordic Walnut Wood Desk Organizer & Phone Docking Stand",
    "category": "Stationery",
    "price": 999,
    "originalPrice": 1899,
    "discount": 47,
    "rating": 4.6,
    "reviewsCount": 110,
    "image": "https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "Declutter your workspace in style. Carved from sustainably harvested solid walnut wood, with precision grooves for your smartphone, stationery pens, cables, and watch.",
    "features": [
      "100% Solid Natural North American Walnut timber",
      "Dedicated smartphone/tablet viewing dock with cable cutouts",
      "Slots for 4 fountain pens, sticky notes, paperclips & keys",
      "Non-slip cork base pads protect your desk surface",
      "Hand-rubbed organic beeswax natural finish"
    ],
    "specifications": {
      "Brand": "Nordic Desk Co.",
      "Dimensions": "26 cm x 15 cm x 2.2 cm",
      "Material": "Solid Walnut Wood",
      "Weight": "450 grams",
      "Origin": "Handmade in India"
    },
    "inStock": true,
    "stockCount": 17,
    "isFeatured": false,
    "isBestSeller": false,
    "isRecentlyAdded": true,
    "badge": "Eco Friendly"
  },
  {
    "id": 23,
    "name": "CozyKnit Premium Heavyweight Cotton Blend Hoodie",
    "category": "Fashion",
    "price": 1499,
    "originalPrice": 2799,
    "discount": 46,
    "rating": 4.6,
    "reviewsCount": 198,
    "image": "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "380 GSM fleece-lined heavyweight cotton hoodie designed for optimal warmth and structured drape. Double-layered hood, kangaroo pocket, and ribbed trims.",
    "features": [
      "380 GSM super-combed organic cotton fleece",
      "Double-stitched kangaroo front pocket",
      "Structured boxy relaxed streetwear cut",
      "Metal-tipped tonal drawstrings",
      "Pre-shrunk to retain shape and warmth"
    ],
    "specifications": {
      "Brand": "CozyKnit",
      "Material": "80% Cotton, 20% Polyester Fleece",
      "GSM": "380 GSM Heavyweight",
      "Gender": "Unisex",
      "Fit": "Relaxed Drop Shoulder"
    },
    "inStock": true,
    "stockCount": 31,
    "isFeatured": false,
    "isBestSeller": false,
    "isRecentlyAdded": true,
    "badge": "Winter Warm"
  },
  {
    "id": 25,
    "name": "Handmade Kundan Pearl Necklace Set",
    "category": "Accessories",
    "price": 1899,
    "originalPrice": 2499,
    "discount": 24,
    "rating": 4.8,
    "reviewsCount": 34,
    "image": "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "A handmade Kundan and pearl necklace set, carefully assembled by Indian artisans for celebrations and everyday traditional wear.",
    "features": [
      "Hand-set Kundan-style stones and faux pearls",
      "Artisan-finished necklace and matching earrings",
      "Lightweight design with adjustable clasp",
      "Packed in a reusable keepsake box"
    ],
    "specifications": {
      "Material": "Kundan-style stones, faux pearls and alloy",
      "Craft": "Handmade artisan work",
      "Origin": "India"
    },
    "inStock": true,
    "stockCount": 18,
    "isFeatured": true,
    "isBestSeller": false,
    "isRecentlyAdded": true,
    "badge": "Handmade"
  },
  {
    "id": 26,
    "name": "Handwoven Beaded Thread Bracelet",
    "category": "Accessories",
    "price": 499,
    "originalPrice": 699,
    "discount": 29,
    "rating": 4.7,
    "reviewsCount": 21,
    "image": "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "A handmade bracelet with handwoven cotton thread and colorful glass beads, crafted in small batches by local makers.",
    "features": [
      "Handwoven cotton thread and glass beads",
      "Adjustable tie closure fits most wrists",
      "Each piece has artisan-made variations",
      "Gift-ready recycled paper packaging"
    ],
    "specifications": {
      "Material": "Cotton thread and glass beads",
      "Craft": "Handwoven",
      "Origin": "India"
    },
    "inStock": true,
    "stockCount": 24,
    "isFeatured": false,
    "isBestSeller": true,
    "isRecentlyAdded": true,
    "badge": "Handmade"
  },
  {
    "id": 27,
    "name": "Handmade Floral Brass Drop Earrings",
    "category": "Accessories",
    "price": 749,
    "originalPrice": 999,
    "discount": 25,
    "rating": 4.8,
    "reviewsCount": 28,
    "image": "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "Handmade floral drop earrings shaped and finished by artisans, with a lightweight brass base and hand-painted details.",
    "features": [
      "Hand-shaped floral brass design",
      "Hand-painted artisan detailing",
      "Lightweight hooks for comfortable wear",
      "Finished and inspected by hand"
    ],
    "specifications": {
      "Material": "Brass",
      "Craft": "Handmade and hand-painted",
      "Origin": "India"
    },
    "inStock": true,
    "stockCount": 16,
    "isFeatured": false,
    "isBestSeller": false,
    "isRecentlyAdded": true,
    "badge": "Handmade"
  },
  {
    "id": 28,
    "name": "Handmade Embroidered Fabric Brooch",
    "category": "Accessories",
    "price": 399,
    "originalPrice": 599,
    "discount": 33,
    "rating": 4.6,
    "reviewsCount": 13,
    "image": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80",
    "images": [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80"
    ],
    "description": "A decorative handmade brooch with embroidered fabric and a secure pin backing, adding a bright artisan detail to bags, scarves and jackets.",
    "features": [
      "Hand-embroidered fabric motif",
      "Secure pin fastening",
      "Each piece is individually finished",
      "Suitable for bags, scarves and jackets"
    ],
    "specifications": {
      "Material": "Embroidered fabric and metal pin",
      "Craft": "Handmade decorative accessory",
      "Origin": "India"
    },
    "inStock": true,
    "stockCount": 20,
    "isFeatured": false,
    "isBestSeller": false,
    "isRecentlyAdded": true,
    "badge": "Handmade"
  }
];

export const PROMOTIONAL_BANNERS = [
  {
    id: "mega-sale",
    title: "Mega Season Carnival",
    subtitle: "Up to 60% OFF on Artisan Collections & Everyday Essentials",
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
    comment: "BizMitra has completely transformed my shopping experience. My handmade necklace arrived in 48 hours in immaculate packaging. Top notch quality!"
  },
  {
    id: 2,
    name: "Rohit Verma",
    role: "Verified Buyer, Bengaluru",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
    rating: 5,
    comment: "The handmade accessories are beautiful and thoughtfully finished. Clean website, super responsive UI, and lightning-fast checkout. Will definitely buy again."
  },
  {
    id: 3,
    name: "Ananya Iyer",
    role: "Verified Buyer, Delhi",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
    rating: 5,
    comment: "From artisan accessories to bullet journals, BizMitra truly delivers on its tagline 'Everything You Need, All in One Place'. Quality products and responsive customer support!"
  }
];
