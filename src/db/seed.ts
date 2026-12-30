export const seedBanners = [
  {
    placement: 'home', title: 'The dough is done. Start with the filling.',
    body: 'Samosa leaves, konafah and roasted kunafa dough, prepared and packed by Wellness Foods for kitchens, distributors and importers.',
    image: '/uploads/kunafa-pack.png', imageAlt: 'Orenza Roasted Kunafa Dough, 5 kg pack', ctaLabel: 'See the range', ctaHref: '/products',
  },
  {
    placement: 'story', title: 'The slow part of samosa and kunafa happens before you start cooking.',
    body: 'Even sheets and fine strands take practice and hours. Orenza is how Wellness Foods takes that work off your kitchen, one pack at a time.',
    image: '/uploads/kunafa-dish.jpg', imageAlt: 'Golden baked kunafa topped with chopped pistachios', ctaLabel: 'About Orenza', ctaHref: '/about',
  },
  {
    placement: 'enquiry', title: 'Tell us what you need. We will reply on WhatsApp.',
    body: 'Send the product, the quantity and where it is going.',
    image: '', imageAlt: '', ctaLabel: 'Enquire on WhatsApp', ctaHref: 'whatsapp',
  },
  {
    placement: 'about', title: 'A dough brand, made by Wellness Foods',
    body: 'We make the base. Your kitchen makes the dish.',
    image: '/uploads/konafah-scene.jpg', imageAlt: 'Three trays of Orenza Frozen Konafah Dough on marble with pistachios and wheat', ctaLabel: '', ctaHref: '',
  },
  {
    placement: 'export', title: 'Importing or distributing?',
    body: 'Orenza is sold by enquiry. Message us with your market, the products you want and the volumes you expect, and we will talk through packing, documents and dispatch.',
    image: '', imageAlt: '', ctaLabel: 'Start an enquiry', ctaHref: 'whatsapp',
  },
  {
    placement: 'products', title: 'The Orenza range',
    body: 'Pack details and prep notes for every product. To ask about supply, message us from any of them.',
    image: '', imageAlt: '', ctaLabel: '', ctaHref: '',
  },
  {
    placement: 'contact', title: 'Talk to us',
    body: 'WhatsApp is the quickest way to reach the team. Tell us the product, the quantity and the destination.',
    image: '/uploads/konafah-pack.png', imageAlt: 'Orenza Frozen Konafah Dough, 500 g tray', ctaLabel: '', ctaHref: '',
  },
]

export const seedProducts = [
  {
    name: 'Frozen Samosa Leaves', category: 'Frozen', packSize: '500 g',
    summary: 'Thin, even pastry sheets for folding samosas and other filled snacks.',
    specs: 'Format: Stacked sheets\nStorage: Keep frozen\nAllergens: Contains wheat (gluten). See pack for the full list',
    prepNotes: 'Thaw in the closed pack until the sheets bend without cracking.\nPeel off one sheet at a time and keep the rest under a damp cloth.\nFill, fold and seal the edge with a little flour paste.\nFry or bake until crisp and golden.',
    image: '/uploads/samosa-pack.png', imageAlt: 'Orenza Frozen Samosa Leaves, 500 g pack',
  },
  {
    name: 'Frozen Konafah Dough', category: 'Frozen', packSize: '500 g',
    summary: 'Fine shredded dough for cheese konafah, cream-filled trays and rolled pastries.',
    specs: 'Format: Shredded strands in a tray\nStorage: Keep frozen\nAllergens: Contains wheat (gluten). See pack for the full list',
    prepNotes: 'Thaw in the closed tray, then loosen the strands by hand.\nCoat evenly with melted butter or ghee.\nPress into a tray, add the filling and cover with more dough.\nBake until deep golden, then pour over syrup while hot.',
    image: '/uploads/konafah-pack.png', imageAlt: 'Orenza Frozen Konafah Dough, 500 g tray',
  },
  {
    name: 'Roasted Kunafa Dough', category: 'Roasted', packSize: '5 kg',
    summary: 'Kunafa strands already roasted, in a catering pack for dessert kitchens and chocolate makers.',
    specs: 'Format: Loose roasted strands\nOrigin: Product of India\nAllergens: Contains wheat (gluten). See pack for the full list',
    prepNotes: 'Use straight from the pack where the recipe calls for roasted strands.\nFold through pistachio cream or chocolate, or layer over a set dessert.\nClose the pack tightly after opening to keep the strands crisp.',
    image: '/uploads/kunafa-pack.png', imageAlt: 'Orenza Roasted Kunafa Dough, 5 kg pack',
  },
]

export const seedRangeSlide = {
  placement: 'home', title: 'Two from the freezer. One already roasted.',
  body: 'Samosa leaves and konafah dough in 500\u00a0g packs, and roasted kunafa dough in 5\u00a0kg. Tell us which you need and where it is going.',
  image: '/uploads/range.png', imageAlt: 'The Orenza range: Frozen Samosa Leaves, Frozen Konafah Dough and Roasted Kunafa Dough', ctaLabel: 'See the range', ctaHref: '/products',
}

export const seedSlides = [
  {
    placement: 'home', title: 'Fine strands for a golden konafah.',
    body: 'Frozen Konafah Dough in a 500 g tray, ready to butter, fill and bake.',
    image: '/uploads/hero-konafah.jpg', imageAlt: 'Three trays of Orenza Frozen Konafah Dough with pistachios and wheat', ctaLabel: 'See the range', ctaHref: '/products',
  },
  {
    placement: 'home', title: 'Even sheets, folded faster.',
    body: 'Frozen Samosa Leaves in a 500 g pack, for samosas and filled snacks.',
    image: '/uploads/hero-samosa.jpg', imageAlt: 'Orenza Frozen Samosa Leaves, 500 g pack', ctaLabel: 'See the range', ctaHref: '/products',
  },
]

/** Plainer wording, applied only where the earlier text was never edited. */
export const copyEdits: [column: 'title' | 'body' | 'ctaLabel', from: string, to: string][] = [
  ['body', 'Samosa leaves, konafah and roasted kunafa dough, prepared and packed by Wellness Foods for kitchens, distributors and importers.',
    'Frozen samosa leaves, frozen konafah dough and roasted kunafa dough. Packed by Wellness Foods for kitchens, distributors and importers.'],
  ['title', 'Two from the freezer. One already roasted.', 'Three products, two pack sizes'],
  ['body', seedRangeSlide.body, 'Samosa leaves and konafah dough come frozen in 500\u00a0g packs. Roasted kunafa dough comes in 5\u00a0kg.'],
  ['ctaLabel', 'See the range', 'View products'],
  ['title', 'Fine strands for a golden konafah.', 'Frozen Konafah Dough, 500\u00a0g'],
  ['title', 'Even sheets, folded faster.', 'Frozen Samosa Leaves, 500\u00a0g'],
  ['title', 'The slow part of samosa and kunafa happens before you start cooking.', 'Skip the rolling and shredding'],
  ['body', 'Even sheets and fine strands take practice and hours. Orenza is how Wellness Foods takes that work off your kitchen, one pack at a time.',
    'Samosa sheets have to be thin and even. Konafah has to be spun into fine strands. We do that part, so your kitchen can go straight to filling and baking.'],
  ['ctaLabel', 'About Orenza', 'About us'],
  ['body', 'Send the product, the quantity and where it is going.', 'Send the product, quantity and destination.'],
  ['title', 'A dough brand, made by Wellness Foods', 'Orenza is made by Wellness Foods'],
  ['body', 'We make the base. Your kitchen makes the dish.', 'We make samosa leaves, konafah dough and roasted kunafa dough.'],
  ['body', 'Orenza is sold by enquiry. Message us with your market, the products you want and the volumes you expect, and we will talk through packing, documents and dispatch.',
    'Message us with the country, the products and the volume. We will reply about packing, documents and dispatch.'],
  ['title', 'The Orenza range', 'Products'],
  ['body', 'Pack details and prep notes for every product. To ask about supply, message us from any of them.', 'Pack sizes, storage and prep notes. Use the WhatsApp button on a product to ask about supply.'],
  ['title', 'Talk to us', 'Contact'],
  ['body', 'WhatsApp is the quickest way to reach the team. Tell us the product, the quantity and the destination.', 'WhatsApp is the quickest way to reach us. Include the product, quantity and destination.'],
]
