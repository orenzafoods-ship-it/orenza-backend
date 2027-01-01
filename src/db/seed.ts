import { Banner, Product, Settings } from './models.ts'

/** Starting content. Ids are fixed because product addresses on the site end in them. */
const banners = [
  {
    _id: 1, placement: 'home', order: 0, visible: true,
    title: 'The dough is done. Start with the filling.',
    body: 'Frozen samosa leaves, frozen konafah dough and roasted kunafa dough. Packed by Wellness Foods for kitchens, distributors and importers.',
    desktopImage: '/uploads/kunafa-pack.png', mobileImage: '',
    imageAlt: 'Orenza Roasted Kunafa Dough, 5 kg pack',
    ctaLabel: 'View products', ctaHref: '/products',
  },
  {
    _id: 2, placement: 'story', order: 1, visible: true,
    title: 'Skip the rolling and shredding',
    body: 'Samosa sheets have to be thin and even. Konafah has to be spun into fine strands. We do that part, so your kitchen can go straight to filling and baking.',
    desktopImage: '/uploads/kunafa-dish.jpg', mobileImage: '',
    imageAlt: 'Golden baked kunafa topped with chopped pistachios',
    ctaLabel: 'About us', ctaHref: '/about',
  },
  {
    _id: 3, placement: 'enquiry', order: 2, visible: true,
    title: 'Tell us what you need. We will reply on WhatsApp.',
    body: 'Send the product, quantity and destination.',
    desktopImage: '/uploads/range.png', mobileImage: '',
    imageAlt: 'The Orenza range: Frozen Samosa Leaves, Frozen Konafah Dough and Roasted Kunafa Dough',
    ctaLabel: 'Enquire on WhatsApp', ctaHref: 'whatsapp',
  },
  {
    _id: 4, placement: 'about', order: 3, visible: true,
    title: 'Orenza is made by Wellness Foods',
    body: 'We make samosa leaves, konafah dough and roasted kunafa dough.',
    desktopImage: '/uploads/konafah-scene.jpg', mobileImage: '',
    imageAlt: 'Three trays of Orenza Frozen Konafah Dough on marble with pistachios and wheat',
    ctaLabel: '', ctaHref: '',
  },
  {
    _id: 5, placement: 'export', order: 4, visible: true,
    title: 'Importing or distributing?',
    body: 'Message us with the country, the products and the volume. We will reply about packing, documents and dispatch.',
    desktopImage: '/uploads/kunafa-dish.jpg', mobileImage: '',
    imageAlt: 'Golden baked kunafa topped with chopped pistachios',
    ctaLabel: 'Start an enquiry', ctaHref: 'whatsapp',
  },
  {
    _id: 6, placement: 'products', order: 5, visible: true,
    title: 'Products',
    body: 'Pack sizes, storage and prep notes. Use the WhatsApp button on a product to ask about supply.',
    desktopImage: '', mobileImage: '',
    imageAlt: '',
    ctaLabel: '', ctaHref: '',
  },
  {
    _id: 7, placement: 'contact', order: 6, visible: true,
    title: 'Contact',
    body: 'WhatsApp is the quickest way to reach us. Include the product, quantity and destination.',
    desktopImage: '/uploads/konafah-pack.png', mobileImage: '',
    imageAlt: 'Orenza Frozen Konafah Dough, 500 g tray',
    ctaLabel: '', ctaHref: '',
  },
  {
    _id: 8, placement: 'home', order: 100, visible: false,
    title: 'Frozen Konafah Dough, 500\u00a0g',
    body: 'Frozen Konafah Dough in a 500 g tray, ready to butter, fill and bake.',
    desktopImage: '/uploads/konafah-pack.png', mobileImage: '',
    imageAlt: 'Three trays of Orenza Frozen Konafah Dough with pistachios and wheat',
    ctaLabel: 'View products', ctaHref: '/products',
  },
  {
    _id: 9, placement: 'home', order: 101, visible: false,
    title: 'Frozen Samosa Leaves, 500\u00a0g',
    body: 'Frozen Samosa Leaves in a 500 g pack, for samosas and filled snacks.',
    desktopImage: '/uploads/samosa-pack.png', mobileImage: '',
    imageAlt: 'Orenza Frozen Samosa Leaves, 500 g pack',
    ctaLabel: 'View products', ctaHref: '/products',
  },
  {
    _id: 10, placement: 'home', order: 99, visible: true,
    title: 'Three products, two pack sizes',
    body: 'Samosa leaves and konafah dough come frozen in 500\u00a0g packs. Roasted kunafa dough comes in 5\u00a0kg.',
    desktopImage: '/uploads/range.png', mobileImage: '',
    imageAlt: 'The Orenza range: Frozen Samosa Leaves, Frozen Konafah Dough and Roasted Kunafa Dough',
    ctaLabel: 'View products', ctaHref: '/products',
  },
]

const products = [
  {
    _id: 1, name: 'Frozen Samosa Leaves', category: 'Frozen', packSize: '500 g', sort: 0, featured: true, published: true,
    summary: 'Thin, even pastry sheets for folding samosas and other filled snacks.',
    specs: 'Format: Stacked sheets\nStorage: Keep frozen\nAllergens: Contains wheat (gluten). See pack for the full list',
    prepNotes: 'Thaw in the closed pack until the sheets bend without cracking.\nPeel off one sheet at a time and keep the rest under a damp cloth.\nFill, fold and seal the edge with a little flour paste.\nFry or bake until crisp and golden.',
    image: '/uploads/samosa-pack.png', imageAlt: 'Orenza Frozen Samosa Leaves, 500 g pack',
  },
  {
    _id: 2, name: 'Frozen Konafah Dough', category: 'Frozen', packSize: '500 g', sort: 1, featured: true, published: true,
    summary: 'Fine shredded dough for cheese konafah, cream-filled trays and rolled pastries.',
    specs: 'Format: Shredded strands in a tray\nStorage: Keep frozen\nAllergens: Contains wheat (gluten). See pack for the full list',
    prepNotes: 'Thaw in the closed tray, then loosen the strands by hand.\nCoat evenly with melted butter or ghee.\nPress into a tray, add the filling and cover with more dough.\nBake until deep golden, then pour over syrup while hot.',
    image: '/uploads/konafah-pack.png', imageAlt: 'Orenza Frozen Konafah Dough, 500 g tray',
  },
  {
    _id: 3, name: 'Roasted Kunafa Dough', category: 'Roasted', packSize: '5 kg', sort: 2, featured: true, published: true,
    summary: 'Kunafa strands already roasted, in a catering pack for dessert kitchens and chocolate makers.',
    specs: 'Format: Loose roasted strands\nOrigin: Product of India\nAllergens: Contains wheat (gluten). See pack for the full list',
    prepNotes: 'Use straight from the pack where the recipe calls for roasted strands.\nFold through pistachio cream or chocolate, or layer over a set dessert.\nClose the pack tightly after opening to keep the strands crisp.',
    image: '/uploads/kunafa-pack.png', imageAlt: 'Orenza Roasted Kunafa Dough, 5 kg pack',
  },
]

// Phone, email and address are left out, so they use the defaults in ../schema.ts.
const settings = { _id: 'site' as const, whatsapp: '', logo: '/uploads/logo.png', sliderAuto: 'true', sliderSeconds: '3' }

/** Fills only the collections that are empty, so it never overwrites edits. Returns how many documents went into each. */
export async function seed() {
  const added = { banners: 0, products: 0, settings: 0 }
  if (!(await Banner.exists({}))) added.banners = (await Banner.insertMany(banners)).length
  if (!(await Product.exists({}))) added.products = (await Product.insertMany(products)).length
  if (!(await Settings.exists({}))) added.settings = (await Settings.insertMany([settings])).length
  return added
}
