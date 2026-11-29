/* =========================================================
   TORINO — store config + menu
   Edit prices, items, areas and fees here. Everything else
   on the site reads from this file.
   NOTE: prices marked "placeholder" must be replaced with
   Torino's real menu card before going live.
   ========================================================= */
const IMG = (id, w = 700) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

window.STORE = {
  name: 'Torino',
  phone: '0302 5889266',
  whatsapp: '923025889266',
  hours: { open: 14, close: 1 },            // 2 PM – 1 AM (Pakistan time)
  outlet: {
    name: 'Torino — Shah Burj',
    address: 'Lower Ground Floor, Shah Burj, Plot A-3, DHA Phase 1 Sector F, near Bahria Phase 7, Rawalpindi',
    map: 'https://www.google.com/maps?q=33.520168,73.090775',
  },
  deliveryFee: 150,                          // placeholder
  freeDeliveryOver: 3000,                    // placeholder
  minOrder: 800,                             // placeholder
  gst: 0.16,                                 // shown as "incl." like Broadway
  deliveryEta: '35–45 min',
  pickupEta: '15–20 min',
  areas: [
    'Bahria Town Phase 1', 'Bahria Town Phase 2', 'Bahria Town Phase 3', 'Bahria Town Phase 4',
    'Bahria Town Phase 5', 'Bahria Town Phase 6', 'Bahria Town Phase 7', 'Bahria Town Phase 8',
    'DHA Phase 1', 'DHA Phase 2', 'Gulraiz', 'PWD Housing', 'Media Town', 'Police Foundation',
  ],
  outletCoords: [33.520168, 73.090775],
  // approximate area centres for the demo tracking map — replace with real drop-off pins later
  areaCoords: {
    'Bahria Town Phase 1': [33.5505, 73.1255], 'Bahria Town Phase 2': [33.5448, 73.1175],
    'Bahria Town Phase 3': [33.5372, 73.1095], 'Bahria Town Phase 4': [33.5302, 73.1012],
    'Bahria Town Phase 5': [33.5248, 73.1062], 'Bahria Town Phase 6': [33.5172, 73.1085],
    'Bahria Town Phase 7': [33.5248, 73.0845], 'Bahria Town Phase 8': [33.4945, 73.0885],
    'DHA Phase 1': [33.5288, 73.0952], 'DHA Phase 2': [33.5355, 73.1450],
    'Gulraiz': [33.5305, 73.0790], 'PWD Housing': [33.5705, 73.1440],
    'Media Town': [33.5695, 73.1205], 'Police Foundation': [33.5765, 73.1265],
  },
  vouchers: { TORINO10: { type: 'pct', value: 10, label: '10% off' }, FIRE200: { type: 'flat', value: 200, label: 'Rs 200 off', min: 2000 } },
};

/* ---------- reusable option groups ---------- */
const PIZZA_SIZE = { id: 'size', title: 'Choose your size', required: true, max: 1, options: [
  { id: 'reg', name: 'Regular · 10"', price: 0 },
  { id: 'lg', name: 'Large · 12"', price: 450 },
] };
const PIZZA_EXTRAS = { id: 'extras', title: 'Make it extra', required: false, max: 4, options: [
  { id: 'cheese', name: 'Extra house cheese', price: 200 },
  { id: 'jalapeno', name: 'Jalapeños', price: 100 },
  { id: 'mushroom', name: 'Mushrooms', price: 120 },
  { id: 'honey', name: 'Hot honey drizzle', price: 120 },
] };
const DIP = { id: 'dip', title: 'Add a dip', required: false, max: 2, options: [
  { id: 'garlic', name: 'Garlic mayo', price: 80 },
  { id: 'ranch', name: 'Ranch', price: 80 },
  { id: 'chilli', name: 'Chilli sauce', price: 60 },
] };
const COFFEE_TEMP = { id: 'temp', title: 'Hot or iced?', required: true, max: 1, options: [
  { id: 'hot', name: 'Hot', price: 0 }, { id: 'iced', name: 'Iced', price: 100 },
] };
const COFFEE_MILK = { id: 'milk', title: 'Milk', required: false, max: 1, options: [
  { id: 'reg', name: 'Regular milk', price: 0 }, { id: 'oat', name: 'Oat milk', price: 150 },
] };
const TREATS = { id: 'treat', title: 'Pick your complimentary treat', required: true, max: 1, options: [
  { id: 'burger', name: 'Hot Honey Ranch Smash Burger', price: 0 },
  { id: 'calzone', name: 'Creamy Spicy Chicken Calzone', price: 0 },
  { id: 'panuozzo', name: 'Caesar Panuozzo', price: 0 },
  { id: 'fries', name: 'Animal-Style Loaded Fries', price: 0 },
  { id: 'cookie', name: 'Double Chocolate Cookie', price: 0 },
  { id: 'bar', name: 'Any bar drink', price: 0 },
] };
const pizzaPick = (title = 'Choose your pizza') => ({ id: 'pizza', title, required: true, max: 1, options: [
  { id: 'pastrami', name: 'Pastrami Pizza', price: 0 }, { id: 'downtown', name: 'Downtown Special', price: 0 },
  { id: 'woods', name: 'From The Woods', price: 0 }, { id: 'marg', name: 'Margherita', price: 0 },
  { id: 'pep', name: 'Pepperoni', price: 0 }, { id: 'mortadella', name: 'Mortadella & Pistachio', price: 150 },
] });

/* ---------- categories ---------- */
window.CATEGORIES = [
  { id: 'deals', name: 'Deals', img: IMG('1513104890138-7c749659a591', 400) },
  { id: 'pizza', name: 'Wood-Fired Pizza', img: IMG('1574071318508-1cdbab80d002', 400) },
  { id: 'bites', name: 'Bites & Sides', img: IMG('1599974579688-8dbdd335c77f', 400) },
  { id: 'burgers', name: 'Burgers & Panuozzo', img: IMG('1565299507177-b0ac66763828', 400) },
  { id: 'coffee', name: 'Coffee & Matcha', img: IMG('1509042239860-f550ce710b93', 400) },
  { id: 'drinks', name: 'Cold Drinks', img: IMG('1551538827-9c037cb4f32a', 400) },
  { id: 'sweet', name: 'Desserts', img: IMG('1558961363-fa8fdf82db35', 400) },
];

/* ---------- items ----------
   price = starting price (Rs). was = old price (optional, shows strike-through).
   tag: 'Bestseller' | 'New' | 'Spicy' | 'Signature' | 'Veg' ...
   NOTE: only Downtown Special (1,550), From The Woods (1,100), Buffalo Bites (400)
   and Chicken Pot Pie (400) prices are from public sources. All others are placeholders. */
window.MENU = [
  // DEALS
  { id: 'd-open', cat: 'deals', name: 'Buy 1 Pizza, Get 1 Treat', desc: 'Opening celebration — any pizza plus a complimentary burger, calzone, panuozzo, fries, cookie or bar drink.', price: 1550, tag: 'Limited', img: IMG('1565299624946-b28f40a0ae38'), serves: 2, groups: [pizzaPick(), TREATS] },
  { id: 'd-date', cat: 'deals', name: 'Date Night', desc: '2 regular pizzas + 2 iced coffees or mojitos. Made for two.', price: 3699, was: 4150, tag: 'Save 11%', img: IMG('1571407970349-bc81e7e96d47'), serves: 2, groups: [pizzaPick('First pizza'), { ...pizzaPick('Second pizza'), id: 'pizza2' }, { id: 'drinks', title: 'Two drinks', required: true, max: 1, options: [{ id: 'iced', name: '2× Iced Latte', price: 0 }, { id: 'mojito', name: '2× Mint Mojito', price: 0 }, { id: 'mix', name: '1 of each', price: 0 }] }] },
  { id: 'd-squad', cat: 'deals', name: 'Squad Box', desc: '2 large pizzas, Animal-Style Fries, 6 Korean wings & 1.5L drink.', price: 6299, was: 7100, tag: 'Save 11%', img: IMG('1585238342024-78d387f4a707'), serves: 4, groups: [pizzaPick('First large pizza'), { ...pizzaPick('Second large pizza'), id: 'pizza2' }] },
  { id: 'd-coffee', cat: 'deals', name: 'Coffee & Cookie', desc: 'Any hot or iced coffee with a warm Double Chocolate Cookie.', price: 899, was: 1050, tag: 'Save 14%', img: IMG('1495474472287-4d71bcdd2085'), serves: 1, groups: [{ id: 'coffee', title: 'Choose your coffee', required: true, max: 1, options: [{ id: 'ap', name: 'AeroPress', price: 0 }, { id: 'latte', name: 'Latte', price: 0 }, { id: 'capp', name: 'Cappuccino', price: 0 }, { id: 'matcha', name: 'Matcha Latte', price: 100 }] }, COFFEE_TEMP] },

  // PIZZA
  { id: 'p-pastrami', cat: 'pizza', name: 'Pastrami Pizza', desc: 'Smoky beef pastrami, chimichurri and house cheese on a wood-fired base.', price: 1650, tag: 'Bestseller', img: IMG('1565299624946-b28f40a0ae38'), groups: [PIZZA_SIZE, PIZZA_EXTRAS] },
  { id: 'p-downtown', cat: 'pizza', name: 'Downtown Special', desc: 'Triple cheese blend with sweet caramelised onions.', price: 1550, tag: 'Signature', img: IMG('1571407970349-bc81e7e96d47'), groups: [PIZZA_SIZE, PIZZA_EXTRAS] },
  { id: 'p-woods', cat: 'pizza', name: 'From The Woods', desc: 'Alfredo base, fresh mushrooms, caramelised onion and house-made cheese.', price: 1100, tag: 'Veg', img: IMG('1620374645498-af6bd681a0bd'), groups: [PIZZA_SIZE, PIZZA_EXTRAS] },
  { id: 'p-mortadella', cat: 'pizza', name: 'Mortadella & Pistachio', desc: 'Silky mortadella, crushed pistachio and a creamy finish.', price: 1850, tag: 'New', img: IMG('1604382354936-07c5d9983bd3'), groups: [PIZZA_SIZE, PIZZA_EXTRAS] },
  { id: 'p-mustard', cat: 'pizza', name: 'Beef Mustard Pie', desc: 'Seasoned beef with a tangy mustard kick.', price: 1600, img: IMG('1588315029754-2dd089d39a1a'), groups: [PIZZA_SIZE, PIZZA_EXTRAS] },
  { id: 'p-truffle', cat: 'pizza', name: 'Truffle', desc: 'Earthy truffle cream, mushrooms and melted cheese.', price: 1750, img: IMG('1590947132387-155cc02f3212'), groups: [PIZZA_SIZE, PIZZA_EXTRAS] },
  { id: 'p-hunter', cat: 'pizza', name: 'The Hunter', desc: 'Loaded and meaty — made for sharing.', price: 1800, img: IMG('1595295333158-4742f28fbd85'), groups: [PIZZA_SIZE, PIZZA_EXTRAS] },
  { id: 'p-marg', cat: 'pizza', name: 'Margherita', desc: 'Tomato, house cheese, fresh basil and olive oil. The classic.', price: 1150, tag: 'Veg', img: IMG('1574071318508-1cdbab80d002'), groups: [PIZZA_SIZE, PIZZA_EXTRAS] },
  { id: 'p-pep', cat: 'pizza', name: 'Pepperoni', desc: 'Cupped beef pepperoni, molten cheese and a hint of chilli.', price: 1450, tag: 'Spicy', img: IMG('1534308983496-4fabb1a015ee'), groups: [PIZZA_SIZE, PIZZA_EXTRAS] },

  // BITES
  { id: 'b-fries', cat: 'bites', name: 'Animal-Style Loaded Fries', desc: 'Cheese, grilled onions and house sauce.', price: 750, tag: 'Bestseller', img: IMG('1573080496219-bb080dd4f877'), groups: [DIP] },
  { id: 'b-tacos', cat: 'bites', name: 'Mexican Tacos (3 pcs)', desc: 'Soft shells, spiced filling and fresh salsa.', price: 950, img: IMG('1599974579688-8dbdd335c77f'), groups: [DIP] },
  { id: 'b-wings', cat: 'bites', name: 'Korean Wings (6 pcs)', desc: 'Sticky, sweet and spicy glaze.', price: 990, tag: 'Spicy', img: IMG('1567620832903-9fc6debc209f'), groups: [DIP] },
  { id: 'b-buffalo', cat: 'bites', name: 'Buffalo Chicken Bites', desc: 'Crispy bites tossed in buffalo sauce.', price: 400, tag: 'Spicy', img: IMG('1626645738196-c2a7c87a8f58'), groups: [DIP] },
  { id: 'b-potpie', cat: 'bites', name: 'Chicken Pot Pie', desc: 'Flaky pastry, creamy chicken filling.', price: 400, img: IMG('1586444248902-2f64eddc13df') },
  { id: 'b-calzone', cat: 'bites', name: 'Creamy Spicy Chicken Calzone', desc: 'Folded, stuffed and baked in the wood fire.', price: 1250, tag: 'Spicy', img: IMG('1600028068383-ea11a7a101f3'), groups: [DIP] },

  // BURGERS & PANUOZZO
  { id: 'g-smash', cat: 'burgers', name: 'Hot Honey Ranch Smash Burger', desc: 'Smashed beef patty, hot honey, ranch and cheese.', price: 1150, tag: 'Bestseller', img: IMG('1565299507177-b0ac66763828'), groups: [{ id: 'side', title: 'Make it a meal?', required: false, max: 1, options: [{ id: 'fries', name: 'Add fries', price: 250 }, { id: 'meal', name: 'Add fries + drink', price: 400 }] }] },
  { id: 'g-panuozzo', cat: 'burgers', name: 'Caesar Panuozzo', desc: 'Wood-fired pizza bread sandwich with grilled chicken, Caesar dressing and crisp lettuce.', price: 1050, tag: 'New', img: IMG('1528735602780-2552fd46c7af'), groups: [{ id: 'side', title: 'Make it a meal?', required: false, max: 1, options: [{ id: 'fries', name: 'Add fries', price: 250 }, { id: 'meal', name: 'Add fries + drink', price: 400 }] }] },

  // COFFEE
  { id: 'c-aero', cat: 'coffee', name: 'AeroPress', desc: 'Single cup, clean and bright. Brewed to order.', price: 650, tag: 'Specialty', img: IMG('1495474472287-4d71bcdd2085'), groups: [COFFEE_TEMP] },
  { id: 'c-latte', cat: 'coffee', name: 'Latte', desc: 'Double shot, silky milk.', price: 690, img: IMG('1541167760496-1628856ab772'), groups: [COFFEE_TEMP, COFFEE_MILK] },
  { id: 'c-capp', cat: 'coffee', name: 'Cappuccino', desc: 'Equal parts espresso, milk and foam.', price: 650, img: IMG('1509042239860-f550ce710b93'), groups: [COFFEE_TEMP, COFFEE_MILK] },
  { id: 'c-iced', cat: 'coffee', name: 'Iced Spanish Latte', desc: 'Sweet, creamy and cold.', price: 790, img: IMG('1461023058943-07fcbe16d735'), groups: [COFFEE_MILK] },
  { id: 'c-matcha', cat: 'coffee', name: 'Matcha Latte', desc: 'Whisked matcha with milk.', price: 850, img: IMG('1515823064-d6e0c04616a7'), groups: [COFFEE_TEMP, COFFEE_MILK] },
  { id: 'c-smatcha', cat: 'coffee', name: 'Strawberry Matcha', desc: 'Layered strawberry, milk and matcha.', price: 950, tag: 'New', img: IMG('1515823064-d6e0c04616a7'), groups: [COFFEE_MILK] },
  { id: 'c-choc', cat: 'coffee', name: 'Hot Chocolate', desc: 'Rich and creamy — warm luxury in every sip.', price: 750, img: IMG('1497935586351-b67a49e012bf') },

  // DRINKS
  { id: 'r-mojito', cat: 'drinks', name: 'Mint Mojito', desc: 'Fresh mint, lime and soda.', price: 550, img: IMG('1551538827-9c037cb4f32a') },
  { id: 'r-lime', cat: 'drinks', name: 'Fresh Lime Soda', desc: 'Sweet or salted.', price: 390, img: IMG('1621263764928-df1444c5e859'), groups: [{ id: 'style', title: 'Sweet or salted?', required: true, max: 1, options: [{ id: 's', name: 'Sweet', price: 0 }, { id: 'n', name: 'Salted', price: 0 }] }] },
  { id: 'r-cloud', cat: 'drinks', name: 'Cookies & Cream Cloud', desc: 'Thick, cold and topped with cream.', price: 850, img: IMG('1572490122747-3968b75cc699') },
  { id: 'r-tea', cat: 'drinks', name: 'Iced Peach Tea', desc: 'House-brewed and chilled.', price: 450, img: IMG('1514362545857-3bc16c4c7d1b') },
  { id: 'r-soft', cat: 'drinks', name: 'Soft Drink', desc: 'Chilled can — 345 ml.', price: 200, img: IMG('1622483767028-3f66f32aef97'), groups: [{ id: 'flv', title: 'Choose flavour', required: true, max: 1, options: [{ id: 'cola', name: 'Cola', price: 0 }, { id: 'lemon', name: 'Lemon-lime', price: 0 }, { id: 'orange', name: 'Orange', price: 0 }] }] },
  { id: 'r-water', cat: 'drinks', name: 'Mineral Water', desc: '500 ml.', price: 120, img: IMG('1548839140-29a749e1cf4d') },

  // DESSERTS
  { id: 's-cookie', cat: 'sweet', name: 'Double Chocolate Cookie', desc: 'Gooey centre, crisp edge, served warm.', price: 450, tag: 'Bestseller', img: IMG('1558961363-fa8fdf82db35') },
  { id: 's-lava', cat: 'sweet', name: 'Molten Lava Cake', desc: 'Break it open.', price: 790, img: IMG('1606313564200-e75d5e30476c') },
  { id: 's-cheesecake', cat: 'sweet', name: 'Cheesecake', desc: 'Creamy, with berry compote.', price: 850, img: IMG('1533134242443-d4fd215305ad') },
  { id: 's-cinnamon', cat: 'sweet', name: 'Cinnamon Roll', desc: 'Soft swirl, sweet glaze.', price: 550, img: IMG('1509365465985-25d11c17e812') },
];

/* items suggested in the cart ("Complete your meal") */
window.UPSELL = ['b-fries', 's-cookie', 'r-mojito', 'b-wings', 's-lava', 'c-iced'];

/* home hero slides */
window.SLIDES = [
  { eyebrow: 'Opening celebration · till 30 Nov', title: 'Buy 1 pizza,<br><em>get 1 treat on us.</em>', cta: 'Order the deal', item: 'd-open', img: IMG('1565299624946-b28f40a0ae38', 1600) },
  { eyebrow: 'Wood-fired · hand-stretched', title: 'Real fire.<br><em>Real flavour.</em>', cta: 'See all pizzas', cat: 'pizza', img: IMG('1579751626657-72bc17010498', 1600) },
  { eyebrow: 'The coffee bar', title: 'AeroPress, espresso<br><em>&amp; matcha.</em>', cta: 'Order coffee', cat: 'coffee', img: IMG('1442512595331-e89e73853f31', 1600) },
];
