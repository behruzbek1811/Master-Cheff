import { MenuCategory, MenuItem } from '../types';

export const FREE_DELIVERY_THRESHOLD = 350000;
export const STANDARD_DELIVERY_FEE = 25000;

export const MENU_CATEGORIES: MenuCategory[] = [
  'Barchasi',
  'Sovuq gazaklar',
  'Asosiy taomlar',
  'Gril va steyk',
  'Desertlar',
  'Ichimliklar',
];

export const HERO_IMAGE_URL = '/src/assets/images/hero_bistro_table_1796395079185.jpg';

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'wagyu-ribeye',
    name: 'Marmar Ribeye Steyk',
    category: 'Gril va steyk',
    description:
      'Ochiq olovda qovurilgan marmar mol go‘shti, karamellangan shalot piyoz, rozmarin va qizil demi-glace sousi bilan.',
    ingredients: 'Premium Ribeye (320 g), rozmarin moyi, shalot piyoz, maldon tuzi',
    price: 345000,
    prepMinutes: 25,
    weight: '320 g',
    image: '/src/assets/images/dish_wagyu_steak_1796395079866.jpg',
    tags: ['Chef tanlovi'],
    variants: [
      { id: 'mr', label: 'Medium Rare (O‘rtacha qizg‘ish)', priceDelta: 0 },
      { id: 'm', label: 'Medium (O‘rtacha)', priceDelta: 0 },
      { id: 'wd', label: 'Well Done (To‘liq pishgan)', priceDelta: 0 },
    ],
    addOns: [
      { id: 'truffle-jus', label: 'Qora tryufel sousi', price: 28000 },
      { id: 'grill-veg', label: 'Grilda pishgan qushqo‘nmas va sabzavotlar', price: 36000 },
      { id: 'potato-puree', label: 'Tryufelli kartoshka pyuresi', price: 32000 },
    ],
  },
  {
    id: 'salmon-tartare',
    name: 'Yovvoyi Losos Tartari',
    category: 'Sovuq gazaklar',
    description:
      'Yangi losos filesi, avokado kremi, sitrusli zaytun moyi tomchilari va qarsildoq brioshe noni bilan.',
    ingredients: 'Norvegiya lososi, avokado, shivit moyi, qovurilgan brioshe',
    price: 158000,
    prepMinutes: 12,
    weight: '210 g',
    image: '/src/assets/images/dish_salmon_tartare_1796395079770.jpg',
    tags: ['Chef tanlovi'],
    variants: [
      { id: 'std', label: 'Standart porsiya (210 g)', priceDelta: 0 },
      { id: 'dbl', label: 'Katta porsiya (320 g)', priceDelta: 75000 },
    ],
    addOns: [
      { id: 'extra-brioche', label: 'Qo‘shimcha qovurilgan brioshe (2 dona)', price: 18000 },
      { id: 'capers', label: 'Marinadlangan kapers va limon ikrasi', price: 24000 },
    ],
  },
  {
    id: 'truffle-risotto',
    name: 'O‘rmon Qo‘ziqorinlari va Tryufelli Risotto',
    category: 'Asosiy taomlar',
    description:
      'Karnaroli guruchidan tayyorlangan mayin risotto, o‘rmon lisiçka qo‘ziqorinlari, qora tryufel va qarsildoq parmezan chipslari.',
    ingredients: 'Karnaroli guruchi, o‘rmon qo‘ziqorinlari, 24 oylik parmezan, qora tryufel',
    price: 185000,
    prepMinutes: 22,
    weight: '310 g',
    image: '/src/assets/images/dish_truffle_risotto_1796395081534.jpg',
    tags: ['Chef tanlovi', 'Vegetarian'],
    variants: [
      { id: 'veg', label: 'Klassik (Vegetarian)', priceDelta: 0 },
      { id: 'beef-jus', label: 'Qovurilgan mol go‘shti bo‘laklari bilan', priceDelta: 55000 },
    ],
    addOns: [
      { id: 'extra-truffle', label: 'Qo‘shimcha yangi qora tryufel qirindisi', price: 42000 },
      { id: 'burrata-half', label: 'Yarim porsiya yangi burrata pishlog‘i', price: 38000 },
    ],
  },
  {
    id: 'lamb-rack',
    name: 'O‘tlar Qobig‘idagi Qo‘zi Qovurg‘asi',
    category: 'Gril va steyk',
    description:
      'Yashil o‘tlar bilan pishirilgan yumshoq qo‘zi qovurg‘asi, pasternak pyuresi, glazirlangan sabzi va anor-rezavor sousi.',
    ingredients: 'Yosh qo‘zi qovurg‘asi, timyan, pasternak pyuresi, rangli sabzi, anor sousi',
    price: 295000,
    prepMinutes: 26,
    weight: '340 g',
    image: '/src/assets/images/dish_lamb_chops_1796395081561.jpg',
    tags: ['Chef tanlovi'],
    variants: [
      { id: 'mr', label: 'Medium Rare (Tavsiya etiladi)', priceDelta: 0 },
      { id: 'wd', label: 'To‘liq pishirilgan', priceDelta: 0 },
    ],
    addOns: [
      { id: 'pomegranate-glaze', label: 'Qo‘shimcha anor-rezavor reduksiyasi', price: 20000 },
      { id: 'herb-focaccia', label: 'Issiq rozmarinli fokachcha noni', price: 24000 },
    ],
  },
  {
    id: 'chocolate-fondant',
    name: 'Issiq Belgiya Shokoladli Fondant',
    category: 'Desertlar',
    description:
      'Oquvchan 70% qora shokolad markazli issiq kek, Madagaskar vanilli muzqaymog‘i va qovurilgan o‘rmon yong‘og‘i krumbli.',
    ingredients: '70% Belcolade shokolad, tabiiy vanil muzqaymog‘i, qovurilgan funduk',
    price: 92000,
    prepMinutes: 16,
    weight: '190 g',
    image: '/src/assets/images/dish_fondant_dessert_1796395080796.jpg',
    tags: ['Chef tanlovi', 'Vegetarian'],
    variants: [
      { id: 'classic', label: 'Vanil muzqaymog‘i bilan', priceDelta: 0 },
      { id: 'pistachio', label: 'Pista muzqaymog‘i bilan', priceDelta: 15000 },
    ],
    addOns: [
      { id: 'berry-compote', label: 'Issiq malina va gilos kompotasi', price: 18000 },
      { id: 'espresso-shot', label: 'Bitta shot espresso', price: 16000 },
    ],
  },
  {
    id: 'burrata-heirloom',
    name: 'Fermadan Burrata va Pomidorlar',
    category: 'Sovuq gazaklar',
    description:
      'Sariq va qizil bog‘ pomidorlari, qaymoqli burrata pishlog‘i, reyhan moyi va karamellangan qarag‘ay yong‘og‘i.',
    ingredients: 'Yangi burrata (150 g), bog‘ pomidorlari, rayhon pesto, balzamiko',
    price: 132000,
    prepMinutes: 10,
    weight: '260 g',
    svgArt: 'burrata',
    tags: ['Vegetarian'],
    addOns: [
      { id: 'focaccia', label: 'Tandir fokachcha noni', price: 22000 },
      { id: 'avocado', label: 'To‘g‘ralgan avokado', price: 25000 },
    ],
  },
  {
    id: 'beef-carpaccio',
    name: 'Mol Go‘shti Karpachcho',
    category: 'Sovuq gazaklar',
    description:
      'Yupqa kesilgan xom mol go‘shti filesi, rukola barglari, qirg‘ichlangan parmezan va xantal-tryufelli zapravka.',
    ingredients: 'Tenderloin filesi, rukola, parmezan, xantal moyi, limon sharbati',
    price: 145000,
    prepMinutes: 12,
    weight: '180 g',
    svgArt: 'carpaccio',
    tags: ['Achchiq'],
    addOns: [
      { id: 'extra-parmesan', label: 'Qo‘shimcha 24 oylik parmezan', price: 22000 },
      { id: 'grissini', label: 'Qarsildoq grissini tayoqchalari', price: 16000 },
    ],
  },
  {
    id: 'duck-magret',
    name: 'Olchali Sousdagi O‘rdak Ko‘kragi',
    category: 'Asosiy taomlar',
    description:
      'Qarsildoq terili qovurilgan o‘rdak ko‘kragi, shirin kartoshka myussi va dolchinli olcha sousi bilan.',
    ingredients: 'O‘rdak ko‘kragi (240 g), batat pyuresi, nordon olcha, yulduzcha anis',
    price: 238000,
    prepMinutes: 24,
    weight: '290 g',
    svgArt: 'duck_breast',
    tags: ['Chef tanlovi'],
    variants: [
      { id: 'rose', label: 'Pushti (Klassik fransuz uslubi)', priceDelta: 0 },
      { id: 'well', label: 'To‘liq qovurilgan', priceDelta: 0 },
    ],
    addOns: [
      { id: 'cherry-sauce', label: 'Qo‘shimcha olchali sous', price: 18000 },
      { id: 'greens', label: 'Yashil salat va rukola miksi', price: 24000 },
    ],
  },
  {
    id: 'sea-bass-saffron',
    name: 'Za’faronli Sousdagi Sibas Filesi',
    category: 'Asosiy taomlar',
    description:
      'Zaytun moyida qovurilgan dengiz sibasi, za’faronli qaymoqli sous, fennel va qovurilgan cherri pomidorlari.',
    ingredients: 'Sibas filesi, Eron za’faroni, qaymoq, fennel, cherri pomidori',
    price: 265000,
    prepMinutes: 20,
    weight: '280 g',
    svgArt: 'sea_bass',
    tags: [],
    addOns: [
      { id: 'mash', label: 'Sariyog‘li kartoshka pyuresi', price: 26000 },
      { id: 'lemon-butter', label: 'Limonli kapers sousi', price: 20000 },
    ],
  },
  {
    id: 'bistro-tiramisu',
    name: 'Mualliflik Tiramisu Kremi',
    category: 'Desertlar',
    description:
      'Yangi qaynatilgan espresso bilan namlangan savoyardi pechenyesi, maskarpone kremi va achchiq kakao kukuni.',
    ingredients: 'Maskarpone, savoyardi, arabika espressosi, kakao',
    price: 84000,
    prepMinutes: 8,
    weight: '175 g',
    svgArt: 'tiramisu',
    tags: ['Vegetarian'],
    addOns: [
      { id: 'hazelnut-praline', label: 'Karamellangan yong‘oq praline', price: 16000 },
    ],
  },
  {
    id: 'yuzu-basil-lemonade',
    name: 'Yuzu va Reyhan Limonadi',
    category: 'Ichimliklar',
    description:
      'Sitrusli yapon yuzusi, yangi uzilgan yashil reyhan barglari va gazlangan mineral suv bilan tetiklantiruvchi mualliflik ichimligi.',
    ingredients: 'Yuzu pyuresi, yashil reyhan, laym, gazlangan suv',
    price: 48000,
    prepMinutes: 5,
    weight: '350 ml',
    svgArt: 'lemonade',
    tags: ['Vegetarian'],
    variants: [
      { id: 'glass', label: 'Stakan (350 ml)', priceDelta: 0 },
      { id: 'carafe', label: 'Grafin (1 litr)', priceDelta: 68000 },
    ],
    addOns: [
      { id: 'no-ice', label: 'Muzsiz tayyorlash', price: 0 },
      { id: 'less-sugar', label: 'Kam shakarli', price: 0 },
    ],
  },
  {
    id: 'espresso-tonic',
    name: 'Apelsinli Espresso Tonik',
    category: 'Ichimliklar',
    description:
      'Qora qovurilgan arabika espressosi, achchiq tonik suvi va quritilgan qon apelsin bo‘lagi bilan.',
    ingredients: 'Double espresso, botanik tonik, quritilgan apelsin',
    price: 44000,
    prepMinutes: 5,
    weight: '280 ml',
    svgArt: 'espresso_tonic',
    tags: ['Vegetarian'],
    addOns: [
      { id: 'decaf', label: 'Kofeinsiz (Decaf) donalardan', price: 6000 },
    ],
  },
];

export function formatUzs(amount: number): string {
  return `${amount.toLocaleString('ru-RU').replace(/,/g, ' ')} so‘m`;
}
