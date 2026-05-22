'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Clock, Users, Sparkles, Wind, Calendar, Zap,
  CheckCircle2, ArrowRight, Wine, Utensils, ChefHat, Music, Star
} from 'lucide-react';
import { OCCASIONS } from '@/lib/constants';

const OCCASION_IMAGES: Record<string, string> = {
  'romantic-dinner': 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=85',
  'korean-bbq':      'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=1600&q=85',
  'italian-luxury':  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1600&q=85',
  'luxury-brunch':   'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1600&q=85',
  'rooftop-party':   'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1600&q=85',
  'bengali-feast':   'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1600&q=85',
};

const OCCASION_DETAILS: Record<string, {
  heroDescription: string;
  courses: { name: string; description: string; cookTime: string; difficulty: string }[];
  ambianceSetup: { lighting: string; music: string; temperature: string; scent: string };
  essentialTips: string[];
  drinkPairings: { name: string; type: string; note: string }[];
  timeline: { time: string; task: string }[];
}> = {
  'romantic-dinner': {
    heroDescription: 'Transform your home into a candlelit Parisian bistro with courses that build anticipation and conversation.',
    courses: [
      { name: 'Amuse-Bouche',   description: 'Smoked salmon blini with crème fraîche and dill',             cookTime: '10 min', difficulty: 'Easy'   },
      { name: 'Entrée',         description: 'Burrata with heirloom tomatoes, aged balsamic reduction',      cookTime: '5 min',  difficulty: 'Easy'   },
      { name: 'Plat Principal', description: 'Pan-seared duck breast with cherry reduction and dauphinoise',  cookTime: '35 min', difficulty: 'Medium' },
      { name: 'Fromage',        description: 'Artisan cheese selection with honeycomb and walnuts',           cookTime: '5 min',  difficulty: 'Easy'   },
      { name: 'Dessert',        description: 'Dark chocolate fondant with vanilla bean ice cream',            cookTime: '20 min', difficulty: 'Medium' },
    ],
    ambianceSetup: { lighting: 'Candles at 3 heights, 2700K warm bulbs dimmed to 20%', music: 'French jazz, Édith Piaf, Nina Simone at 45dB', temperature: '21°C — intimate and warm', scent: 'Vanilla and sandalwood diffuser' },
    essentialTips: ['Set the table 2 hours before — never rush this', 'Chill champagne glasses in the freezer 20 min ahead', 'Place a single flower from the garden on the plate', 'Turn phones to Do Not Disturb before guests arrive'],
    drinkPairings: [
      { name: 'Veuve Clicquot Brut',  type: 'Champagne',    note: 'Aperitif' },
      { name: 'Château Margaux 2015', type: 'Red Bordeaux', note: 'With main' },
      { name: 'Sauternes',            type: 'Dessert Wine', note: 'With fromage & dessert' },
    ],
    timeline: [
      { time: '3h before', task: 'Set table, prepare mise en place' },
      { time: '2h before', task: 'Chill wines, prep dessert fondant batter' },
      { time: '1h before', task: 'Cook dauphinoise, prepare amuse-bouche' },
      { time: '30 min',    task: 'Sear duck, plate entrée' },
      { time: '15 min',    task: 'Rest duck, bake fondants' },
      { time: 'Service',   task: 'Plate and present each course' },
    ],
  },
  'korean-bbq': {
    heroDescription: 'Bring the Gangnam BBQ experience home. Neon vibes, soju towers, and tabletop grills that make every guest feel like the chef.',
    courses: [
      { name: 'Banchan Setup', description: '8 side dishes: kimchi, japchae, spinach namul, bean sprouts', cookTime: '45 min', difficulty: 'Medium' },
      { name: 'Grill Station', description: 'Galbi, samgyeopsal, chadolbaegi — marinated and ready to grill', cookTime: '20 min', difficulty: 'Easy' },
      { name: 'Rice & Wraps',  description: 'Steamed rice, ssam lettuce wraps, perilla leaves',             cookTime: '15 min', difficulty: 'Easy' },
      { name: 'Stews',         description: 'Doenjang jjigae and sundubu alongside the grill',              cookTime: '30 min', difficulty: 'Medium' },
      { name: 'Sweet Finish',  description: 'Bingsu with red bean and mango, or Korean hotteok pancakes',   cookTime: '15 min', difficulty: 'Easy' },
    ],
    ambianceSetup: { lighting: 'Neon pink and blue accent strips at 40%', music: 'K-pop hits + lo-fi hip hop at 65dB', temperature: '19°C — let the grill heat the room', scent: 'Sesame oil, garlic, charcoal' },
    essentialTips: ['Pre-marinate galbi 24 hours for maximum tenderness', 'Set up sauces in individual ramekins per person', 'Soju is served in small shot glasses — always pour for others', 'Have exhaust fan or windows open for smoke'],
    drinkPairings: [
      { name: 'Chamisul Soju', type: 'Korean Spirit',    note: 'Essential with BBQ' },
      { name: 'Hite or Cass',  type: 'Korean Beer',      note: 'Somaek (soju + beer)' },
      { name: 'Sikhye',        type: 'Sweet Rice Punch', note: 'Non-alcoholic finish' },
    ],
    timeline: [
      { time: 'Day before', task: 'Marinate galbi and samgyeopsal overnight' },
      { time: '2h before',  task: 'Prepare all banchan dishes' },
      { time: '1h before',  task: 'Cook stews, slice meat portions' },
      { time: '30 min',     task: 'Set up grill stations, prep rice' },
      { time: '15 min',     task: 'Set out banchan, light grills' },
      { time: 'Service',    task: 'Welcome guests with iced soju shots' },
    ],
  },
  'italian-luxury': {
    heroDescription: 'Trattoria elegance meets modern luxury. Fresh pasta rolled by hand, aged wine decanted, and the scent of truffle filling every room.',
    courses: [
      { name: 'Antipasto', description: 'Prosciutto di Parma, burrata, grilled peperonata, ciabatta',           cookTime: '10 min',     difficulty: 'Easy'   },
      { name: 'Primo',     description: 'Handmade tagliatelle al ragù Bolognese — slow cooked 4 hours',          cookTime: '4 hrs',      difficulty: 'Hard'   },
      { name: 'Secondo',   description: 'Osso buco Milanese with saffron risotto and gremolata',                 cookTime: '2 hrs',      difficulty: 'Hard'   },
      { name: 'Formaggi',  description: 'Parmigiano Reggiano, gorgonzola, pecorino with honey and fig jam',      cookTime: '5 min',      difficulty: 'Easy'   },
      { name: 'Dolce',     description: 'Classic tiramisu, made 6 hours ahead to set perfectly',                 cookTime: '30 min+6h',  difficulty: 'Medium' },
    ],
    ambianceSetup: { lighting: 'Warm terracotta glow, string lights overhead at 30%', music: 'Italian opera, Andrea Bocelli, acoustic classics at 50dB', temperature: '20°C — Mediterranean warmth', scent: 'Basil, lemon zest, truffle oil' },
    essentialTips: ['Make tiramisu the morning before — it sets better', 'Decant red wine 2 hours before service', 'Fresh pasta requires full attention — do it the day before', 'Serve antipasto as guests arrive with standing Prosecco'],
    drinkPairings: [
      { name: 'Franciacorta Brut',      type: 'Italian Sparkling', note: 'With antipasto' },
      { name: 'Barolo 2016',            type: 'Nebbiolo',          note: 'With osso buco' },
      { name: 'Passito di Pantelleria', type: 'Dessert Wine',      note: 'With tiramisu' },
    ],
    timeline: [
      { time: 'Day before', task: 'Make tiramisu, roll and dry pasta' },
      { time: '5h before',  task: 'Start ragù Bolognese on low' },
      { time: '2h before',  task: 'Begin osso buco, decant wine' },
      { time: '1h before',  task: 'Cook risotto base, prep antipasto board' },
      { time: '30 min',     task: 'Warm pasta sauce, finish risotto' },
      { time: 'Service',    task: 'Prosecco welcome, serve antipasto' },
    ],
  },
  'luxury-brunch': {
    heroDescription: "Avocado toast is basic. We're talking smoked salmon boards, Aperol spritzes, and a matcha ceremony before noon.",
    courses: [
      { name: 'Bread & Spread', description: 'Sourdough, seeded rye, cultured butter, seasonal jams, honey',        cookTime: '5 min',  difficulty: 'Easy'   },
      { name: 'Egg Mains',      description: 'Shakshuka, soft-boiled eggs with furikake, smoked salmon scramble',    cookTime: '20 min', difficulty: 'Medium' },
      { name: 'Sweet Table',    description: 'Ricotta pancakes with berries, cardamom French toast, granola parfaits', cookTime: '30 min', difficulty: 'Medium' },
      { name: 'Boards & Bowls', description: 'Smoked salmon platter, mezze dips, fruit with honey and pomegranate',  cookTime: '15 min', difficulty: 'Easy'   },
    ],
    ambianceSetup: { lighting: 'Full natural light, sheer linen curtains, no artificial', music: 'Norah Jones, Nina Simone, indie folk at 50dB', temperature: '22°C — airy and open', scent: 'Fresh coffee and lemon zest' },
    essentialTips: ['Coffee is the hero — invest in good beans', 'Set out condiments in small ramekins for visual luxury', 'Shakshuka keeps on low — perfect for late arrivals', 'Offer Bloody Mary and Aperol Mimosa as two drink tracks'],
    drinkPairings: [
      { name: 'Bloody Mary',     type: 'Classic Brunch Cocktail', note: 'Weekend essential' },
      { name: 'Aperol Mimosa',   type: 'Sparkling Cocktail',      note: 'Light and festive' },
      { name: 'Cold Brew Float', type: 'Non-Alcoholic',           note: 'Coffee lovers' },
    ],
    timeline: [
      { time: '2h before', task: 'Prep pancake batter, granola parfaits, fruit bowls' },
      { time: '1h before', task: 'Set table, brew cold brew, arrange bread boards' },
      { time: '30 min',    task: 'Start shakshuka base, prep salmon platter' },
      { time: '15 min',    task: 'Cook egg mains, warm breads' },
      { time: '5 min',     task: 'Brew fresh coffee, plate sweet table' },
      { time: 'Service',   task: 'Open the table — let guests graze' },
    ],
  },
  'rooftop-party': {
    heroDescription: 'Urban chic meets outdoor luxury. Craft cocktails, mezze platters, city skyline views, and a playlist that builds all night.',
    courses: [
      { name: 'Arrival Bites',   description: 'Mini wagyu sliders, truffle arancini, bruschetta trio',      cookTime: '30 min', difficulty: 'Medium' },
      { name: 'Grazing Station', description: 'Charcuterie and cheese board with seasonal accompaniments',   cookTime: '15 min', difficulty: 'Easy'   },
      { name: 'Mezze Spread',    description: 'Hummus, baba ganoush, stuffed grape leaves, pita',           cookTime: '20 min', difficulty: 'Easy'   },
      { name: 'Sweet Station',   description: 'Churros with chocolate, mini gelato cups, fruit skewers',    cookTime: '20 min', difficulty: 'Easy'   },
    ],
    ambianceSetup: { lighting: 'String lights + city glow, blue-purple LED strips at edges', music: 'Deep house, Bonobo, Four Tet building in energy — 65dB+', temperature: '18°C outdoor — provide blankets', scent: 'Bergamot citrus and cedarwood' },
    essentialTips: ['Pre-batch signature cocktails in large glass dispensers', 'Set up a self-serve cocktail station to free the host', 'Label every bite on small chalkboard cards', 'Have sparkling water always visible and accessible'],
    drinkPairings: [
      { name: 'Negroni Sbagliato', type: 'Signature Cocktail', note: 'Arrival welcome' },
      { name: 'Classic Martini',   type: 'Cocktail',           note: 'Mid-evening peak' },
      { name: 'Espresso Martini',  type: 'Cocktail',           note: 'Late night energy' },
    ],
    timeline: [
      { time: '3h before', task: 'Batch cocktails, prep all cold bites' },
      { time: '2h before', task: 'Assemble grazing boards, prep mezze' },
      { time: '1h before', task: 'Set up bar station, sweet station' },
      { time: '30 min',    task: 'Chill cocktail dispensers, set music' },
      { time: '15 min',    task: 'Warm arancini and sliders' },
      { time: 'Service',   task: 'Guests arrive — welcome Negroni ready' },
    ],
  },
  'bengali-feast': {
    heroDescription: 'A full-course Bengali thali experience — mustard fish, hilsa, mishti doi, and the kind of warm family energy that only comes from this cuisine.',
    courses: [
      { name: 'Shuru (Start)',   description: 'Dal with ghee, begun bhaja (fried aubergine), papad',        cookTime: '30 min', difficulty: 'Easy'   },
      { name: 'Maach (Fish)',    description: 'Shorshe ilish (hilsa in mustard), chingri malai curry',      cookTime: '45 min', difficulty: 'Hard'   },
      { name: 'Mangsho (Meat)',  description: 'Kosha mangsho — slow-cooked mutton for 2+ hours',            cookTime: '2 hrs',  difficulty: 'Hard'   },
      { name: 'Shaak & Sabzi',   description: 'Mochar ghonto, aloo posto, beet chorchori',                  cookTime: '45 min', difficulty: 'Medium' },
      { name: 'Mishti (Sweets)', description: 'Mishti doi, roshogolla, sandesh, and payesh',                cookTime: '1 hr',   difficulty: 'Medium' },
    ],
    ambianceSetup: { lighting: 'Warm yellow, diyas and clay lanterns throughout', music: 'Rabindra Sangeet, Baul folk, morning ragas at 50dB', temperature: '22°C — warm and welcoming', scent: 'Mustard oil, ghee, and cardamom' },
    essentialTips: ['Kosha mangsho cannot be rushed — start 3 hours early', 'Serve on banana leaf (patali) for authentic experience', 'The order matters: start with dal and rice, fish comes next', 'Have a finger bowl with lemon water at each place'],
    drinkPairings: [
      { name: 'Aam Pora Sherbet', type: 'Traditional',   note: 'Welcome drink' },
      { name: 'Lassi',            type: 'Yoghurt Drink', note: 'Through the meal' },
      { name: 'Darjeeling Tea',   type: 'Tea',           note: 'After sweets' },
    ],
    timeline: [
      { time: 'Day before', task: 'Marinate mutton, prepare mishti doi to set overnight' },
      { time: '3h before',  task: 'Start kosha mangsho on very low heat' },
      { time: '2h before',  task: 'Prep all vegetables, soak rice' },
      { time: '1h before',  task: 'Cook all vegetable dishes, fry began bhaja' },
      { time: '30 min',     task: 'Cook fish dishes, steam rice' },
      { time: 'Service',    task: 'Lay banana leaves, begin with dal and rice' },
    ],
  },
};

const DIFFICULTY_STYLE: Record<string, string> = {
  Easy:   'text-[#2D5016] bg-[#E8F0E0] border-[#D1E4C0]',
  Medium: 'text-amber-700 bg-amber-50 border-amber-200',
  Hard:   'text-red-700 bg-red-50 border-red-200',
};

function formatPrepTime(mins: number): string {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function OccasionDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const router = useRouter();

  const occasion = OCCASIONS.find((o) => o.id === id);
  const detail = OCCASION_DETAILS[id];
  const heroImg = OCCASION_IMAGES[id];

  if (!occasion || !detail) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#A39C96] text-lg mb-4">Occasion not found</p>
          <Link href="/occasions" className="text-[#2D5016] hover:underline">← Back to occasions</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8]">

      {/* ── Full-bleed Hero Image ── */}
      <div className="relative h-[70vh] min-h-[480px] overflow-hidden">
        {heroImg ? (
          <Image
            src={heroImg}
            alt={occasion.name}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A]" />
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/40" />

        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="absolute top-8 left-8 z-10 flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-white text-sm px-4 py-2 rounded-full hover:bg-white/20 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Hero content at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 z-10">
          <div className="max-w-5xl mx-auto">
            <p className="text-white/50 text-sm italic mb-2">{occasion.tagline}</p>
            <h1
              className="text-5xl md:text-7xl text-white leading-[0.92] mb-4"
              style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
            >
              {occasion.name}
            </h1>
            <div className="flex items-center gap-5 text-white/60 text-sm">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {formatPrepTime(occasion.prepTime)} prep
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                {occasion.guestRange[0]}–{occasion.guestRange[1]} guests
              </span>
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[#D1E4C0] fill-[#D1E4C0]" />
                {(occasion.popularityScore / 10).toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Description + CTA bar ── */}
      <div className="border-b border-[#E8E5DF] bg-white">
        <div className="max-w-5xl mx-auto px-6 md:px-12 py-8 flex flex-col md:flex-row md:items-center gap-6 justify-between">
          <p className="text-[#6B6560] text-base leading-relaxed max-w-xl">
            {detail.heroDescription}
          </p>
          <Link
            href={`/command?occasion=${id}`}
            className="flex-shrink-0 inline-flex items-center gap-2 bg-[#2D5016] text-white font-medium px-7 py-3.5 rounded-full hover:bg-[#3A6B1E] transition-all shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            Generate AI Plan
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-5xl mx-auto px-6 md:px-12 py-12 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* Left column — 3/5 */}
          <div className="lg:col-span-3 space-y-8">

            {/* Course Menu */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="flex items-center gap-2 text-lg font-medium text-[#1C1917] mb-4">
                <Utensils className="w-4 h-4 text-[#2D5016]" />
                Course Menu
              </h2>
              <div className="space-y-2.5">
                {detail.courses.map((course, i) => (
                  <div
                    key={i}
                    className="bg-white border border-[#E8E5DF] rounded-xl px-5 py-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-[#E8F0E0] text-[#2D5016] text-xs font-bold flex items-center justify-center flex-shrink-0">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[#1C1917] font-medium text-sm">{course.name}</p>
                        <p className="text-[#A39C96] text-xs mt-0.5 truncate">{course.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      <span className="text-xs text-[#A39C96] flex items-center gap-1 whitespace-nowrap">
                        <Clock className="w-3 h-3" />{course.cookTime}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border whitespace-nowrap ${DIFFICULTY_STYLE[course.difficulty] ?? 'bg-[#F5F3EF] border-[#E8E5DF] text-[#6B6560]'}`}>
                        {course.difficulty}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>

            {/* Drink Pairings */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <h2 className="flex items-center gap-2 text-lg font-medium text-[#1C1917] mb-4">
                <Wine className="w-4 h-4 text-[#2D5016]" />
                Drink Pairings
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {detail.drinkPairings.map((drink, i) => (
                  <div key={i} className="bg-white border border-[#E8E5DF] rounded-xl p-4">
                    <p className="text-[#1C1917] font-medium text-sm">{drink.name}</p>
                    <p className="text-[#2D5016] text-xs mt-1 italic">{drink.type}</p>
                    <p className="text-[#A39C96] text-xs mt-2">{drink.note}</p>
                  </div>
                ))}
              </div>
            </motion.section>

            {/* Signature Dishes */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <h2 className="flex items-center gap-2 text-lg font-medium text-[#1C1917] mb-4">
                <ChefHat className="w-4 h-4 text-[#2D5016]" />
                Signature Dishes
              </h2>
              <div className="flex flex-wrap gap-2">
                {occasion.featuredMeals.map((meal) => (
                  <span key={meal} className="bg-white border border-[#E8E5DF] rounded-lg px-4 py-2 text-sm text-[#6B6560]">
                    {meal}
                  </span>
                ))}
              </div>
            </motion.section>

            {/* Aesthetic Vibes */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h2 className="flex items-center gap-2 text-lg font-medium text-[#1C1917] mb-4">
                <Music className="w-4 h-4 text-[#2D5016]" />
                Aesthetic Vibes
              </h2>
              <div className="flex flex-wrap gap-2">
                {occasion.aestheticTags.map((tag) => (
                  <span key={tag} className="px-4 py-2 bg-[#E8F0E0] border border-[#D1E4C0] rounded-full text-sm text-[#2D5016]">
                    #{tag}
                  </span>
                ))}
              </div>
            </motion.section>
          </div>

          {/* Right column — 2/5 */}
          <div className="lg:col-span-2 space-y-8">

            {/* Ambiance Setup */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
            >
              <h2 className="flex items-center gap-2 text-lg font-medium text-[#1C1917] mb-4">
                <Wind className="w-4 h-4 text-[#2D5016]" />
                Ambiance Setup
              </h2>
              <div className="bg-white border border-[#E8E5DF] rounded-xl p-5 space-y-4">
                {[
                  { icon: '💡', label: 'Lighting',     value: detail.ambianceSetup.lighting    },
                  { icon: '🎵', label: 'Music',         value: detail.ambianceSetup.music       },
                  { icon: '🌡️', label: 'Temperature',   value: detail.ambianceSetup.temperature },
                  { icon: '🕯️', label: 'Scent',         value: detail.ambianceSetup.scent       },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-xs text-[#A39C96] font-medium uppercase tracking-widest mb-1">{item.icon} {item.label}</p>
                    <p className="text-[#6B6560] text-sm leading-relaxed">{item.value}</p>
                  </div>
                ))}
              </div>
            </motion.section>

            {/* Timeline */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
            >
              <h2 className="flex items-center gap-2 text-lg font-medium text-[#1C1917] mb-4">
                <Calendar className="w-4 h-4 text-[#2D5016]" />
                Timeline
              </h2>
              <div className="space-y-2">
                {detail.timeline.map((item, i) => (
                  <div key={i} className="bg-white border border-[#E8E5DF] rounded-xl px-4 py-3 flex gap-3 items-start">
                    <span className="text-xs text-[#2D5016] font-medium w-20 flex-shrink-0 mt-0.5 whitespace-nowrap">{item.time}</span>
                    <span className="text-sm text-[#6B6560]">{item.task}</span>
                  </div>
                ))}
              </div>
            </motion.section>

            {/* Essential Tips */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18 }}
            >
              <h2 className="flex items-center gap-2 text-lg font-medium text-[#1C1917] mb-4">
                <Zap className="w-4 h-4 text-[#2D5016]" />
                Essential Tips
              </h2>
              <div className="space-y-2">
                {detail.essentialTips.map((tip, i) => (
                  <div key={i} className="bg-white border border-[#E8E5DF] rounded-xl px-4 py-3 flex gap-3 items-start">
                    <CheckCircle2 className="w-4 h-4 text-[#2D5016] flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-[#6B6560]">{tip}</span>
                  </div>
                ))}
              </div>
            </motion.section>
          </div>
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-14 bg-[#2D5016] rounded-3xl p-10 text-center"
        >
          <ChefHat className="w-10 h-10 text-white/40 mx-auto mb-3" />
          <h3
            className="text-4xl text-white mb-2"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300 }}
          >
            Ready to host this?
          </h3>
          <p className="text-white/50 text-sm mb-7">
            Let AI build your complete personalised plan in 15 seconds
          </p>
          <Link
            href={`/command?occasion=${id}`}
            className="inline-flex items-center gap-2.5 bg-white text-[#2D5016] font-semibold px-9 py-4 rounded-full hover:bg-[#E8F0E0] transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Generate My Plan
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
