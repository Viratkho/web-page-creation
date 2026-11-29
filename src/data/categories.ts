import {
  BusinessCategoryId,
  CustomBlock,
  CustomBlockType,
  DesignPresetId,
  HeroVariant,
  NavVariant,
  PageType,
  ProductCatalogueVariant,
  ProductItem,
  SectionType,
  StartingDesignVariant,
  WebsitePage,
  WebsiteProject,
  WebsiteSection,
} from '../types/project';
import { createId, slugify } from '../utils/id';
import { getPresetById } from './themes';
import { generateProductArtwork, generateStarterArtwork } from './starterMedia';

export interface CategoryTemplateDefinition {
  id: BusinessCategoryId;
  name: string;
  tagline: string;
  defaultPreset: DesignPresetId;
  heroVariant: HeroVariant;
  navVariant: NavVariant;
  catalogueVariant: ProductCatalogueVariant;
  hasProducts: boolean;
  heroTitle: string;
  heroSubtitle: string;
  primaryCta: string;
  secondaryCta: string;
  aboutHeading: string;
  aboutBody: string;
  itemsSectionType: 'features' | 'services';
  itemsHeading: string;
  items: { title: string; description: string; meta?: string }[];
  stats: { value: string; label: string }[];
  faqs: { question: string; answer: string }[];
  products: { name: string; price: number; category: string; description: string; labels: string[]; specs?: string }[];
  contactAddress: string;
  contactHours: string;
}

export const BUSINESS_CATEGORIES: CategoryTemplateDefinition[] = [
  {
    id: 'fashion',
    name: 'Fashion and Clothing',
    tagline: 'Lookbooks, seasonal collections, sizing guides, and apparel catalogue.',
    defaultPreset: 'editorial',
    heroVariant: 'split',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Tailored silhouettes for everyday movement.',
    heroSubtitle: 'Natural fabrics, small-batch tailoring, and timeless seasonal wardrobe essentials.',
    primaryCta: 'Explore Collection',
    secondaryCta: 'Size & Fit Guide',
    aboutHeading: 'Crafted from breathable organic textiles',
    aboutBody: 'Every garment is cut in small studio runs using sustainably milled cotton, linen, and wool blends engineered for lasting structure.',
    itemsSectionType: 'features',
    itemsHeading: 'Collection Highlights',
    items: [
      { title: 'Seasonal Capsule', description: 'Modular layers designed to pair across work and weekend wear.', meta: 'XS – XXL' },
      { title: 'Natural Mill Fabrics', description: 'Long-staple cotton and Belgian flax woven for breathability.', meta: '100% Traceable' },
      { title: 'Precision Fit Standards', description: 'Consistent garment measurements published on every piece.', meta: 'Detailed Sizing' },
    ],
    stats: [
      { value: '14', label: 'Signature Silhouettes' },
      { value: '100%', label: 'Natural Fiber Blends' },
      { value: 'XS–XXL', label: 'Inclusive Size Range' },
    ],
    faqs: [
      { question: 'How do I choose the right garment size?', answer: 'Each catalogue listing includes chest, shoulder, and length measurements in centimeters and inches.' },
      { question: 'How should linen and organic cotton pieces be cared for?', answer: 'Machine wash cold on a gentle cycle and line dry in shade to preserve fiber integrity.' },
    ],
    products: [
      { name: 'Structured Linen Overshirt', price: 118, category: 'Outerwear', description: 'Relaxed mid-weight flax overshirt with horn buttons.', labels: ['New Arrival'], specs: 'Sizes XS–XL · Slate Olive' },
      { name: 'Pleated Wide-Leg Trouser', price: 135, category: 'Bottoms', description: 'High-waisted tailored drape in breathable wool-cotton twill.', labels: ['Bestseller'], specs: 'Sizes 26–36 · Charcoal' },
      { name: 'Heavyweight Crew Tee', price: 48, category: 'Essentials', description: '260gsm combed organic cotton jersey with reinforced collar.', labels: ['Core'], specs: 'Sizes XS–XXL · Pearl' },
      { name: 'Merino Ribbed Cardigan', price: 145, category: 'Knitwear', description: 'Fine-gauge extra-fine merino knit for effortless layering.', labels: ['Limited'], specs: 'Sizes S–XL · Espresso' },
    ],
    contactAddress: '214 Mercer Loft, Suite 3B',
    contactHours: 'Mon–Sat · 10:00 AM – 7:00 PM',
  },
  {
    id: 'grocery',
    name: 'Grocery Stores',
    tagline: 'Fresh produce categories, daily prices, weekly offers, and store hours.',
    defaultPreset: 'ecommerce',
    heroVariant: 'promotional',
    navVariant: 'sticky',
    catalogueVariant: 'category',
    hasProducts: true,
    heroTitle: 'Farm-direct produce and neighborhood pantry staples.',
    heroSubtitle: 'Daily harvests, transparent unit pricing, and weekly market specials curated for your kitchen.',
    primaryCta: 'Browse Weekly Catalogue',
    secondaryCta: 'Store Hours & Map',
    aboutHeading: 'Direct from regional growers every morning',
    aboutBody: 'We partner with local orchards, bakeries, and family farms to keep shelves stocked with peak-season produce and everyday pantry essentials.',
    itemsSectionType: 'features',
    itemsHeading: 'Department Aisles',
    items: [
      { title: 'Fresh Produce', description: 'Crisp greens, seasonal fruit, and culinary herbs delivered before dawn.' },
      { title: 'Dairy & Artisan Pantry', description: 'Small-batch cheeses, cold-pressed oils, grains, and whole spices.' },
      { title: 'Weekly Market Offers', description: 'Rotating bundle savings on family staples every Thursday.' },
    ],
    stats: [
      { value: '45+', label: 'Local Farm Partners' },
      { value: '7 Days', label: 'Morning Restocks' },
      { value: '12', label: 'Curated Aisles' },
    ],
    faqs: [
      { question: 'When do weekly produce specials update?', answer: 'New seasonal pricing and market bundles are published every Thursday morning.' },
      { question: 'Do you carry organic and allergen-friendly staples?', answer: 'Yes, certified organic produce and gluten-free pantry items are clearly labeled in store.' },
    ],
    products: [
      { name: 'Organic Heirloom Tomato Basket', price: 6.5, category: 'Produce', description: 'Sun-ripened mixed heirloom tomatoes harvested within 24 hours.', labels: ['Fresh Today'], specs: '1 kg basket' },
      { name: 'Cold-Pressed Extra Virgin Olive Oil', price: 18, category: 'Pantry', description: 'Early harvest single-estate olive oil in UV-shielded glass.', labels: ['Weekly Offer'], specs: '500 ml bottle' },
      { name: 'Wildflower Raw Honey', price: 12.5, category: 'Pantry', description: 'Unfiltered regional blossom honey from local apiaries.', labels: ['Local'], specs: '350 g jar' },
      { name: 'Pasture-Raised Farm Eggs', price: 5.75, category: 'Dairy & Eggs', description: 'Rich golden yolks from free-roaming pasture hens.', labels: ['Daily Staple'], specs: '12 count carton' },
    ],
    contactAddress: '84 Market Square West',
    contactHours: 'Daily · 7:00 AM – 9:30 PM',
  },
  {
    id: 'electronics',
    name: 'Electronics',
    tagline: 'Technical specifications, product categories, and featured devices.',
    defaultPreset: 'dark',
    heroVariant: 'showcase',
    navVariant: 'sticky',
    catalogueVariant: 'featured',
    hasProducts: true,
    heroTitle: 'Precision hardware engineered for daily workflows.',
    heroSubtitle: 'Compare detailed technical specifications across audio, computing, and smart studio peripherals.',
    primaryCta: 'View Specifications',
    secondaryCta: 'Compare Categories',
    aboutHeading: 'Tested benchmarks and honest engineering',
    aboutBody: 'Every device in our showroom is evaluated for thermal efficiency, acoustic accuracy, repairability, and multi-year firmware support.',
    itemsSectionType: 'features',
    itemsHeading: 'Engineering Standards',
    items: [
      { title: 'Verified Spec Sheets', description: 'Clear wattage, latency, battery endurance, and port standards.' },
      { title: '2-Year Hardware Warranty', description: 'Dedicated bench diagnostics and modular component replacement.' },
      { title: 'Studio Compatibility', description: 'Tested across macOS, Windows, Linux, and mobile USB-C workflows.' },
    ],
    stats: [
      { value: '24 mo', label: 'Standard Warranty' },
      { value: '0.4 ms', label: 'Studio Audio Latency' },
      { value: '100 W', label: 'USB-C PD Support' },
    ],
    faqs: [
      { question: 'Are full technical datasheets included for each device?', answer: 'Yes, every item lists dimensions, power draw, connectivity standards, and box contents.' },
      { question: 'Can I test studio audio and monitors in person?', answer: 'Visit our listening bay during showroom hours to audition headphones and displays.' },
    ],
    products: [
      { name: 'Reference ANC Studio Headphones', price: 289, category: 'Audio', description: '40mm beryllium drivers with hybrid active noise cancellation and USB-C lossless audio.', labels: ['Featured'], specs: '38h battery · Bluetooth 5.3 + 3.5mm' },
      { name: 'Tactile Mechanical Keyboard 75%', price: 169, category: 'Peripherals', description: 'CNC aluminum chassis with hot-swappable switches and gasket mount.', labels: ['Pro Pick'], specs: 'Tri-mode wireless · QMK/VIA' },
      { name: '4K Color-Calibrated Monitor 27"', price: 549, category: 'Displays', description: '99% DCI-P3 IPS panel with single-cable 90W USB-C power delivery.', labels: ['Studio Grade'], specs: '3840x2160 · ΔE < 1.5' },
      { name: 'GaN 140W Desktop Charger', price: 79, category: 'Power', description: 'Four-port gallium nitride power station with live wattage readout.', labels: ['New'], specs: '3x USB-C, 1x USB-A' },
    ],
    contactAddress: '410 Innovation Way, Floor 1',
    contactHours: 'Mon–Sat · 10:00 AM – 8:00 PM',
  },
  {
    id: 'restaurants',
    name: 'Restaurants',
    tagline: 'Seasonal menus, dish gallery, opening hours, and table reservations.',
    defaultPreset: 'luxury',
    heroVariant: 'full-image',
    navVariant: 'transparent',
    catalogueVariant: 'list',
    hasProducts: true,
    heroTitle: 'Wood-fired seasonal dining in the heart of town.',
    heroSubtitle: 'Slow-fermented doughs, coastal seafood, and open-hearth plates served nightly.',
    primaryCta: 'Explore Menu',
    secondaryCta: 'Reserve a Table',
    aboutHeading: 'An open kitchen built around fire and harvest',
    aboutBody: 'Our kitchen changes its menu weekly to honor regional fishermen, heritage grain millers, and small-farm produce.',
    itemsSectionType: 'services',
    itemsHeading: 'Dining Experiences',
    items: [
      { title: 'Main Dining Room', description: 'Intimate candlelit tables overlooking the open wood-fired hearth.' },
      { title: 'Chef Tasting Counter', description: 'Six-course seasonal progression prepared directly before you.' },
      { title: 'Private Courtyard Events', description: 'Tailored group menus for celebrations up to 28 guests.' },
    ],
    stats: [
      { value: '6 Courses', label: 'Weekend Tasting Menu' },
      { value: '48 hrs', label: 'Sourdough Fermentation' },
      { value: '180+', label: 'Cellar Selections' },
    ],
    faqs: [
      { question: 'Do you accommodate vegetarian and gluten-free guests?', answer: 'Yes, our kitchen prepares dedicated plant-forward and gluten-conscious menus upon request.' },
      { question: 'How far in advance should we request a table?', answer: 'Weekday tables are often available same-day; weekend dinner reservations are recommended 5 days ahead.' },
    ],
    products: [
      { name: 'Charred Sea Bass & Fennel Broth', price: 34, category: 'Mains', description: 'Line-caught sea bass roasted over oak with saffron fennel fumet.', labels: ['Chef Signature'], specs: 'Gluten-free' },
      { name: 'Hand-Rolled Tagliatelle & Wild Mushrooms', price: 26, category: 'Pasta', description: 'Fresh egg pasta tossed with chanterelles, thyme, and aged parmesan.', labels: ['Vegetarian'], specs: 'Made daily' },
      { name: 'Wood-Fired Flatbread & Burrata', price: 19, category: 'Starters', description: 'Blistered sourdough flatbread with creamy burrata and basil oil.', labels: ['Popular'], specs: 'Shareable' },
      { name: 'Roasted Hazelnut Tiramisu', price: 14, category: 'Desserts', description: 'Espresso-soaked savoiardi layered with mascarpone and praline.', labels: ['House Sweet'], specs: 'Contains nuts' },
    ],
    contactAddress: '19 Olive Lane, Historic Quarter',
    contactHours: 'Tue–Sun · 5:30 PM – 11:00 PM',
  },
  {
    id: 'bakeries',
    name: 'Bakeries',
    tagline: 'Artisan loaves, pastry menu, custom cake orders, and bake schedule.',
    defaultPreset: 'editorial',
    heroVariant: 'centered',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Warm sourdough and laminated pastries every morning.',
    heroSubtitle: 'Stone-milled flour, cultured European butter, and slow overnight fermentation.',
    primaryCta: 'View Today’s Bakes',
    secondaryCta: 'Morning Schedule',
    aboutHeading: 'From stone mill to hearth at 4:00 AM',
    aboutBody: 'We ferment every country loaf for 30 hours and laminate croissants over three days for crisp, honeycombed layers.',
    itemsSectionType: 'features',
    itemsHeading: 'Daily Bake Craft',
    items: [
      { title: 'Naturally Leavened Bread', description: 'Wild levain culture with deep caramelized crust and tender crumb.' },
      { title: 'Viennoiserie', description: 'Flaky croissants, pain au chocolat, and seasonal fruit danishes.' },
      { title: 'Celebration Cakes', description: 'Custom tiered cakes prepared with 48 hours notice.' },
    ],
    stats: [
      { value: '30 hrs', label: 'Dough Fermentation' },
      { value: '6:30 AM', label: 'First Oven Pull' },
      { value: '100%', label: 'Cultured Butter' },
    ],
    faqs: [
      { question: 'What time do sourdough loaves come out of the oven?', answer: 'Country sourdough and seeded rye loaves are ready on the cooling racks by 7:30 AM.' },
      { question: 'Can I request a custom celebration cake?', answer: 'Send an enquiry at least 48 hours in advance with guest count and flavor preferences.' },
    ],
    products: [
      { name: 'Country Heritage Sourdough', price: 9.5, category: 'Loaves', description: '900g crusty boule milled from organic red fife wheat.', labels: ['Morning Pull'], specs: '900 g loaf' },
      { name: 'Cultured Butter Croissant', price: 4.75, category: 'Pastries', description: '27-layer laminated pastry with crisp golden shatter.', labels: ['Bestseller'], specs: 'Baked hourly' },
      { name: 'Cardamom Morning Bun', price: 5.25, category: 'Pastries', description: 'Twisted brioche dough glazed with freshly crushed green cardamom.', labels: ['House Favorite'], specs: 'Contains dairy' },
      { name: 'Dark Chocolate Ganache Tart', price: 38, category: 'Whole Cakes', description: '70% single-origin chocolate ganache in toasted almond shell.', labels: ['Pre-order'], specs: 'Serves 8–10' },
    ],
    contactAddress: '52 Linden Street',
    contactHours: 'Wed–Sun · 6:30 AM – 4:00 PM',
  },
  {
    id: 'jewellery',
    name: 'Jewellery',
    tagline: 'Fine collections, metalwork craft, gemstone details, and appointments.',
    defaultPreset: 'luxury',
    heroVariant: 'minimal',
    navVariant: 'standard',
    catalogueVariant: 'featured',
    hasProducts: true,
    heroTitle: 'Heirloom metals shaped with quiet precision.',
    heroSubtitle: 'Recycled 18k gold, ethically sourced gemstones, and bespoke studio commissions.',
    primaryCta: 'View Fine Pieces',
    secondaryCta: 'Book Viewing',
    aboutHeading: 'Bench-made jewellery crafted to endure generations',
    aboutBody: 'Every ring, pendant, and cuff is hand-finished in our atelier using certified recycled precious metals and conflict-free stones.',
    itemsSectionType: 'services',
    itemsHeading: 'Atelier Services',
    items: [
      { title: 'Bespoke Commissions', description: 'One-on-one design sketches and wax prototypes for milestone pieces.' },
      { title: 'Stone Sourcing', description: 'Traceable sapphires, emeralds, and natural diamonds selected by hand.' },
      { title: 'Lifetime Care', description: 'Complimentary annual prong inspection and ultrasonic polishing.' },
    ],
    stats: [
      { value: '18k', label: 'Recycled Solid Gold' },
      { value: '100%', label: 'Traceable Gemstones' },
      { value: 'Lifetime', label: 'Atelier Polishing' },
    ],
    faqs: [
      { question: 'Do you resize rings after purchase?', answer: 'Yes, one complimentary sizing adjustment is included within the first 90 days.' },
      { question: 'How long does a custom piece take?', answer: 'Bespoke commissions typically require 4 to 6 weeks from sketch approval to final hallmarked finish.' },
    ],
    products: [
      { name: 'Signet Oval Ring in 18k Gold', price: 680, category: 'Rings', description: 'Satin-brushed solid 18k yellow gold signet with sculpted bezel.', labels: ['Signature'], specs: 'Sizes 4–12 · Solid 18k' },
      { name: 'Bezel Sapphire Pendant', price: 520, category: 'Necklaces', description: 'Teal Montana sapphire suspended on a fine 18-inch box chain.', labels: ['One of a Kind'], specs: '0.65 ct Natural Sapphire' },
      { name: 'Architectural Hoop Earrings', price: 340, category: 'Earrings', description: 'Lightweight hollow-form sculptural hoops with secure latch.', labels: ['Everyday Fine'], specs: '22 mm diameter' },
      { name: 'Minimal Tennis Bracelet', price: 1290, category: 'Bracelets', description: 'Low-profile four-prong setting crafted for fluid wrist drape.', labels: ['Heirloom'], specs: '18k White or Yellow Gold' },
    ],
    contactAddress: '108 Gallery Arcade, Suite 2',
    contactHours: 'Tue–Sat · 11:00 AM – 6:30 PM',
  },
  {
    id: 'cosmetics',
    name: 'Cosmetics and Beauty',
    tagline: 'Formulations, ingredient transparency, skincare routines, and product line.',
    defaultPreset: 'elegant',
    heroVariant: 'split',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Botanical formulations backed by clinical clarity.',
    heroSubtitle: 'Barrier-first cleansers, serums, and mineral sun care without synthetic fragrance.',
    primaryCta: 'Explore Formulations',
    secondaryCta: 'Ingredient Standards',
    aboutHeading: 'Gentle actives at transparent concentrations',
    aboutBody: 'We formulate in small batches with dermatologist-tested botanical extracts, ceramides, and biodegradable packaging.',
    itemsSectionType: 'features',
    itemsHeading: 'Formulation Pillars',
    items: [
      { title: 'Full Percentage Disclosure', description: 'Every active ingredient concentration printed clearly on the label.' },
      { title: 'Fragrance-Free Comfort', description: 'Formulated without essential oils or harsh drying alcohols.' },
      { title: 'Refillable Glass Vessels', description: 'UV-protective amber glass designed for repeat home refills.' },
    ],
    stats: [
      { value: '0%', label: 'Synthetic Fragrance' },
      { value: '100%', label: 'Cruelty-Free Certified' },
      { value: 'pH 5.2', label: 'Barrier-Balanced' },
    ],
    faqs: [
      { question: 'Are these products suitable for sensitive skin?', answer: 'All formulas are fragrance-free, non-comedogenic, and patch-tested for reactive skin types.' },
      { question: 'How should I layer the serum and moisturizer?', answer: 'Apply two drops of serum onto damp skin, then seal with barrier cream morning and evening.' },
    ],
    products: [
      { name: 'Ceramide Barrier Repair Cream', price: 46, category: 'Moisturizers', description: 'Rich yet weightless emulsion with 3% bio-identical ceramides and squalane.', labels: ['Bestseller'], specs: '50 ml refillable jar' },
      { name: 'Niacinamide 5% Balancing Serum', price: 38, category: 'Serums', description: 'Refines texture and calms visible redness with zinc PCA and panthenol.', labels: ['Sensitive Safe'], specs: '30 ml dropper' },
      { name: 'Oat Amino Gel Cleanser', price: 28, category: 'Cleansers', description: 'Low-foam pH-balanced cleanser that removes mineral SPF without tightness.', labels: ['Daily Essential'], specs: '150 ml pump' },
      { name: 'Mineral Sheer Tint SPF 40', price: 42, category: 'Sun Care', description: 'Non-nano zinc oxide broad-spectrum protection with zero white cast.', labels: ['New'], specs: '50 ml tube' },
    ],
    contactAddress: '33 Botanical Row',
    contactHours: 'Mon–Sat · 10:00 AM – 7:00 PM',
  },
  {
    id: 'furniture',
    name: 'Furniture',
    tagline: 'Interior collections, wood species, dimensions, and showroom enquiries.',
    defaultPreset: 'minimal',
    heroVariant: 'full-image',
    navVariant: 'standard',
    catalogueVariant: 'masonry',
    hasProducts: true,
    heroTitle: 'Solid timber furniture built for quiet rooms.',
    heroSubtitle: 'Kiln-dried oak, mortise-and-tenon joinery, and natural oil finishes made to age gracefully.',
    primaryCta: 'Browse Pieces',
    secondaryCta: 'Material Samples',
    aboutHeading: 'Architectural joinery without shortcuts',
    aboutBody: 'Every table, credenza, and lounge chair is built from FSC-certified hardwood and hand-rubbed with plant-based matte oils.',
    itemsSectionType: 'features',
    itemsHeading: 'Craftsmanship Details',
    items: [
      { title: 'Solid Hardwood Only', description: 'Zero particleboard cores — solid American white oak and walnut.' },
      { title: 'Custom Sizing Available', description: 'Dining tables tailored to your dining room footprint.' },
      { title: 'Natural Oil Finishes', description: 'Low-VOC finishes that can be spot-renewed years later.' },
    ],
    stats: [
      { value: '15 yr', label: 'Structural Joinery Guarantee' },
      { value: '100%', label: 'FSC-Certified Timber' },
      { value: '4 Woods', label: 'Oak, Walnut, Ash, Maple' },
    ],
    faqs: [
      { question: 'Can I request timber finish swatches before ordering?', answer: 'Yes, sample boxes with all four hardwood oils can be requested via the contact form.' },
      { question: 'How is large furniture delivered?', answer: 'White-glove room placement and assembly are available across regional service zones.' },
    ],
    products: [
      { name: 'Atelier Oak Dining Table', price: 1850, category: 'Dining', description: 'Chamfered solid white oak tabletop seated on tapered trestle legs.', labels: ['Made to Order'], specs: '220 x 95 x 75 cm' },
      { name: 'Low-Slung Linen Lounge Chair', price: 940, category: 'Seating', description: 'Wide oak frame paired with removable Belgian linen cushions.', labels: ['Showroom Favorite'], specs: '78 x 82 x 71 cm' },
      { name: 'Slatted Walnut Credenza', price: 2150, category: 'Storage', description: 'Sliding tambour doors with adjustable interior shelves and cable routing.', labels: ['Architectural'], specs: '180 x 45 x 72 cm' },
      { name: 'Turned Ash Side Table', price: 320, category: 'Tables', description: 'Compact sculptural bedside or sofa perch turned from solid ash.', labels: ['In Stock'], specs: '42 cm dia x 50 cm' },
    ],
    contactAddress: '600 Timber Mill District',
    contactHours: 'Tue–Sun · 10:00 AM – 6:00 PM',
  },
  {
    id: 'footwear',
    name: 'Footwear',
    tagline: 'Sneakers, leather boots, sole construction, and size range catalogue.',
    defaultPreset: 'bold',
    heroVariant: 'showcase',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Resoleable footwear engineered for all-day stride.',
    heroSubtitle: 'Full-grain leather, natural crepe soles, and anatomical footbeds.',
    primaryCta: 'Shop Footwear Line',
    secondaryCta: 'Fit & Sizing',
    aboutHeading: 'Built from the last up for daily mileage',
    aboutBody: 'We combine Goodyear-welted leather craft with lightweight cork footbeds that mold naturally to your stride over time.',
    itemsSectionType: 'features',
    itemsHeading: 'Construction Pillars',
    items: [
      { title: 'Vegetable-Tanned Uppers', description: 'Supple breathable hides that develop rich patina.' },
      { title: 'Cork-Filled Midsoles', description: 'Shock-absorbing support tailored to your arch.' },
      { title: 'Resoleable Outsoles', description: 'Replace worn tread without retiring the upper.' },
    ],
    stats: [
      { value: 'EU 36–46', label: 'Half Sizes Available' },
      { value: '360°', label: 'Stitched Welt Option' },
      { value: '100%', label: 'Leather Lined' },
    ],
    faqs: [
      { question: 'How do your sizes compare to athletic sneakers?', answer: 'Our boots run half a size generous; sneakers fit true to Brannock measurement.' },
      { question: 'Do you offer cobbler resoling?', answer: 'Yes, bring worn pairs to our workshop for full outsole renewal and conditioning.' },
    ],
    products: [
      { name: 'Court Minimal Leather Sneaker', price: 195, category: 'Sneakers', description: 'Stitched cupsole trainer in full-grain Italian calfskin.', labels: ['Bestseller'], specs: 'EU 36–46 · Chalk White' },
      { name: 'Storm-Welt Chelsea Boot', price: 310, category: 'Boots', description: 'Weather-sealed waxed suede boot with commando lug sole.', labels: ['All-Weather'], specs: 'EU 38–46 · Snuff Suede' },
      { name: 'Trail Runner Knit Edition', price: 158, category: 'Athletic', description: 'Breathable engineered knit upper with high-traction Vibram tread.', labels: ['Lightweight'], specs: '265 g · Slate' },
      { name: 'Suede Mule Loafer', price: 175, category: 'Casual', description: 'Unlined soft suede slip-on with cushioned leather footbed.', labels: ['New'], specs: 'EU 36–45 · Sand' },
    ],
    contactAddress: '77 Cobbler Street',
    contactHours: 'Mon–Sat · 10:00 AM – 7:30 PM',
  },
  {
    id: 'books',
    name: 'Books and Stationery',
    tagline: 'Curated reading lists, fountain pens, archival notebooks, and events.',
    defaultPreset: 'editorial',
    heroVariant: 'centered',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Independent books and archival paper goods.',
    heroSubtitle: 'Thoughtful fiction, design monographs, fountain-pen-friendly notebooks, and reading nights.',
    primaryCta: 'Explore Catalogue',
    secondaryCta: 'Reading Club',
    aboutHeading: 'A quiet room for readers, writers, and makers',
    aboutBody: 'We curate small-press editions alongside Japanese and European stationery crafted with 100gsm acid-free paper.',
    itemsSectionType: 'features',
    itemsHeading: 'Curated Shelves',
    items: [
      { title: 'Small-Press Fiction & Essays', description: 'Staff-annotated picks from independent international publishers.' },
      { title: 'Archival Notebooks', description: 'Lay-flat Smyth-sewn bindings tested for zero fountain pen bleed.' },
      { title: 'Author Talks', description: 'Weekly evening conversations and local printmaker showcases.' },
    ],
    stats: [
      { value: '3,200+', label: 'Curated Titles' },
      { value: '120 gsm', label: 'Archival Paper Stock' },
      { value: 'Weekly', label: 'Reading Evenings' },
    ],
    faqs: [
      { question: 'Can you special-order out-of-stock titles?', answer: 'Yes, most independent and academic titles arrive within 5 business days.' },
      { question: 'Are your notebooks fountain-pen friendly?', answer: 'Every notebook line is tested with wet broad nibs to ensure zero feathering.' },
    ],
    products: [
      { name: 'Lay-Flat Linen Sketchbook A5', price: 24, category: 'Notebooks', description: '192 numbered pages of 120gsm cream archival paper.', labels: ['Staff Pick'], specs: 'A5 · Dot Grid' },
      { name: 'Brass Hexagonal Fountain Pen', price: 68, category: 'Writing Tools', description: 'Precision-machined raw brass barrel with fine German steel nib.', labels: ['Refillable'], specs: 'Fine Nib · Converter Included' },
      { name: 'Architecture & Light Monograph', price: 54, category: 'Art Books', description: 'Hardcover linen-bound survey of contemporary timber spaces.', labels: ['New Edition'], specs: '288 pages · Hardcover' },
      { name: 'Botanical Wax Seal Kit', price: 32, category: 'Desk Goods', description: 'Engraved solid brass stamp with three natural sealing wax sticks.', labels: ['Gift Ready'], specs: 'Olive & Amber Wax' },
    ],
    contactAddress: '14 Folio Lane',
    contactHours: 'Daily · 9:30 AM – 8:00 PM',
  },
  {
    id: 'gifts',
    name: 'Gifts and Accessories',
    tagline: 'Curated gift boxes, personal accessories, wrapping options, and occasions.',
    defaultPreset: 'creative',
    heroVariant: 'split',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Thoughtful objects wrapped for memorable moments.',
    heroSubtitle: 'Hand-assembled gift sets, leather goods, home scents, and custom keepsakes.',
    primaryCta: 'Browse Gift Sets',
    secondaryCta: 'Corporate Gifting',
    aboutHeading: 'Objects chosen to be kept, not forgotten',
    aboutBody: 'We collaborate with independent ceramicists, candle makers, and leather workshops to assemble meaningful gift boxes with linen ribbon.',
    itemsSectionType: 'features',
    itemsHeading: 'Gifting Touches',
    items: [
      { title: 'Signature Wrapping', description: 'Textured cotton paper, wax seals, and handwritten enclosure cards.' },
      { title: 'Occasion Curation', description: 'Housewarming, milestone, welcome, and seasonal gift edits.' },
      { title: 'Team & Client Boxes', description: 'Custom-branded keepsake sets for organizations.' },
    ],
    stats: [
      { value: '40+', label: 'Maker Studios' },
      { value: 'Included', label: 'Handwritten Card' },
      { value: 'Same-Day', label: 'Local Wrapping' },
    ],
    faqs: [
      { question: 'Is gift wrapping included?', answer: 'Yes, every item includes archival tissue wrapping and a blank or printed message card.' },
      { question: 'Do you fulfill bulk corporate gifting?', answer: 'Custom curated boxes for 10 to 500 recipients can be arranged via our enquiry section.' },
    ],
    products: [
      { name: 'Cedar & Fig Soy Candle Duo', price: 44, category: 'Home Scent', description: 'Hand-poured botanical soy wax in reusable stoneware tumblers.', labels: ['Gift Favorite'], specs: '2 x 180 g · 45h burn' },
      { name: 'Full-Grain Leather Card Wallet', price: 62, category: 'Accessories', description: 'Slim four-slot pocket sleeve with burnished edges.', labels: ['Monogrammable'], specs: 'Vegetable-tanned tan' },
      { name: 'Morning Ritual Tea & Ceramic Set', price: 78, category: 'Gift Boxes', description: 'Wheel-thrown stoneware mug paired with organic loose-leaf Earl Grey.', labels: ['Curated Box'], specs: 'Boxed with linen ribbon' },
      { name: 'Silk Jacquard Pocket Scarf', price: 54, category: 'Accessories', description: 'Hand-rolled silk neckerchief in botanical slate print.', labels: ['New'], specs: '55 x 55 cm' },
    ],
    contactAddress: '95 Conservatory Walk',
    contactHours: 'Mon–Sun · 10:00 AM – 7:00 PM',
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy',
    tagline: 'Health departments, wellness essentials, consultation info, and store hours.',
    defaultPreset: 'corporate',
    heroVariant: 'split',
    navVariant: 'sticky',
    catalogueVariant: 'category',
    hasProducts: true,
    heroTitle: 'Trusted neighborhood pharmacy and wellness care.',
    heroSubtitle: 'Pharmacist consultations, daily health essentials, first-aid supplies, and preventive guidance.',
    primaryCta: 'Browse Wellness Essentials',
    secondaryCta: 'Speak With a Pharmacist',
    aboutHeading: 'Clear guidance and dependable care since 1998',
    aboutBody: 'Our licensed pharmacists provide personal medication reviews, seasonal immunization clinics, and vetted over-the-counter wellness products.',
    itemsSectionType: 'services',
    itemsHeading: 'Pharmacy Services',
    items: [
      { title: 'Pharmacist Consultations', description: 'Private review of dosage schedules and supplement interactions.' },
      { title: 'Prescription Refill Guidance', description: 'Fast refill coordination and clear labeling support.' },
      { title: 'Health Monitoring', description: 'Walk-in blood pressure checks and seasonal wellness screenings.' },
    ],
    stats: [
      { value: '25+ yrs', label: 'Community Care' },
      { value: '15 min', label: 'Average Wait Time' },
      { value: '7 Days', label: 'Pharmacist On Duty' },
    ],
    faqs: [
      { question: 'Do I need an appointment for a pharmacist consultation?', answer: 'Walk-in consultations are welcome daily during all open pharmacy hours.' },
      { question: 'Are medical devices like monitors stocked in-store?', answer: 'Yes, we carry calibrated blood pressure cuffs, thermometers, and nebulizers.' },
    ],
    products: [
      { name: 'Digital Upper-Arm BP Monitor', price: 59, category: 'Diagnostics', description: 'Clinically validated oscillometric monitor with wide comfort cuff.', labels: ['Pharmacist Pick'], specs: '60-reading memory' },
      { name: 'Complete Travel First-Aid Kit', price: 24, category: 'First Aid', description: 'Compact waterproof pouch with sterile dressings, antiseptic, and tweezers.', labels: ['Essential'], specs: '48-piece kit' },
      { name: 'Electrolyte Hydration Sachets', price: 18, category: 'Wellness', description: 'Balanced sodium, potassium, and magnesium formula with zero added sugar.', labels: ['Daily Care'], specs: '20 sachets · Citrus' },
      { name: 'Sensitive Zinc Barrier Balm', price: 16, category: 'Skin Care', description: 'Soothing fragrance-free ointment for dry and chafed skin.', labels: ['Dermatologist Tested'], specs: '100 ml tube' },
    ],
    contactAddress: '201 Oakwood Medical Plaza',
    contactHours: 'Mon–Sun · 8:00 AM – 9:00 PM',
  },
  {
    id: 'hardware',
    name: 'Hardware',
    tagline: 'Power tools, fasteners, building supplies, and contractor desk.',
    defaultPreset: 'bold',
    heroVariant: 'promotional',
    navVariant: 'sticky',
    catalogueVariant: 'category',
    hasProducts: true,
    heroTitle: 'Dependable tools and materials built for real jobs.',
    heroSubtitle: 'Contractor-grade hand tools, cordless systems, fasteners, and electrical supplies.',
    primaryCta: 'Explore Tool Catalogue',
    secondaryCta: 'Pro Trade Desk',
    aboutHeading: 'Supplying tradespeople and home workshops daily',
    aboutBody: 'We stock durable steel hand tools, precision measuring instruments, and architectural hardware with knowledgeable floor staff.',
    itemsSectionType: 'services',
    itemsHeading: 'Workshop Support',
    items: [
      { title: 'Custom Key & Timber Cutting', description: 'Accurate duplication and sheet material cuts while you wait.' },
      { title: 'Contractor Material Lists', description: 'Same-day staging for multi-item renovation supply lists.' },
      { title: 'Tool Calibration & Bits', description: 'Replacement blades, chucks, and batteries stocked year-round.' },
    ],
    stats: [
      { value: '8,500+', label: 'SKUs In Stock' },
      { value: '6:30 AM', label: 'Early Trade Opening' },
      { value: '100%', label: 'Tested Tool Brands' },
    ],
    faqs: [
      { question: 'Can I pick up bulk fasteners by weight or box?', answer: 'Both individual hardware pieces and contractor quantity boxes are stocked in aisle 4.' },
      { question: 'Do you cut plywood and dimensional lumber?', answer: 'Panel saw cuts are available daily until 30 minutes prior to closing.' },
    ],
    products: [
      { name: 'Brushless 18V Hammer Drill Kit', price: 189, category: 'Power Tools', description: 'Compact high-torque brushless drill with two 4.0Ah lithium packs.', labels: ['Pro Series'], specs: '85 Nm torque · 13 mm metal chuck' },
      { name: 'Forged Steel Claw Hammer 16oz', price: 34, category: 'Hand Tools', description: 'One-piece drop-forged head with vibration-damping grip.', labels: ['Lifetime Warranty'], specs: '450 g · Magnetic nail starter' },
      { name: 'Laser Distance Measurer 50m', price: 74, category: 'Measuring', description: 'Backlit digital laser measure accurate to ±1.5mm.', labels: ['Precision'], specs: '50 m range · IP54' },
      { name: 'Stainless Steel Hardware Assortment', price: 29, category: 'Fasteners', description: '320-piece 304 stainless wood and machine screw organizer.', labels: ['Workshop Pack'], specs: 'Corrosion resistant' },
    ],
    contactAddress: '910 Industrial Parkway',
    contactHours: 'Mon–Sat · 6:30 AM – 7:00 PM',
  },
  {
    id: 'sports',
    name: 'Sports and Fitness',
    tagline: 'Training gear, recovery tools, coaching programs, and equipment specs.',
    defaultPreset: 'bold',
    heroVariant: 'split',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Performance training gear built for consistency.',
    heroSubtitle: 'Strength equipment, endurance apparel, and mobility recovery tools tested by athletes.',
    primaryCta: 'View Training Gear',
    secondaryCta: 'Studio Programs',
    aboutHeading: 'Engineered for strength, endurance, and recovery',
    aboutBody: 'From calibrated kettlebells to moisture-wicking training layers, every piece is built to withstand high-frequency sessions.',
    itemsSectionType: 'features',
    itemsHeading: 'Performance Categories',
    items: [
      { title: 'Home Strength Systems', description: 'Space-efficient cast iron, resistance bands, and plyo gear.' },
      { title: 'Run & Court Apparel', description: 'Featherweight breathable textiles with chafe-free flatlock seams.' },
      { title: 'Mobility & Recovery', description: 'High-density rollers, massage spheres, and hydration flasks.' },
    ],
    stats: [
      { value: '±1%', label: 'Weight Calibration' },
      { value: 'UPF 50+', label: 'Outdoor Apparel' },
      { value: '5 yr', label: 'Equipment Warranty' },
    ],
    faqs: [
      { question: 'Are your kettlebells cast in a single mold?', answer: 'Yes, all competition and powder-coat kettlebells are single-piece gravity cast iron.' },
      { question: 'How do I choose resistance band tension?', answer: 'Each set includes light, medium, and heavy progressive loops with poundage ratings.' },
    ],
    products: [
      { name: 'Powder-Coat Cast Kettlebell 16kg', price: 78, category: 'Strength', description: 'Single-mold cast iron kettlebell with matte textured handle.', labels: ['Gym Grade'], specs: '16 kg · Color-coded ring' },
      { name: 'Natural Rubber Pro Yoga Mat', price: 86, category: 'Mobility', description: '5mm high-density natural tree rubber with wet-grip surface.', labels: ['Non-Slip'], specs: '183 x 66 cm · 5 mm' },
      { name: 'Insulated Stainless Hydration Flask', price: 32, category: 'Accessories', description: 'Double-wall vacuum flask keeps water cold for 24 hours.', labels: ['BPA Free'], specs: '950 ml · Chug cap' },
      { name: 'Perforated Pace Training Shorts', price: 58, category: 'Apparel', description: 'Four-way stretch woven shorts with secure zip phone pocket.', labels: ['New'], specs: '7-inch inseam · Charcoal' },
    ],
    contactAddress: '45 Stadium Concourse',
    contactHours: 'Mon–Sun · 8:00 AM – 8:00 PM',
  },
  {
    id: 'toys',
    name: 'Toys and Games',
    tagline: 'Age-graded play, wooden building sets, board games, and safety standards.',
    defaultPreset: 'creative',
    heroVariant: 'centered',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Screen-free play that sparks curiosity at every age.',
    heroSubtitle: 'Heirloom wooden blocks, cooperative board games, and hands-on STEM kits.',
    primaryCta: 'Explore Toys & Games',
    secondaryCta: 'Shop by Age',
    aboutHeading: 'Safe materials and open-ended imagination',
    aboutBody: 'Every toy on our shelves meets strict non-toxic water-based paint standards and encourages collaborative, tactile play.',
    itemsSectionType: 'features',
    itemsHeading: 'Play Philosophy',
    items: [
      { title: 'Non-Toxic Materials', description: 'Solid beechwood and water-based dyes certified child-safe.' },
      { title: 'Cooperative Board Games', description: 'Family strategy games designed for ages 4 through adult.' },
      { title: 'STEM & Craft Kits', description: 'Mechanical gear puzzles, optics kits, and watercolor sets.' },
    ],
    stats: [
      { value: 'Ages 1–14+', label: 'Curated Play' },
      { value: '100%', label: 'Lead & BPA Free' },
      { value: '60+', label: 'Family Board Games' },
    ],
    faqs: [
      { question: 'Are age recommendations listed on every item?', answer: 'Yes, each toy and game displays minimum age guidance and choking-hazard notes.' },
      { question: 'Can you recommend games for family game night?', answer: 'Check our Tabletop Games category or send a note with player ages for tailored picks.' },
    ],
    products: [
      { name: 'Architectural Beechwood Block Set', price: 64, category: 'Building', description: '48 precision-sanded geometric hardwood blocks in cotton storage crate.', labels: ['Ages 3+'], specs: '48 pieces · Natural Beech' },
      { name: 'Solar Gear Mechanics Kit', price: 39, category: 'STEM', description: 'Build six working kinetic models powered by sunlight or hand crank.', labels: ['STEM Pick'], specs: 'Ages 8+ · No soldering' },
      { name: 'Forest Trail Cooperative Game', price: 34, category: 'Board Games', description: 'Illustrated 2–5 player strategy adventure played in 25 minutes.', labels: ['Family Hit'], specs: 'Ages 6+ · Recycled board' },
      { name: 'Washable Beeswax Crayon Tin', price: 18, category: 'Art & Craft', description: 'Twelve richly pigmented ergonomic crayons in hinged metal tin.', labels: ['Non-Toxic'], specs: 'Ages 2+ · 12 colors' },
    ],
    contactAddress: '28 Storybrook Plaza',
    contactHours: 'Tue–Sun · 9:30 AM – 6:30 PM',
  },
  {
    id: 'appliances',
    name: 'Home Appliances',
    tagline: 'Energy ratings, kitchen & laundry appliances, dimensions, and service.',
    defaultPreset: 'modern',
    heroVariant: 'showcase',
    navVariant: 'sticky',
    catalogueVariant: 'featured',
    hasProducts: true,
    heroTitle: 'Quiet, energy-efficient appliances for modern homes.',
    heroSubtitle: 'Induction cooking, whisper-quiet laundry, and precision countertop machines built to last.',
    primaryCta: 'Compare Appliances',
    secondaryCta: 'Installation Guide',
    aboutHeading: 'Measured by decibels, energy draw, and longevity',
    aboutBody: 'We help households upgrade to A-rated low-consumption appliances backed by transparent repairability scores and local technician support.',
    itemsSectionType: 'services',
    itemsHeading: 'Appliance Support',
    items: [
      { title: 'Exact Cutout Specs', description: 'Full width, depth, ventilation, and voltage sheets before delivery.' },
      { title: 'Old Unit Recycling', description: 'Responsible haul-away when your new appliance is installed.' },
      { title: 'Authorized Service', description: 'Certified technicians for diagnostics and genuine spare parts.' },
    ],
    stats: [
      { value: 'A+++', label: 'Top Efficiency Class' },
      { value: '42 dB', label: 'Whisper Wash Cycles' },
      { value: '10 yr', label: 'Inverter Motor Warranty' },
    ],
    faqs: [
      { question: 'Are installation dimensions provided on product listings?', answer: 'Yes, every built-in and countertop appliance lists exterior dimensions and power requirements.' },
      { question: 'Do you service appliances after the manufacturer warranty?', answer: 'Our local repair bench services all brands we carry with stocked spare parts.' },
    ],
    products: [
      { name: 'Precision Burr Espresso & Brewer', price: 420, category: 'Kitchen', description: 'PID temperature-controlled brewer with integrated conical steel burr grinder.', labels: ['Featured'], specs: '1450W · Brushed Stainless' },
      { name: 'Inverter Heat-Pump Dryer 9kg', price: 890, category: 'Laundry', description: 'Low-temperature fabric care using 55% less electricity per cycle.', labels: ['A+++ Energy'], specs: '60 x 62 x 85 cm' },
      { name: 'HEPA H13 Room Air Purifier', price: 245, category: 'Air Care', description: 'Three-stage activated carbon + HEPA filtration for rooms up to 48m².', labels: ['Quiet 22dB'], specs: 'CADR 410 m³/h' },
      { name: 'Dual-Zone Induction Cooktop', price: 640, category: 'Cooking', description: 'Instant magnetic heat control with residual heat lock and timer.', labels: ['Built-In'], specs: '60 cm · Schott Ceran Glass' },
    ],
    contactAddress: '350 Appliance Center Blvd',
    contactHours: 'Mon–Sat · 9:30 AM – 7:00 PM',
  },
  {
    id: 'pets',
    name: 'Pet Supplies',
    tagline: 'Nutrition, durable gear, grooming essentials, and pet care advice.',
    defaultPreset: 'modern',
    heroVariant: 'split',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Wholesome nutrition and durable gear for happy pets.',
    heroSubtitle: 'Single-protein treats, ergonomic harnesses, washable beds, and gentle grooming essentials.',
    primaryCta: 'Browse Pet Catalogue',
    secondaryCta: 'Nutrition Guide',
    aboutHeading: 'Thoughtful essentials tested by dogs and cats',
    aboutBody: 'We vet every treat ingredient list and stitch-test collars, leads, and orthopedic beds so your companions stay safe and comfortable.',
    itemsSectionType: 'features',
    itemsHeading: 'Why Pet Owners Choose Us',
    items: [
      { title: 'Clean Ingredient Lists', description: 'Zero artificial dyes, fillers, or unnamed meat by-products.' },
      { title: 'All-Weather Walk Gear', description: 'Waterproof Biothane leads and reflective no-pull harnesses.' },
      { title: 'Washable Home Comfort', description: 'Zip-off canvas bed covers and ceramic elevated bowls.' },
    ],
    stats: [
      { value: '100%', label: 'Human-Grade Treats' },
      { value: 'XS–XL', label: 'Breed Sizing' },
      { value: 'Washable', label: 'Removable Covers' },
    ],
    faqs: [
      { question: 'How do I measure my dog for a harness?', answer: 'Measure the widest part of the ribcage just behind the front legs and compare with our size chart.' },
      { question: 'Are your treats safe for sensitive stomachs?', answer: 'Our freeze-dried single-ingredient treats contain only one meat or fish protein.' },
    ],
    products: [
      { name: 'Orthopedic Canvas Dog Bed', price: 115, category: 'Bedding', description: 'Supportive memory-foam core inside a heavy-duty machine-washable cover.', labels: ['Bestseller'], specs: 'Sizes M, L, XL · Olive' },
      { name: 'Waterproof Biothane Leash 6ft', price: 36, category: 'Walk Gear', description: 'Odor-proof, mud-proof strap with solid brass swivel clasp.', labels: ['All-Weather'], specs: '1.8 m · 340 kg tensile' },
      { name: 'Freeze-Dried Salmon Bites', price: 16, category: 'Treats', description: '100% wild Pacific salmon gently freeze-dried for training rewards.', labels: ['Single Protein'], specs: '120 g pouch' },
      { name: 'Sisal & Walnut Cat Scratcher', price: 68, category: 'Cat Furniture', description: 'Weighted solid wood base with replaceable natural sisal post.', labels: ['Durable'], specs: '68 cm tall' },
    ],
    contactAddress: '112 Bark & Whisker Way',
    contactHours: 'Daily · 9:00 AM – 7:30 PM',
  },
  {
    id: 'handicrafts',
    name: 'Handicrafts',
    tagline: 'Artisan ceramics, handwoven textiles, maker stories, and studio works.',
    defaultPreset: 'editorial',
    heroVariant: 'minimal',
    navVariant: 'standard',
    catalogueVariant: 'masonry',
    hasProducts: true,
    heroTitle: 'Small-batch ceramics, weave, and carved wood.',
    heroSubtitle: 'Handmade objects celebrating regional craft traditions, natural dyes, and tactile imperfections.',
    primaryCta: 'Explore Artisan Works',
    secondaryCta: 'Meet the Makers',
    aboutHeading: 'Preserving slow craft in every stitch and glaze',
    aboutBody: 'We work directly with 22 independent workshops practicing wheel-thrown stoneware, handloom weaving, and natural indigo dyeing.',
    itemsSectionType: 'features',
    itemsHeading: 'Craft Disciplines',
    items: [
      { title: 'Wheel-Thrown Stoneware', description: 'High-fired lead-free glazes safe for daily table use.' },
      { title: 'Handloom Textiles', description: 'Plant-dyed cotton and wool throws woven on wooden pit looms.' },
      { title: 'Carved Utility Wood', description: 'Sustainably felled walnut spoons, trays, and bowls.' },
    ],
    stats: [
      { value: '22', label: 'Partner Workshops' },
      { value: '100%', label: 'Handmade in Small Lots' },
      { value: 'Natural', label: 'Botanical Pigments' },
    ],
    faqs: [
      { question: 'Why do handmade ceramic glazes vary slightly?', answer: 'Kiln position and mineral clay speckles make every hand-glazed vessel genuinely one of a kind.' },
      { question: 'Are handloom throws machine washable?', answer: 'Hand wash cold with mild soap or gentle wool cycle and dry flat.' },
    ],
    products: [
      { name: 'Speckled Stoneware Pour-Over Set', price: 64, category: 'Ceramics', description: 'Hand-thrown ceramic coffee dripper and matching carafe in ash glaze.', labels: ['Artisan Made'], specs: '500 ml capacity' },
      { name: 'Natural Indigo Handloom Throw', price: 112, category: 'Textiles', description: 'Soft hand-spun cotton blanket dyed in fermented botanical indigo.', labels: ['Limited Lot'], specs: '140 x 200 cm' },
      { name: 'Hand-Carved Walnut Serving Board', price: 58, category: 'Woodcraft', description: 'Chisel-textured edge serving platter finished in beeswax.', labels: ['One of a Kind'], specs: '42 x 22 cm' },
      { name: 'Woven Seagrass Storage Basket', price: 46, category: 'Basketry', description: 'Tightly coiled natural reed basket with braided handles.', labels: ['Natural Fiber'], specs: '35 cm dia x 30 cm' },
    ],
    contactAddress: '7 Artisan Courtyard',
    contactHours: 'Wed–Sun · 10:30 AM – 6:00 PM',
  },
  {
    id: 'automotive',
    name: 'Automotive Accessories',
    tagline: 'Detailing care, interior organizers, lighting, and fitment specs.',
    defaultPreset: 'dark',
    heroVariant: 'showcase',
    navVariant: 'sticky',
    catalogueVariant: 'featured',
    hasProducts: true,
    heroTitle: 'Precision automotive gear, care, and utility.',
    heroSubtitle: 'All-weather floor liners, ceramic detailing chemistry, and compact roadside tools.',
    primaryCta: 'Browse Gear',
    secondaryCta: 'Fitment & Compatibility',
    aboutHeading: 'Tested in real weather and daily commutes',
    aboutBody: 'From pH-neutral foam wash chemistry to laser-measured trunk liners, our catalog focuses on clean fitment and durable materials.',
    itemsSectionType: 'features',
    itemsHeading: 'Product Standards',
    items: [
      { title: 'Exact Vehicle Fitment', description: 'Clear dimension and connector specs for sedans, SUVs, and EVs.' },
      { title: 'Paint-Safe Detailing', description: 'Silica-infused sealants and plush edgeless microfiber towels.' },
      { title: 'Roadside Readiness', description: 'Compact digital tire inflators and lithium jump starters.' },
    ],
    stats: [
      { value: '150 PSI', label: 'Cordless Inflator' },
      { value: '12 mo', label: 'Ceramic Coat Shield' },
      { value: '1200 GSM', label: 'Drying Microfiber' },
    ],
    faqs: [
      { question: 'Are your ceramic sprays safe on matte finishes and PPF?', answer: 'Yes, our SiO2 topper adds hydrophobic protection without altering satin paint sheen.' },
      { question: 'How do I verify trunk organizer dimensions?', answer: 'Each listing notes exact folded and expanded footprint in centimeters.' },
    ],
    products: [
      { name: 'Cordless Digital Tire Inflator', price: 69, category: 'Roadside', description: 'Auto-shutoff air compressor with braided hose and USB-C charging.', labels: ['Driver Essential'], specs: 'Up to 150 PSI · LED gauge' },
      { name: 'SiO2 Ceramic Sealant Spray', price: 28, category: 'Detailing', description: 'High-gloss hydrophobic paint shield with 6-month durability.', labels: ['Paint Safe'], specs: '500 ml trigger bottle' },
      { name: 'Modular Felt Trunk Organizer', price: 54, category: 'Interior', description: 'Collapsible 3-bay cargo tote with non-slip hook base.', labels: ['Universal Fit'], specs: '58 x 36 x 28 cm' },
      { name: 'Magnetic Dash MagSafe Mount', price: 38, category: 'Electronics', description: 'Machined aluminum vent/dash mount with N52 neodymium ring.', labels: ['Vibration Free'], specs: '360° ball pivot' },
    ],
    contactAddress: '720 Motorway Plaza, Unit 4',
    contactHours: 'Mon–Sat · 9:00 AM – 7:00 PM',
  },
  {
    id: 'retail',
    name: 'General Retail',
    tagline: 'Multi-department showcase, featured picks, store info, and catalogue.',
    defaultPreset: 'modern',
    heroVariant: 'promotional',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Everyday essentials curated under one roof.',
    heroSubtitle: 'Home goods, personal accessories, seasonal finds, and dependable neighborhood service.',
    primaryCta: 'Browse Catalogue',
    secondaryCta: 'Visit Our Store',
    aboutHeading: 'Thoughtful variety without the clutter',
    aboutBody: 'We select durable, well-designed goods across home, lifestyle, and utility categories so every shelf earns its place.',
    itemsSectionType: 'features',
    itemsHeading: 'Departments',
    items: [
      { title: 'Home & Living', description: 'Lighting, glassware, textiles, and practical storage solutions.' },
      { title: 'Carry & Travel', description: 'Daypacks, insulated bottles, and compact travel organizers.' },
      { title: 'Seasonal Picks', description: 'Fresh rotating arrivals selected for the current season.' },
    ],
    stats: [
      { value: '6', label: 'Core Departments' },
      { value: '30 Days', label: 'Easy Exchanges' },
      { value: 'Weekly', label: 'New Arrivals' },
    ],
    faqs: [
      { question: 'What is your exchange policy?', answer: 'Unused items with receipt may be exchanged or returned within 30 days.' },
      { question: 'Do you offer gift receipts?', answer: 'Yes, printed gift receipts and complimentary gift bags are available at checkout.' },
    ],
    products: [
      { name: 'Minimalist Table Desk Lamp', price: 79, category: 'Home', description: 'Warm 2700K dimmable matte steel task lamp with fabric cord.', labels: ['Featured'], specs: 'LED E27 included' },
      { name: 'Waxed Canvas Daypack 20L', price: 98, category: 'Carry', description: 'Weather-resistant daily backpack with padded 16-inch laptop sleeve.', labels: ['Bestseller'], specs: '20 L · Charcoal' },
      { name: 'Double-Wall Glass Tumbler Set', price: 34, category: 'Kitchen', description: 'Set of four hand-blown borosilicate glasses for hot or cold drinks.', labels: ['Set of 4'], specs: '320 ml each' },
      { name: 'Merino Travel Blanket Scarf', price: 65, category: 'Lifestyle', description: 'Generous woven wrap for flights, commutes, and cool evenings.', labels: ['New'], specs: '200 x 70 cm' },
    ],
    contactAddress: '150 Main Street',
    contactHours: 'Mon–Sun · 9:30 AM – 8:00 PM',
  },
  {
    id: 'services',
    name: 'Professional Services',
    tagline: 'Service scopes, transparent pricing tiers, client testimonials, and enquiry form.',
    defaultPreset: 'corporate',
    heroVariant: 'split',
    navVariant: 'standard',
    catalogueVariant: 'list',
    hasProducts: false,
    heroTitle: 'Strategic advisory and execution for growing teams.',
    heroSubtitle: 'Clear project scopes, senior-led delivery, and measurable operational outcomes.',
    primaryCta: 'Explore Services',
    secondaryCta: 'Request Consultation',
    aboutHeading: 'Experienced practitioners without agency overhead',
    aboutBody: 'We partner directly with leadership teams to audit operations, design scalable systems, and deliver projects on fixed timelines.',
    itemsSectionType: 'services',
    itemsHeading: 'Core Practice Areas',
    items: [
      { title: 'Operations & Process Audit', description: 'Comprehensive 3-week diagnostic mapping bottlenecks and cost savings.', meta: 'From $2,400' },
      { title: 'Brand & Digital Architecture', description: 'End-to-end positioning, messaging systems, and web implementation.', meta: 'From $4,800' },
      { title: 'Monthly Advisory Retainer', description: 'Dedicated senior partner access, KPI reviews, and sprint guidance.', meta: '$1,900 / mo' },
    ],
    stats: [
      { value: '94%', label: 'Client Retention' },
      { value: '120+', label: 'Engagements Delivered' },
      { value: '48 hrs', label: 'Proposal Turnaround' },
    ],
    faqs: [
      { question: 'How are engagements structured?', answer: 'Every project begins with a fixed-scope discovery brief, clear milestones, and weekly status check-ins.' },
      { question: 'Do you work with distributed or remote teams?', answer: 'Yes, we collaborate seamlessly across time zones with async documentation and live workshops.' },
    ],
    products: [],
    contactAddress: '400 Harbor Tower, Floor 12',
    contactHours: 'Mon–Fri · 9:00 AM – 6:00 PM',
  },
  {
    id: 'portfolio',
    name: 'Portfolio Websites',
    tagline: 'Personal introduction, selected case studies, skills, experience, and contact.',
    defaultPreset: 'minimal',
    heroVariant: 'minimal',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: false,
    heroTitle: 'Product designer crafting calm, resilient interfaces.',
    heroSubtitle: 'Independent designer and frontend engineer with 7 years building design systems and web tools.',
    primaryCta: 'Selected Work',
    secondaryCta: 'Get in Touch',
    aboutHeading: 'Design clarity grounded in working code',
    aboutBody: 'I bridge product strategy, visual craft, and production TypeScript so teams ship cohesive software without handoff friction.',
    itemsSectionType: 'services',
    itemsHeading: 'Selected Case Studies',
    items: [
      { title: 'LedgerFlow Workspace', description: 'Redesigned multi-currency reconciliation workflows, cutting task time by 38%.', meta: 'Product Design · 2026' },
      { title: 'Kestrel Design System', description: '42 accessible React components, tokens, and documentation site.', meta: 'Design Systems · 2025' },
      { title: 'Northwind Telemetry', description: 'Real-time operational monitoring interface for fleet logistics.', meta: 'UI Engineering · 2025' },
    ],
    stats: [
      { value: '7+ yrs', label: 'Product Experience' },
      { value: '28', label: 'Shipped Launches' },
      { value: 'Q2', label: 'Next Availability' },
    ],
    faqs: [
      { question: 'Are you available for freelance or advisory engagements?', answer: 'Yes, I take on select 4–12 week product design and frontend architecture projects.' },
      { question: 'What tools and stack do you work in?', answer: 'Figma, React, TypeScript, CSS architecture, and accessible component libraries.' },
    ],
    products: [],
    contactAddress: 'Remote · Available Worldwide',
    contactHours: 'Mon–Fri · Replies within 24h',
  },
  {
    id: 'education',
    name: 'Educational Websites',
    tagline: 'Programs & courses, curriculum structure, faculty, and admissions FAQ.',
    defaultPreset: 'corporate',
    heroVariant: 'centered',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Practical, cohort-based learning built for mastery.',
    heroSubtitle: 'Structured curricula, live mentor feedback, and hands-on capstone projects.',
    primaryCta: 'Browse Courses',
    secondaryCta: 'Admissions FAQ',
    aboutHeading: 'Learning by building real projects with mentors',
    aboutBody: 'Our instructors bring active industry experience to small cohorts, combining clear foundational lectures with weekly studio critiques.',
    itemsSectionType: 'services',
    itemsHeading: 'Academic Tracks',
    items: [
      { title: 'Foundations Track', description: '8-week guided introduction with step-by-step lab exercises.', meta: 'Beginner Friendly' },
      { title: 'Applied Studio Cohort', description: 'Weekly live critiques, peer workshops, and portfolio capstones.', meta: '12 Weeks' },
      { title: 'Self-Paced Workshops', description: 'Focused weekend intensives with lifetime workbook access.', meta: 'On-Demand' },
    ],
    stats: [
      { value: '12:1', label: 'Student-to-Mentor Ratio' },
      { value: '91%', label: 'Cohort Completion' },
      { value: '18', label: 'Live Workshops / Term' },
    ],
    faqs: [
      { question: 'Do I receive a certificate upon completion?', answer: 'Yes, graduates who complete the capstone project receive a verified completion certificate.' },
      { question: 'What if I miss a live session?', answer: 'Every lecture is recorded and posted within two hours alongside downloadable notes.' },
    ],
    products: [
      { name: 'UI Architecture & Systems Cohort', price: 390, category: 'Design', description: '8-week live curriculum covering typography, layout grids, and component tokens.', labels: ['Open Enrollment'], specs: 'Starts next month · Live + Recorded' },
      { name: 'Applied TypeScript Workshop', price: 240, category: 'Engineering', description: 'Hands-on patterns for type-safe state machines and APIs.', labels: ['Popular'], specs: '4-week intensive' },
      { name: 'Data Storytelling Essentials', price: 180, category: 'Analytics', description: 'Turn complex datasets into clear visual reports and executive briefs.', labels: ['Beginner'], specs: 'Self-paced + Q&A' },
      { name: 'Editorial Writing Intensive', price: 210, category: 'Communication', description: 'Weekly writing clinics focused on clarity, structure, and voice.', labels: ['Small Cohort'], specs: '6 weeks · Max 15 seats' },
    ],
    contactAddress: '220 Campus Commons, Hall B',
    contactHours: 'Mon–Fri · 8:30 AM – 6:00 PM',
  },
  {
    id: 'custom',
    name: 'Custom Business Websites',
    tagline: 'Flexible blank-friendly architecture adaptable to any organization or idea.',
    defaultPreset: 'modern',
    heroVariant: 'split',
    navVariant: 'standard',
    catalogueVariant: 'grid',
    hasProducts: true,
    heroTitle: 'Build a tailored digital home for your organization.',
    heroSubtitle: 'Modular sections, customizable palettes, and structured pages ready for your exact message.',
    primaryCta: 'Get Started',
    secondaryCta: 'Learn More',
    aboutHeading: 'Designed around your goals, audience, and content',
    aboutBody: 'Customize every heading, section, background layer, animation, and page layout in the visual editor with complete creative control.',
    itemsSectionType: 'features',
    itemsHeading: 'Core Offerings',
    items: [
      { title: 'Tailored Solutions', description: 'Adaptable modules structured cleanly around your primary value proposition.' },
      { title: 'Transparent Communication', description: 'Clear overview of capabilities, timelines, and ways to connect.' },
      { title: 'Responsive Experience', description: 'Readable, fast layout across desktop, tablet, and mobile devices.' },
    ],
    stats: [
      { value: '100%', label: 'Customizable Layout' },
      { value: 'Multi-Page', label: 'Structured Navigation' },
      { value: 'Clean', label: 'Exportable Code' },
    ],
    faqs: [
      { question: 'How can visitors get in touch?', answer: 'Use the contact section below or reach out directly via phone or email during office hours.' },
      { question: 'Can I add more pages or products later?', answer: 'Yes, add pages, sections, and catalogue items anytime inside the editor.' },
    ],
    products: [
      { name: 'Starter Package', price: 99, category: 'Offerings', description: 'Essential offering package tailored for first-time clients.', labels: ['Popular'], specs: 'Standard scope' },
      { name: 'Complete Studio Package', price: 249, category: 'Offerings', description: 'Comprehensive multi-part solution with dedicated follow-up.', labels: ['Featured'], specs: 'Extended scope' },
    ],
    contactAddress: '100 Studio Avenue, Suite 10',
    contactHours: 'Mon–Fri · 9:00 AM – 6:00 PM',
  },
];

export function getCategoryTemplate(id: BusinessCategoryId): CategoryTemplateDefinition {
  return BUSINESS_CATEGORIES.find((c) => c.id === id) ?? BUSINESS_CATEGORIES[BUSINESS_CATEGORIES.length - 1];
}

export const STARTING_DESIGNS: {
  id: StartingDesignVariant;
  name: string;
  description: string;
}[] = [
  {
    id: 'editorial',
    name: 'Editorial Showcase',
    description: 'Balanced storytelling hero, generous spacing, featured highlights, and curated catalogue.',
  },
  {
    id: 'showcase',
    name: 'Modern Grid & Product First',
    description: 'Sticky header, conversion-focused showcase hero, immediate product/service grid, and stats.',
  },
  {
    id: 'classic',
    name: 'Classic Multi-Section Brand',
    description: 'Centered brand statement, structured about & FAQ rhythm, testimonials, and contact footer.',
  },
];

export function createDefaultSectionStyles(paddingY = '72px'): WebsiteSection['styles'] {
  return {
    paddingTop: paddingY,
    paddingBottom: paddingY,
    paddingLeft: '24px',
    paddingRight: '24px',
    marginTop: '0px',
    marginBottom: '0px',
    width: '100%',
    maxWidth: '100%',
    textAlign: 'left',
  };
}

export function createSectionByType(
  type: SectionType,
  options?: {
    variant?: string;
    businessName?: string;
    categoryTemplate?: CategoryTemplateDefinition;
    heroImage?: string;
    secondaryImage?: string;
  }
): WebsiteSection {
  const cat = options?.categoryTemplate ?? BUSINESS_CATEGORIES[BUSINESS_CATEGORIES.length - 1];
  const businessName = options?.businessName ?? 'Studio Brand';
  const styles = createDefaultSectionStyles(type === 'hero' ? '84px' : '64px');

  switch (type) {
    case 'hero':
      return {
        id: createId('sec'),
        type: 'hero',
        variant: options?.variant ?? cat.heroVariant,
        name: 'Hero Section',
        visible: true,
        locked: false,
        content: {
          badge: cat.name,
          heading: cat.heroTitle,
          subheading: cat.heroSubtitle,
          primaryCtaLabel: cat.primaryCta,
          primaryCtaHref: cat.hasProducts ? '#products' : '#contact',
          secondaryCtaLabel: cat.secondaryCta,
          secondaryCtaHref: '#about',
          image: options?.heroImage,
          imageAlt: `${businessName} showcase visual`,
        },
        styles,
        elementOverrides: {},
        blocks: [],
      };
    case 'about':
      return {
        id: createId('sec'),
        type: 'about',
        variant: options?.variant ?? 'split',
        name: 'About Section',
        visible: true,
        locked: false,
        content: {
          heading: cat.aboutHeading,
          body: cat.aboutBody,
          primaryCtaLabel: 'Our Story',
          primaryCtaHref: '#contact',
          image: options?.secondaryImage ?? options?.heroImage,
          imageAlt: `About ${businessName}`,
        },
        styles,
        elementOverrides: {},
        blocks: [],
      };
    case 'features':
      return {
        id: createId('sec'),
        type: 'features',
        variant: options?.variant ?? 'cards',
        name: 'Features Section',
        visible: true,
        locked: false,
        content: {
          heading: cat.itemsHeading,
          subheading: `What sets ${businessName} apart.`,
          items: cat.items.map((it) => ({
            id: createId('item'),
            title: it.title,
            description: it.description,
            meta: it.meta,
          })),
        },
        styles,
        elementOverrides: {},
        blocks: [],
      };
    case 'services':
      return {
        id: createId('sec'),
        type: 'services',
        variant: options?.variant ?? 'list',
        name: 'Services Section',
        visible: true,
        locked: false,
        content: {
          heading: cat.itemsHeading,
          subheading: `Structured offerings from ${businessName}.`,
          items: cat.items.map((it) => ({
            id: createId('item'),
            title: it.title,
            description: it.description,
            meta: it.meta,
          })),
        },
        styles,
        elementOverrides: {},
        blocks: [],
      };
    case 'products':
      return {
        id: createId('sec'),
        type: 'products',
        variant: options?.variant ?? cat.catalogueVariant,
        name: 'Product Catalogue',
        visible: true,
        locked: false,
        content: {
          heading: cat.hasProducts ? 'Featured Catalogue' : 'Offerings & Packages',
          subheading: 'Browse specifications, pricing, and availability. Changes in Product Manager sync live.',
          catalogueLimit: 12,
          catalogueCategoryFilter: 'all',
        },
        styles,
        elementOverrides: {},
        blocks: [],
      };
    case 'testimonials':
      return {
        id: createId('sec'),
        type: 'testimonials',
        variant: options?.variant ?? 'grid',
        name: 'Testimonials',
        visible: true,
        locked: false,
        content: {
          heading: 'Client Feedback',
          subheading: 'Verified reviews from recent customers and partners.',
          items: [
            {
              id: createId('test'),
              title: 'Elena Navarro',
              subtitle: 'Returning Customer',
              description: `Working with ${businessName} made the entire process effortless. Attention to detail and clear communication stood out immediately.`,
            },
            {
              id: createId('test'),
              title: 'Marcus Chen',
              subtitle: 'Operations Lead',
              description: `Consistent quality from the very first interaction. Every specification matched exactly what was promised.`,
            },
          ],
        },
        styles,
        elementOverrides: {},
        blocks: [],
      };
    case 'team':
      return {
        id: createId('sec'),
        type: 'team',
        variant: options?.variant ?? 'grid',
        name: 'Team Section',
        visible: true,
        locked: false,
        content: {
          heading: 'People Behind the Work',
          subheading: `Meet the specialists leading ${businessName}.`,
          items: [
            { id: createId('tm'), title: 'Aarav Kulkarni', subtitle: 'Founder & Lead', description: 'Oversees quality standards, studio operations, and customer partnerships.' },
            { id: createId('tm'), title: 'Clara Lindqvist', subtitle: 'Head of Craft', description: 'Leads material sourcing, specifications, and visual direction.' },
            { id: createId('tm'), title: 'David Okafor', subtitle: 'Client Experience', description: 'Manages appointments, custom enquiries, and post-delivery care.' },
          ],
        },
        styles,
        elementOverrides: {},
        blocks: [],
      };
    case 'stats':
      return {
        id: createId('sec'),
        type: 'stats',
        variant: options?.variant ?? 'row',
        name: 'Statistics',
        visible: true,
        locked: false,
        content: {
          heading: 'Key Numbers',
          stats: cat.stats.map((s) => ({ id: createId('stat'), value: s.value, label: s.label })),
        },
        styles: createDefaultSectionStyles('48px'),
        elementOverrides: {},
        blocks: [],
      };
    case 'faq':
      return {
        id: createId('sec'),
        type: 'faq',
        variant: options?.variant ?? 'accordion',
        name: 'FAQ Section',
        visible: true,
        locked: false,
        content: {
          heading: 'Frequently Asked Questions',
          subheading: 'Clear answers before you visit or enquire.',
          faqs: cat.faqs.map((f) => ({ id: createId('faq'), question: f.question, answer: f.answer })),
        },
        styles,
        elementOverrides: {},
        blocks: [],
      };
    case 'contact':
      return {
        id: createId('sec'),
        type: 'contact',
        variant: options?.variant ?? 'split',
        name: 'Contact & Hours',
        visible: true,
        locked: false,
        content: {
          heading: `Connect with ${businessName}`,
          subheading: 'Send an enquiry or visit during business hours.',
          email: `hello@${slugify(businessName)}.example`,
          phone: '+1 (555) 234-8910',
          address: cat.contactAddress,
          hours: cat.contactHours,
          formSubmitLabel: 'Send Enquiry',
        },
        styles,
        elementOverrides: {},
        blocks: [],
      };
    case 'newsletter':
      return {
        id: createId('sec'),
        type: 'newsletter',
        variant: options?.variant ?? 'bar',
        name: 'Newsletter',
        visible: true,
        locked: false,
        content: {
          heading: 'Stay informed on seasonal releases',
          subheading: 'Occasional dispatches on new arrivals, hours, and events. Unsubscribe anytime.',
          primaryCtaLabel: 'Subscribe',
        },
        styles: createDefaultSectionStyles('56px'),
        elementOverrides: {},
        blocks: [],
      };
    case 'cta':
      return {
        id: createId('sec'),
        type: 'cta',
        variant: options?.variant ?? 'centered',
        name: 'Call to Action',
        visible: true,
        locked: false,
        content: {
          heading: `Ready to explore ${businessName}?`,
          subheading: 'Reach out to our team or browse our latest offerings.',
          primaryCtaLabel: cat.primaryCta,
          primaryCtaHref: '#contact',
        },
        styles: createDefaultSectionStyles('64px'),
        elementOverrides: {},
        blocks: [],
      };
    case 'gallery':
      return {
        id: createId('sec'),
        type: 'gallery',
        variant: options?.variant ?? 'grid',
        name: 'Gallery',
        visible: true,
        locked: false,
        content: {
          heading: 'Visual Gallery',
          subheading: `Inside ${businessName}.`,
          galleryImages: [
            { id: createId('gal'), src: options?.heroImage ?? '', alt: `${businessName} studio view`, caption: 'Primary Showcase' },
            { id: createId('gal'), src: options?.secondaryImage ?? options?.heroImage ?? '', alt: `${businessName} detail view`, caption: 'Craft & Materials' },
          ],
        },
        styles,
        elementOverrides: {},
        blocks: [],
      };
    case 'container':
    default:
      return {
        id: createId('sec'),
        type: 'container',
        variant: 'flex',
        name: 'Custom Container Section',
        visible: true,
        locked: false,
        content: {
          heading: 'Custom Layout Section',
          subheading: 'Add, group, resize, and style individual components inside this container.',
        },
        styles,
        elementOverrides: {},
        blocks: [],
      };
  }
}

export function createCustomBlock(type: CustomBlockType, accentColor = '#7C3AED'): CustomBlock {
  const id = createId('blk');
  switch (type) {
    case 'button':
      return {
        id,
        type,
        name: 'Action Button',
        content: { label: 'Explore More', href: '#contact' },
        styles: {
          display: 'inline-flex',
          paddingTop: '12px',
          paddingBottom: '12px',
          paddingLeft: '24px',
          paddingRight: '24px',
          backgroundColor: accentColor,
          color: '#FFFFFF',
          borderRadius: '8px',
          fontWeight: '600',
          fontSize: '14px',
        },
      };
    case 'card':
      return {
        id,
        type,
        name: 'Content Card',
        content: {
          text: 'Structured Card Title',
          subtext: 'Concise supporting description that explains the key benefit or detail clearly.',
          label: 'Learn more',
        },
        styles: {
          paddingTop: '24px',
          paddingBottom: '24px',
          paddingLeft: '24px',
          paddingRight: '24px',
          borderRadius: '12px',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: '#E4E4E7',
          width: '100%',
        },
      };
    case 'text':
      return {
        id,
        type,
        name: 'Text Block',
        content: {
          text: 'Editable text block — click to customize typography, alignment, spacing, and motion.',
        },
        styles: {
          fontSize: '16px',
          lineHeight: '1.6',
          width: '100%',
        },
      };
    case 'image':
      return {
        id,
        type,
        name: 'Image Block',
        content: {
          src: generateStarterArtwork({
            title: 'Custom Media Frame',
            subtitle: 'Upload or select from Media Library',
            bgStart: '#F4F4F5',
            bgEnd: '#E4E4E7',
            accent: accentColor,
            ink: '#18181B',
            motif: 'frame',
          }),
          alt: 'Custom uploaded image',
        },
        styles: {
          width: '100%',
          height: '260px',
          borderRadius: '10px',
        },
      };
    case 'icon':
      return {
        id,
        type,
        name: 'Icon Badge',
        content: { iconName: 'Sparkles', text: 'Key Highlight' },
        styles: {
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          paddingTop: '10px',
          paddingBottom: '10px',
          paddingLeft: '14px',
          paddingRight: '14px',
          borderRadius: '8px',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: '#E4E4E7',
        },
      };
    case 'divider':
      return {
        id,
        type,
        name: 'Divider Rule',
        content: {},
        styles: {
          width: '100%',
          height: '1px',
          marginTop: '16px',
          marginBottom: '16px',
          backgroundColor: '#D4D4D8',
        },
      };
    case 'container':
      return {
        id,
        type,
        name: 'Flex Container',
        children: [
          {
            id: createId('blk'),
            type: 'text',
            name: 'Container Heading',
            content: { text: 'Grouped Container Element' },
            styles: { fontWeight: '600', fontSize: '18px' },
          },
          {
            id: createId('blk'),
            type: 'button',
            name: 'Container Button',
            content: { label: 'Action', href: '#' },
            styles: {
              display: 'inline-flex',
              paddingTop: '10px',
              paddingBottom: '10px',
              paddingLeft: '18px',
              paddingRight: '18px',
              backgroundColor: accentColor,
              color: '#FFFFFF',
              borderRadius: '6px',
              fontSize: '14px',
            },
          },
        ],
        content: {},
        styles: {
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          paddingTop: '20px',
          paddingBottom: '20px',
          paddingLeft: '20px',
          paddingRight: '20px',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: '#E4E4E7',
          borderRadius: '10px',
          width: '100%',
        },
      };
    case 'form':
      return {
        id,
        type,
        name: 'Enquiry Form',
        content: {
          text: 'Quick Enquiry',
          formFields: [
            { id: 'name', label: 'Your Name', type: 'text', required: true },
            { id: 'email', label: 'Email Address', type: 'email', required: true },
            { id: 'message', label: 'Message', type: 'textarea', required: true },
          ],
          formSubmitLabel: 'Submit Message',
        },
        styles: {
          paddingTop: '24px',
          paddingBottom: '24px',
          paddingLeft: '24px',
          paddingRight: '24px',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: '#E4E4E7',
          borderRadius: '12px',
          width: '100%',
        },
      };
    case 'badge':
      return {
        id,
        type,
        name: 'Status Badge',
        content: { label: 'Featured Highlight', badgeTone: 'accent' },
        styles: {
          display: 'inline-flex',
          paddingTop: '4px',
          paddingBottom: '4px',
          paddingLeft: '12px',
          paddingRight: '12px',
          borderRadius: '999px',
          fontSize: '12px',
          fontWeight: '600',
        },
      };
    case 'info-panel':
      return {
        id,
        type,
        name: 'Information Panel',
        content: {
          text: 'Important Notice',
          subtext: 'Use information panels to highlight opening hours, policies, or technical notes clearly.',
        },
        styles: {
          paddingTop: '16px',
          paddingBottom: '16px',
          paddingLeft: '20px',
          paddingRight: '20px',
          borderRadius: '10px',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: accentColor,
          width: '100%',
        },
      };
  }
}

export function createNewProject(params: {
  name: string;
  category: BusinessCategoryId;
  startingDesign: StartingDesignVariant;
  presetId?: DesignPresetId;
}): WebsiteProject {
  const cat = getCategoryTemplate(params.category);
  const preset = getPresetById(params.presetId ?? cat.defaultPreset);
  const now = new Date().toISOString();
  const businessName = params.name.trim() || cat.name;

  const heroImage = generateStarterArtwork({
    title: businessName,
    subtitle: cat.name,
    bgStart: preset.colors.surface,
    bgEnd: preset.colors.border,
    accent: preset.colors.accent,
    ink: preset.colors.text,
    motif:
      params.startingDesign === 'editorial'
        ? 'arch'
        : params.startingDesign === 'showcase'
        ? 'grid'
        : 'editorial',
  });

  const secondaryImage = generateStarterArtwork({
    title: cat.aboutHeading.slice(0, 34),
    subtitle: 'Craft & Detail',
    bgStart: preset.colors.background,
    bgEnd: preset.colors.surface,
    accent: preset.colors.primary,
    ink: preset.colors.text,
    motif: 'frame',
  });

  const products: ProductItem[] = cat.products.map((p, idx) => ({
    id: createId('prod'),
    name: p.name,
    description: p.description,
    price: p.price,
    currency: '$',
    category: p.category,
    labels: p.labels,
    featured: idx < 2,
    visible: true,
    image: generateProductArtwork({
      name: p.name,
      category: p.category,
      surface: preset.colors.surface,
      accent: preset.colors.accent,
      ink: preset.colors.text,
      index: idx,
    }),
    order: idx,
    specs: p.specs,
  }));

  // Starting design differences
  const heroVariant: HeroVariant =
    params.startingDesign === 'editorial'
      ? cat.heroVariant
      : params.startingDesign === 'showcase'
      ? 'showcase'
      : 'centered';

  const navVariant: NavVariant =
    params.startingDesign === 'showcase' ? 'sticky' : cat.navVariant;

  const catalogueVariant: ProductCatalogueVariant =
    params.startingDesign === 'showcase' ? 'featured' : cat.catalogueVariant;

  const homeSections: WebsiteSection[] = [
    createSectionByType('hero', {
      variant: heroVariant,
      businessName,
      categoryTemplate: cat,
      heroImage,
      secondaryImage,
    }),
  ];

  if (params.startingDesign === 'showcase') {
    if (cat.hasProducts) {
      homeSections.push(
        createSectionByType('products', { variant: catalogueVariant, businessName, categoryTemplate: cat })
      );
    }
    homeSections.push(
      createSectionByType('stats', { businessName, categoryTemplate: cat }),
      createSectionByType(cat.itemsSectionType, { businessName, categoryTemplate: cat }),
      createSectionByType('contact', { businessName, categoryTemplate: cat })
    );
  } else if (params.startingDesign === 'classic') {
    homeSections.push(
      createSectionByType('about', { businessName, categoryTemplate: cat, heroImage, secondaryImage }),
      createSectionByType(cat.itemsSectionType, { businessName, categoryTemplate: cat }),
      ...(cat.hasProducts
        ? [createSectionByType('products', { variant: catalogueVariant, businessName, categoryTemplate: cat })]
        : []),
      createSectionByType('testimonials', { businessName, categoryTemplate: cat }),
      createSectionByType('faq', { businessName, categoryTemplate: cat }),
      createSectionByType('contact', { businessName, categoryTemplate: cat })
    );
  } else {
    // editorial default
    homeSections.push(
      createSectionByType(cat.itemsSectionType, { businessName, categoryTemplate: cat }),
      ...(cat.hasProducts
        ? [createSectionByType('products', { variant: catalogueVariant, businessName, categoryTemplate: cat })]
        : []),
      createSectionByType('about', { businessName, categoryTemplate: cat, heroImage, secondaryImage }),
      createSectionByType('stats', { businessName, categoryTemplate: cat }),
      createSectionByType('contact', { businessName, categoryTemplate: cat })
    );
  }

  const aboutPage: WebsitePage = {
    id: createId('pg'),
    title: 'About',
    slug: 'about',
    pageType: 'about',
    isHome: false,
    visibleInNav: true,
    sections: [
      createSectionByType('about', { businessName, categoryTemplate: cat, heroImage, secondaryImage }),
      createSectionByType('stats', { businessName, categoryTemplate: cat }),
      createSectionByType('team', { businessName, categoryTemplate: cat }),
    ],
  };

  const secondaryPage: WebsitePage = cat.hasProducts
    ? {
        id: createId('pg'),
        title: 'Products',
        slug: 'products',
        pageType: 'products',
        isHome: false,
        visibleInNav: true,
        sections: [
          createSectionByType('products', {
            variant: catalogueVariant,
            businessName,
            categoryTemplate: cat,
          }),
          createSectionByType('faq', { businessName, categoryTemplate: cat }),
        ],
      }
    : {
        id: createId('pg'),
        title: 'Services',
        slug: 'services',
        pageType: 'services',
        isHome: false,
        visibleInNav: true,
        sections: [
          createSectionByType('services', { businessName, categoryTemplate: cat }),
          createSectionByType('testimonials', { businessName, categoryTemplate: cat }),
          createSectionByType('faq', { businessName, categoryTemplate: cat }),
        ],
      };

  const contactPage: WebsitePage = {
    id: createId('pg'),
    title: 'Contact',
    slug: 'contact',
    pageType: 'contact',
    isHome: false,
    visibleInNav: true,
    sections: [
      createSectionByType('contact', { businessName, categoryTemplate: cat }),
      createSectionByType('faq', { businessName, categoryTemplate: cat }),
    ],
  };

  const homePage: WebsitePage = {
    id: createId('pg'),
    title: 'Home',
    slug: 'index',
    pageType: 'home',
    isHome: true,
    visibleInNav: true,
    sections: homeSections,
  };

  return {
    schemaVersion: 1,
    id: createId('proj'),
    name: businessName,
    category: params.category,
    startingDesign: params.startingDesign,
    status: 'draft',
    createdAt: now,
    updatedAt: now,
    theme: {
      presetId: preset.id,
      mode: preset.mode,
      colors: { ...preset.colors },
      typography: { ...preset.typography },
      siteBackground: {
        layers: [
          {
            id: createId('bg'),
            type: 'solid',
            name: 'Base Canvas',
            visible: true,
            opacity: 1,
            blendMode: 'normal',
            color: preset.colors.background,
          },
        ],
      },
    },
    navigation: {
      variant: navVariant,
      logoText: businessName,
      ctaLabel: cat.primaryCta,
      ctaHref: '#contact',
      showCta: true,
      styles: {},
    },
    footer: {
      variant: 'multi-column',
      brandDescription: cat.heroSubtitle,
      copyright: `© ${new Date().getFullYear()} ${businessName}. All rights reserved.`,
      email: `hello@${slugify(businessName)}.example`,
      phone: '+1 (555) 234-8910',
      address: cat.contactAddress,
      columns: [
        {
          id: createId('col'),
          title: 'Explore',
          links: [
            { id: createId('lnk'), label: 'Home', href: '#home' },
            { id: createId('lnk'), label: 'About', href: '#about' },
            { id: createId('lnk'), label: cat.hasProducts ? 'Products' : 'Services', href: '#products' },
          ],
        },
        {
          id: createId('col'),
          title: 'Support',
          links: [
            { id: createId('lnk'), label: 'FAQ', href: '#faq' },
            { id: createId('lnk'), label: 'Contact', href: '#contact' },
          ],
        },
      ],
      socialLinks: [
        { id: createId('soc'), platform: 'Instagram', url: 'https://instagram.com' },
        { id: createId('soc'), platform: 'LinkedIn', url: 'https://linkedin.com' },
      ],
      styles: {},
    },
    pages: [homePage, aboutPage, secondaryPage, contactPage],
    products,
    mediaLibrary: [
      {
        id: createId('med'),
        name: `${businessName} Hero Visual`,
        dataUrl: heroImage,
        mimeType: 'image/svg+xml',
        category: 'starter',
        createdAt: now,
      },
      {
        id: createId('med'),
        name: `${businessName} Studio Detail`,
        dataUrl: secondaryImage,
        mimeType: 'image/svg+xml',
        category: 'starter',
        createdAt: now,
      },
    ],
    savedPalettes: [
      {
        id: createId('pal'),
        name: `${preset.name} Default`,
        colors: [
          preset.colors.background,
          preset.colors.surface,
          preset.colors.primary,
          preset.colors.accent,
          preset.colors.text,
        ],
        createdAt: now,
      },
    ],
    timelines: [
      {
        id: createId('tl'),
        name: 'Page Entrance Sequence',
        steps: [],
      },
    ],
    shareSettings: {
      publicUrl: '',
    },
  };
}

export function createBlankPage(title: string, pageType: PageType, project: WebsiteProject): WebsitePage {
  const cat = getCategoryTemplate(project.category);
  const heroImg = project.mediaLibrary[0]?.dataUrl;
  const secImg = project.mediaLibrary[1]?.dataUrl;
  let sections: WebsiteSection[] = [];
  if (pageType === 'about') {
    sections = [createSectionByType('about', { businessName: project.name, categoryTemplate: cat, heroImage: heroImg, secondaryImage: secImg })];
  } else if (pageType === 'products') {
    sections = [createSectionByType('products', { businessName: project.name, categoryTemplate: cat })];
  } else if (pageType === 'services') {
    sections = [createSectionByType('services', { businessName: project.name, categoryTemplate: cat })];
  } else if (pageType === 'contact') {
    sections = [createSectionByType('contact', { businessName: project.name, categoryTemplate: cat })];
  } else if (pageType === 'gallery') {
    sections = [createSectionByType('gallery', { businessName: project.name, categoryTemplate: cat, heroImage: heroImg, secondaryImage: secImg })];
  } else if (pageType === 'faq') {
    sections = [createSectionByType('faq', { businessName: project.name, categoryTemplate: cat })];
  } else {
    sections = [createSectionByType('hero', { businessName: project.name, categoryTemplate: cat, heroImage: heroImg })];
  }

  return {
    id: createId('pg'),
    title: title.trim() || 'New Page',
    slug: slugify(title || 'new-page'),
    pageType,
    isHome: false,
    visibleInNav: true,
    sections,
  };
}
