// ─── Core Domain Types ───────────────────────────────────────────────────────

export type DietaryRestriction =
  | 'vegetarian'
  | 'vegan'
  | 'gluten-free'
  | 'dairy-free'
  | 'nut-free'
  | 'halal'
  | 'kosher'
  | 'keto'
  | 'paleo';

export type CuisineType =
  | 'italian'
  | 'french'
  | 'japanese'
  | 'korean'
  | 'indian'
  | 'mediterranean'
  | 'mexican'
  | 'thai'
  | 'chinese'
  | 'american'
  | 'bengali'
  | 'fusion';

export type OccasionType =
  | 'romantic-dinner'
  | 'korean-bbq'
  | 'italian-luxury'
  | 'ipl-night'
  | 'cocktail-evening'
  | 'anime-watch-party'
  | 'bengali-feast'
  | 'rooftop-party'
  | 'family-celebration'
  | 'luxury-brunch'
  | 'date-night'
  | 'custom';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'chef';

export type SubscriptionTier = 'free' | 'premium' | 'elite';

export type AmbianceType =
  | 'romantic'
  | 'vibrant'
  | 'minimal'
  | 'traditional'
  | 'modern'
  | 'cozy'
  | 'luxurious';

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  subscription: SubscriptionTier;
  hostingScore: number;
  eventsHosted: number;
  badges: Badge[];
  preferences: UserPreferences;
  createdAt: Date;
}

export interface UserPreferences {
  dietaryRestrictions: DietaryRestriction[];
  favoriteCuisines: CuisineType[];
  defaultGuestCount: number;
  budgetRange: [number, number];
  appliances: Appliance[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: Date;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
}

// ─── Hosting Event ────────────────────────────────────────────────────────────

export interface HostingEvent {
  id: string;
  userId: string;
  occasion: OccasionType;
  guestCount: number;
  scheduledAt: Date;
  duration: number; // minutes
  budget: number;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  meal: MealPlan;
  ambiance: AmbianceConfig;
  workflow: WorkflowStep[];
  feedback?: GuestFeedback[];
  score?: number;
  createdAt: Date;
}

// ─── Meal Plan ────────────────────────────────────────────────────────────────

export interface MealPlan {
  id: string;
  name: string;
  cuisine: CuisineType;
  courses: Course[];
  totalPrepTime: number; // minutes
  difficulty: DifficultyLevel;
  servings: number;
  estimatedCost: number;
  drinkPairings: DrinkPairing[];
  dessertPairings: DessertOption[];
  dietaryInfo: DietaryRestriction[];
}

export interface Course {
  id: string;
  type: 'appetizer' | 'soup' | 'salad' | 'main' | 'side' | 'dessert' | 'drink';
  name: string;
  description: string;
  prepTime: number;
  cookTime: number;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  platingGuide: PlatingGuide;
  imageUrl?: string;
}

export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: 'produce' | 'protein' | 'dairy' | 'pantry' | 'spice' | 'beverage';
  isOptional: boolean;
  substitutes?: string[];
}

export interface RecipeStep {
  order: number;
  instruction: string;
  duration: number; // seconds
  technique?: string;
  tip?: string;
  temperature?: number;
  appliance?: Appliance;
}

export interface PlatingGuide {
  description: string;
  steps: string[];
  garnishes: string[];
  plateType: string;
  imageUrl?: string;
}

export interface DrinkPairing {
  name: string;
  type: 'wine' | 'cocktail' | 'mocktail' | 'beer' | 'spirit' | 'non-alcoholic';
  description: string;
  servingTemp?: string;
}

export interface DessertOption {
  name: string;
  description: string;
  prepTime: number;
}

// ─── Appliances ───────────────────────────────────────────────────────────────

export type Appliance =
  | 'oven'
  | 'stovetop'
  | 'microwave'
  | 'air-fryer'
  | 'instant-pot'
  | 'blender'
  | 'food-processor'
  | 'grill'
  | 'cast-iron'
  | 'sous-vide';

// ─── Workflow ─────────────────────────────────────────────────────────────────

export interface WorkflowStep {
  id: string;
  order: number;
  title: string;
  description: string;
  duration: number; // seconds
  category: 'prep' | 'cook' | 'plate' | 'serve' | 'ambiance' | 'setup';
  status: 'pending' | 'active' | 'completed' | 'skipped';
  courseId?: string;
  appliance?: Appliance;
  aiTip?: string;
  startedAt?: Date;
  completedAt?: Date;
}

// ─── Ambiance ────────────────────────────────────────────────────────────────

export interface AmbianceConfig {
  type: AmbianceType;
  lightingMood: string;
  colorPalette: string[];
  playlistTheme: string;
  tableSetup: string;
  scentSuggestion?: string;
  decorElements?: string[];
}

// ─── AI Responses ─────────────────────────────────────────────────────────────

export interface AIHostingPlan {
  eventId: string;
  summary: string;
  mealPlan: MealPlan;
  workflow: WorkflowStep[];
  ambiance: AmbianceConfig;
  totalTime: number;
  stressLevel: 'low' | 'medium' | 'high';
  confidenceScore: number;
  alternativeSuggestions?: string[];
}

export interface AIPlatingAnalysis {
  imageUrl: string;
  presentationScore: number; // 0-100
  symmetryScore: number;
  garnishScore: number;
  compositionScore: number;
  sauceScore: number;
  overallFeedback: string;
  improvements: PlatingImprovement[];
  restaurantComparison: string;
}

export interface PlatingImprovement {
  aspect: string;
  current: string;
  suggestion: string;
  priority: 'low' | 'medium' | 'high';
}

export interface AIIngredientScan {
  detectedIngredients: DetectedIngredient[];
  gourmetCombinations: GourmetIdea[];
  instantMealIdeas: MealIdea[];
  missingIngredients: string[];
}

export interface DetectedIngredient {
  name: string;
  confidence: number;
  category: Ingredient['category'];
  freshnessEstimate?: 'fresh' | 'good' | 'use-soon';
}

export interface GourmetIdea {
  name: string;
  description: string;
  ingredients: string[];
  difficulty: DifficultyLevel;
  prepTime: number;
  cuisineType: CuisineType;
  wowFactor: number; // 1-10
}

export interface MealIdea {
  name: string;
  description: string;
  prepTime: number;
  servings: number;
}

// ─── Occasion ─────────────────────────────────────────────────────────────────

export interface OccasionTemplate {
  id: string;
  type: OccasionType;
  name: string;
  tagline: string;
  description: string;
  imageUrl: string;
  gradient: string;
  prepTime: number; // minutes
  difficulty: DifficultyLevel;
  guestRange: [number, number];
  aestheticTags: string[];
  ambiance: AmbianceConfig;
  featuredMeals: string[];
  popularityScore: number;
}

// ─── Feedback ────────────────────────────────────────────────────────────────

export interface GuestFeedback {
  id: string;
  eventId: string;
  guestName?: string;
  foodRating: number;
  ambianceRating: number;
  hostingRating: number;
  overallRating: number;
  comment?: string;
  highlights: string[];
  submittedAt: Date;
}

// ─── Subscription ────────────────────────────────────────────────────────────

export interface SubscriptionPlan {
  tier: SubscriptionTier;
  name: string;
  price: number; // INR per month
  yearlyPrice: number;
  features: string[];
  aiRequestsPerMonth: number;
  eventsPerMonth: number;
  platingAnalysesPerMonth: number;
  fridgeScansPerMonth: number;
  hasEliteSupport: boolean;
  hasSocialSharing: boolean;
  hasCustomThemes: boolean;
}

// ─── API Response Wrappers ────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
