// Curated, verified-reachable stock imagery used as realistic placeholders wherever
// real uploaded photos don't exist yet (avatars, service/category thumbnails, hero
// banners, portfolio galleries). Picks are deterministic per "seed" (name/email/id)
// so the same person/service always renders the same image across reloads.

const hashString = (str = '') => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
};

const AVATAR_COUNT = 60;

export const getAvatarUrl = (seed = '') => {
  const hash = hashString(String(seed));
  const gender = hash % 2 === 0 ? 'women' : 'men';
  const index = hash % AVATAR_COUNT;
  return `https://randomuser.me/api/portraits/${gender}/${index}.jpg`;
};

const CATEGORY_IMAGES = {
  VENUE: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600&q=80&auto=format&fit=crop',
  CATERING: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=600&q=80&auto=format&fit=crop',
  PHOTOGRAPHY: 'https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=80&auto=format&fit=crop',
  DECORATION: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=600&q=80&auto=format&fit=crop',
  MC: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&q=80&auto=format&fit=crop',
  TRANSPORT: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&q=80&auto=format&fit=crop',
  BRIDAL_WEAR: 'https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=600&q=80&auto=format&fit=crop',
  MUSIC: 'https://images.unsplash.com/photo-1571687949921-1306bfb24b72?w=600&q=80&auto=format&fit=crop',
  MAKEUP: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=600&q=80&auto=format&fit=crop',
  WEDDING_PLANNER: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=80&auto=format&fit=crop',
  OTHER: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600&q=80&auto=format&fit=crop',
};

export const getCategoryImage = (category) => CATEGORY_IMAGES[category] || CATEGORY_IMAGES.OTHER;

export const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1400&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1400&q=80&auto=format&fit=crop',
];

export const getHeroImage = (seed = '') => HERO_IMAGES[hashString(String(seed)) % HERO_IMAGES.length];

const PORTFOLIO_IMAGES = [
  'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=500&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=500&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1509927083803-4bd519298ac4?w=500&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1600096194534-95cf5ece04cf?w=500&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1550005809-91ad75fb315f?w=500&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=500&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=500&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=500&q=80&auto=format&fit=crop',
];

export const getPortfolioImages = (seed = '', count = 4) => {
  const start = hashString(String(seed)) % PORTFOLIO_IMAGES.length;
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(PORTFOLIO_IMAGES[(start + i) % PORTFOLIO_IMAGES.length]);
  }
  return out;
};
