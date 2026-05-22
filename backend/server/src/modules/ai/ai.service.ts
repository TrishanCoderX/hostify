import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { randomUUID } from 'crypto';
import { writeFileSync, mkdirSync } from 'fs';
import { join, extname } from 'path';
import type {
  AIHostingPlan, AIPlatingAnalysis, AIIngredientScan,
  WorkflowStep, AmbianceConfig, MealPlan, Course, DrinkPairing,
} from '@hostify/types';
import { GenerateHostingPlanDto } from './dto/generate-hosting-plan.dto';
import { ScanIngredientsDto } from './dto/scan-ingredients.dto';

type AIProvider = 'gemini' | 'anthropic' | 'openai' | 'mock';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private openai: OpenAI | null = null;
  private anthropic: Anthropic | null = null;
  private gemini: GoogleGenerativeAI | null = null;
  private provider: AIProvider = 'mock';

  constructor(private config: ConfigService) {
    const geminiKey = this.config.get<string>('GEMINI_API_KEY') ?? '';
    const anthropicKey = this.config.get<string>('ANTHROPIC_API_KEY') ?? '';
    const openaiKey = this.config.get<string>('OPENAI_API_KEY') ?? '';

    if (geminiKey && geminiKey.startsWith('AIza') && !geminiKey.includes('...')) {
      this.gemini = new GoogleGenerativeAI(geminiKey);
      this.provider = 'gemini';
      this.logger.log('AI provider: Google Gemini');
    } else if (anthropicKey && anthropicKey.startsWith('sk-ant-') && !anthropicKey.includes('...')) {
      this.anthropic = new Anthropic({ apiKey: anthropicKey });
      this.provider = 'anthropic';
      this.logger.log('AI provider: Anthropic Claude');
    } else if (openaiKey && openaiKey.startsWith('sk-') && !openaiKey.includes('...')) {
      this.openai = new OpenAI({ apiKey: openaiKey });
      this.provider = 'openai';
      this.logger.log('AI provider: OpenAI GPT-4o');
    } else {
      this.provider = 'mock';
      this.logger.warn('OPENAI_API_KEY not configured — AI features will return mock data');
    }
  }

  // ─── Public methods ───────────────────────────────────────────────────────

  async generateHostingPlan(dto: GenerateHostingPlanDto, userId: string): Promise<AIHostingPlan> {
    if (this.provider === 'gemini') return this.geminiHostingPlan(dto, userId);
    if (this.provider === 'anthropic') return this.anthropicHostingPlan(dto, userId);
    if (this.provider === 'openai') return this.openaiHostingPlan(dto, userId);
    return this.mockHostingPlan(dto);
  }

  async analyzePlating(image: Express.Multer.File, userId: string): Promise<AIPlatingAnalysis> {
    const imageUrl = this.savePlatingImage(image);
    let result: AIPlatingAnalysis;
    if (this.provider === 'gemini') result = await this.geminiAnalyzePlating(image, userId);
    else if (this.provider === 'openai' && this.openai) result = await this.openaiAnalyzePlating(image, userId);
    else result = this.mockPlatingAnalysis(image);
    return { ...result, imageUrl };
  }

  private savePlatingImage(image: Express.Multer.File): string {
    const uploadsDir = join(process.cwd(), 'uploads', 'plating');
    mkdirSync(uploadsDir, { recursive: true });
    const ext = extname(image.originalname) || '.jpg';
    const filename = `${randomUUID()}${ext}`;
    writeFileSync(join(uploadsDir, filename), image.buffer);
    const port = this.config.get<string>('PORT') ?? '4000';
    return `http://localhost:${port}/uploads/plating/${filename}`;
  }

  async scanIngredients(image: Express.Multer.File, dto: ScanIngredientsDto): Promise<AIIngredientScan> {
    if (this.provider === 'gemini') return this.geminiScanIngredients(image);
    if (this.provider === 'openai' && this.openai) return this.openaiScanIngredients(image);
    return this.mockIngredientScan();
  }

  async getMealSuggestions(params: { ingredients: string[]; guestCount: number; timeAvailable: number }) {
    if (this.provider === 'openai' && this.openai) {
      const prompt = `Based on these ingredients: ${params.ingredients.join(', ')}
For ${params.guestCount} guests with ${params.timeAvailable} minutes available.
Generate 4 premium gourmet meal ideas as JSON: { "suggestions": [...] }`;
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.8,
        max_tokens: 1500,
      });
      return JSON.parse(completion.choices[0].message.content ?? '{"suggestions":[]}');
    }
    return { suggestions: [] };
  }

  async generateAmbiance(params: { occasionType: string; guestCount: number; style: string }) {
    if (this.provider === 'openai' && this.openai) {
      const prompt = `Generate luxury ambiance config for: ${params.occasionType}, ${params.guestCount} guests, ${params.style} style. Return JSON.`;
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.8,
        max_tokens: 1000,
      });
      return JSON.parse(completion.choices[0].message.content ?? '{}');
    }
    return {
      lightingMood: 'Warm amber, 15% brightness',
      lightingLevel: 15,
      colorPalette: ['#D4AF37', '#1A1A2E'],
      playlistTheme: 'Miles Davis & Norah Jones',
      tableSetup: 'Linen tablecloth, rose centrepiece, crystal wine glasses',
      scentSuggestion: 'Sandalwood & vanilla diffuser',
      decorElements: ['Pillar candles', 'Fresh white roses', 'Linen napkins'],
      dressCode: 'Smart casual',
      conversationStarters: ['What is the best meal you have ever had?', 'If you could dine anywhere in the world tonight, where would it be?'],
    };
  }

  // ─── Gemini integration ───────────────────────────────────────────────────

  private buildHostingPlanPrompt(dto: GenerateHostingPlanDto): string {
    return `You are JARVIS — a luxury home hosting AI. Generate a complete hosting plan.

Event:
- Occasion: ${dto.occasion}
- Guests: ${dto.guestCount}
- Time: ${dto.timeAvailable} minutes
- Budget: ₹${dto.budget}
- Cuisine: ${dto.cuisineType}
- Dietary: ${dto.dietaryRestrictions.join(', ') || 'None'}
- Appliances: ${dto.appliances.join(', ')}
- Ambiance: ${dto.ambianceStyle}

Return ONLY a valid JSON object (no markdown, no explanation, no code blocks) with this exact shape:
{
  "eventId": "uuid-string",
  "summary": "2-sentence elegant summary of the event plan",
  "confidenceScore": 92,
  "stressLevel": "low",
  "totalTime": ${dto.timeAvailable * 60},
  "mealPlan": {
    "id": "uuid-string",
    "name": "Meal name",
    "cuisine": "${dto.cuisineType}",
    "totalPrepTime": ${dto.timeAvailable},
    "difficulty": "medium",
    "servings": ${dto.guestCount},
    "estimatedCost": ${dto.budget},
    "courses": [
      { "id": "uuid", "type": "appetizer", "name": "Course name", "description": "Description", "prepTime": 10, "cookTime": 5, "ingredients": [], "steps": [], "platingGuide": { "description": "Plating description", "steps": [], "garnishes": [], "plateType": "White ceramic" } }
    ],
    "drinkPairings": [
      { "name": "Wine name", "type": "wine", "description": "Pairing note", "servingTemp": "chilled" }
    ],
    "dessertPairings": [],
    "dietaryInfo": []
  },
  "ambiance": {
    "type": "${dto.ambianceStyle}",
    "lightingMood": "Description of lighting",
    "colorPalette": ["#D4AF37"],
    "playlistTheme": "Music style",
    "tableSetup": "Table arrangement description",
    "scentSuggestion": "Fragrance recommendation",
    "decorElements": ["Element 1", "Element 2"]
  },
  "workflow": [
    { "id": "uuid", "order": 1, "title": "Step title", "description": "Detailed step instructions", "duration": 480, "category": "prep", "status": "active", "aiTip": "Professional chef insight" },
    { "id": "uuid", "order": 2, "title": "Step title", "description": "Detailed step instructions", "duration": 300, "category": "cook", "status": "pending", "aiTip": "Professional chef insight" }
  ],
  "aiTips": ["Tip 1", "Tip 2", "Tip 3"],
  "alternativeSuggestions": ["Alternative 1", "Alternative 2"]
}

Generate 7-9 workflow steps covering prep, cook, ambiance, and plate phases. First step status must be "active", all others "pending". Be specific, elegant, and professional.`;
  }

  private parseJsonResponse(text: string): any {
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    return JSON.parse(match ? match[0] : cleaned);
  }

  private async geminiHostingPlan(dto: GenerateHostingPlanDto, userId: string): Promise<AIHostingPlan> {
    try {
      const model = this.gemini!.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const result = await model.generateContent(this.buildHostingPlanPrompt(dto));
      const text = result.response.text();
      const parsed = this.parseJsonResponse(text);
      this.logger.log(`Gemini hosting plan generated for user ${userId}`);
      return parsed as AIHostingPlan;
    } catch (err) {
      this.logger.error('Gemini API error, falling back to mock', err);
      return this.mockHostingPlan(dto);
    }
  }

  private async geminiAnalyzePlating(image: Express.Multer.File, userId: string): Promise<AIPlatingAnalysis> {
    try {
      const model = this.gemini!.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const imagePart = { inlineData: { data: image.buffer.toString('base64'), mimeType: image.mimetype } };
      const prompt = `You are a Michelin-starred restaurant critic analyzing a food photograph.

First identify what dish or food item is shown. Then provide a detailed, dish-specific plating critique.

Return ONLY valid JSON (no markdown, no code blocks, no explanation):
{
  "dishIdentified": "brief description of what you see in the photo",
  "presentationScore": <integer 0-100>,
  "symmetryScore": <integer 0-100>,
  "garnishScore": <integer 0-100>,
  "compositionScore": <integer 0-100>,
  "sauceScore": <integer 0-100>,
  "overallFeedback": "2-3 sentences of dish-specific critique referencing the actual colours, proteins, sauces, and garnishes you observe",
  "improvements": [
    {"aspect":"specific aspect of THIS dish","current":"what you observe in the photo","suggestion":"specific actionable advice for THIS dish","priority":"low|medium|high"},
    {"aspect":"...","current":"...","suggestion":"...","priority":"..."},
    {"aspect":"...","current":"...","suggestion":"...","priority":"..."},
    {"aspect":"...","current":"...","suggestion":"...","priority":"..."}
  ],
  "restaurantComparison": "restaurant tier comparison based on the actual plating you observe"
}

Be specific to what you see — reference the actual dish, its colours, textures, and arrangement. Do not give generic advice.`;
      const result = await model.generateContent([prompt, imagePart]);
      const parsed = this.parseJsonResponse(result.response.text());
      this.logger.log(`Gemini plating analyzed for user ${userId}: ${parsed.dishIdentified ?? 'unknown dish'}`);
      return { imageUrl: '', ...parsed } as AIPlatingAnalysis; // imageUrl overridden by wrapper
    } catch (err) {
      this.logger.error('Gemini plating API error, falling back to image-seeded mock', err);
      return this.mockPlatingAnalysis(image);
    }
  }

  private async geminiScanIngredients(image: Express.Multer.File): Promise<AIIngredientScan> {
    try {
      const model = this.gemini!.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const imagePart = { inlineData: { data: image.buffer.toString('base64'), mimeType: image.mimetype } };
      const prompt = `Identify all food ingredients in this image. Return ONLY valid JSON:
{
  "detectedIngredients": [{"name":"...","confidence":0.9,"category":"produce|protein|dairy|pantry|spice|beverage","freshnessEstimate":"fresh|good|use-soon"}],
  "gourmetCombinations": [{"name":"...","description":"...","ingredients":[],"difficulty":"easy|medium|hard","prepTime":20,"cuisineType":"italian","wowFactor":8}],
  "instantMealIdeas": [{"name":"...","description":"...","prepTime":20,"servings":2}],
  "missingIngredients": ["..."]
}`;
      const result = await model.generateContent([prompt, imagePart]);
      return this.parseJsonResponse(result.response.text()) as AIIngredientScan;
    } catch (err) {
      this.logger.error('Gemini scan error, falling back to mock', err);
      return this.mockIngredientScan();
    }
  }

  // ─── Anthropic integration ────────────────────────────────────────────────

  private async anthropicHostingPlan(dto: GenerateHostingPlanDto, userId: string): Promise<AIHostingPlan> {
    try {
      const message = await this.anthropic!.messages.create({
        model: 'claude-opus-4-7',
        max_tokens: 4096,
        system: 'You are an expert luxury hosting AI. Return ONLY valid JSON, no markdown, no explanation.',
        messages: [{ role: 'user', content: this.buildHostingPlanPrompt(dto) }],
      });
      const text = message.content[0].type === 'text' ? message.content[0].text : '{}';
      const result = this.parseJsonResponse(text);
      this.logger.log(`Anthropic hosting plan generated for user ${userId}`);
      return result as AIHostingPlan;
    } catch (err) {
      this.logger.error('Anthropic API error, falling back to mock', err);
      return this.mockHostingPlan(dto);
    }
  }

  // ─── OpenAI integration ───────────────────────────────────────────────────

  private async openaiHostingPlan(dto: GenerateHostingPlanDto, userId: string): Promise<AIHostingPlan> {
    const prompt = `You are JARVIS for luxury home hosting. Generate a complete hosting plan as JSON.

Event: ${dto.occasion}, ${dto.guestCount} guests, ${dto.timeAvailable}min, ₹${dto.budget}, ${dto.cuisineType} cuisine, ${dto.ambianceStyle} ambiance.

Return JSON with: eventId, summary, confidenceScore, stressLevel, totalTime, mealPlan (with courses and drinkPairings), ambiance, workflow (7-9 steps with id/order/title/description/duration/category/status/aiTip), aiTips, alternativeSuggestions.

First workflow step status: "active", all others: "pending". Focus on restaurant-quality execution.`;

    try {
      const completion = await this.openai!.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: 'Expert luxury hosting AI. Return only valid JSON.' },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
        max_tokens: 4000,
      });
      const result = JSON.parse(completion.choices[0].message.content ?? '{}');
      this.logger.log(`OpenAI hosting plan generated for user ${userId}`);
      return result as AIHostingPlan;
    } catch (err) {
      this.logger.error('OpenAI API error, falling back to mock', err);
      return this.mockHostingPlan(dto);
    }
  }

  private async openaiAnalyzePlating(image: Express.Multer.File, userId: string): Promise<AIPlatingAnalysis> {
    const base64Image = image.buffer.toString('base64');
    const mimeType = image.mimetype as 'image/jpeg' | 'image/png' | 'image/webp';
    const response = await this.openai!.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are a Michelin-starred restaurant critic. Analyze dish presentations with surgical precision. Return only valid JSON.' },
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64Image}`, detail: 'high' } },
            { type: 'text', text: `Return JSON: { "presentationScore": 0-100, "symmetryScore": 0-100, "garnishScore": 0-100, "compositionScore": 0-100, "sauceScore": 0-100, "overallFeedback": "...", "improvements": [{"aspect":"...","current":"...","suggestion":"...","priority":"low|medium|high"}], "restaurantComparison": "..." }` },
          ],
        },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 1500,
    });
    const result = JSON.parse(response.choices[0].message.content ?? '{}');
    this.logger.log(`Plating analyzed for user ${userId}`);
    return { imageUrl: '', ...result } as AIPlatingAnalysis;
  }

  private async openaiScanIngredients(image: Express.Multer.File): Promise<AIIngredientScan> {
    const base64Image = image.buffer.toString('base64');
    const mimeType = image.mimetype as 'image/jpeg' | 'image/png';
    const response = await this.openai!.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are a professional chef and ingredient detection AI. Return only valid JSON.' },
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64Image}`, detail: 'high' } },
            { type: 'text', text: 'Identify all ingredients visible and return JSON with detectedIngredients, gourmetCombinations, instantMealIdeas, missingIngredients.' },
          ],
        },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 2000,
    });
    return JSON.parse(response.choices[0].message.content ?? '{}') as AIIngredientScan;
  }

  // ─── Mock data ────────────────────────────────────────────────────────────

  private mockHostingPlan(dto: GenerateHostingPlanDto): AIHostingPlan {
    const cuisineData = this.getCuisineData(dto.cuisineType, dto.occasion, dto.guestCount);

    const mealPlan: MealPlan = {
      id: randomUUID(),
      name: cuisineData.mealName,
      cuisine: dto.cuisineType as any,
      totalPrepTime: dto.timeAvailable,
      difficulty: 'medium',
      servings: dto.guestCount,
      estimatedCost: dto.budget,
      courses: cuisineData.courses,
      drinkPairings: cuisineData.drinkPairings,
      dessertPairings: [],
      dietaryInfo: dto.dietaryRestrictions as any[],
    };

    const ambiance: AmbianceConfig = this.getAmbianceConfig(dto.ambianceStyle, dto.cuisineType);

    const workflow: WorkflowStep[] = cuisineData.steps.map((s, i) => ({
      id: randomUUID(),
      order: i + 1,
      title: s.title,
      description: s.description,
      duration: s.duration,
      category: s.category as WorkflowStep['category'],
      status: i === 0 ? 'active' : 'pending',
      aiTip: s.aiTip,
      appliance: s.appliance as any,
    }));

    return {
      eventId: randomUUID(),
      summary: cuisineData.summary(dto.guestCount, dto.timeAvailable),
      confidenceScore: 92,
      stressLevel: dto.timeAvailable < 30 ? 'high' : dto.timeAvailable < 60 ? 'medium' : 'low',
      totalTime: dto.timeAvailable * 60,
      mealPlan,
      ambiance,
      workflow,
      aiTips: cuisineData.aiTips,
      alternativeSuggestions: cuisineData.alternatives,
    } as any;
  }

  private getCuisineData(cuisine: string, occasion: string, guestCount: number) {
    const data: Record<string, any> = {
      italian: {
        mealName: 'Truffle Risotto & Pan-Seared Branzino',
        summary: (g: number, t: number) =>
          `A 3-course Italian experience crafted for ${g} — truffle risotto, pan-seared branzino with caper butter, and a silky tiramisu. Ready in ${t} minutes.`,
        courses: this.buildCourses([
          { type: 'appetizer', name: 'Burrata with Heirloom Tomatoes', description: 'Creamy burrata on a bed of marinated heirloom tomatoes, torn basil, and aged balsamic.', prepTime: 8, cookTime: 2 },
          { type: 'main', name: 'Truffle Risotto & Branzino', description: 'All\'onda risotto with black truffle oil and aged parmesan, alongside crispy-skinned branzino with lemon-caper pan sauce.', prepTime: 15, cookTime: 30 },
          { type: 'dessert', name: 'Classic Tiramisu', description: 'Mascarpone cream layered with espresso-soaked savoiardi, dusted with Valrhona cocoa.', prepTime: 20, cookTime: 0 },
        ], guestCount),
        drinkPairings: [
          { name: 'Barolo 2019', type: 'wine', description: 'Rich Nebbiolo tannins complement the umami depth of truffle and seared fish.', servingTemp: '16–18°C' },
          { name: 'Pinot Grigio delle Venezie', type: 'wine', description: 'Crisp minerality cuts through the richness of burrata and risotto.', servingTemp: 'well chilled' },
        ] as DrinkPairing[],
        steps: [
          { title: 'Mise en place', description: 'Slice shallots, mince garlic, zest lemon, pick herbs. Pat branzino fillets completely dry — bone-dry skin is essential for a crispy sear.', duration: 480, category: 'prep', aiTip: 'Moisture is the enemy of a golden sear. Press fillets between paper towels for at least 5 minutes.', appliance: 'stovetop' },
          { title: 'Start risotto base', description: 'Melt butter in a wide heavy pan, sweat shallots and garlic on medium-low until completely translucent — about 6 minutes.', duration: 360, category: 'cook', aiTip: 'A wide, heavy-bottomed pan maximises surface area for even, controlled heat throughout the cook.', appliance: 'stovetop' },
          { title: 'Toast arborio & deglaze', description: 'Add arborio to the pan, toast 2 minutes stirring. Pour in 150ml dry white wine, stir continuously until fully absorbed.', duration: 300, category: 'cook', aiTip: 'Toasting the rice before liquid creates a nutty, closed-grain base — the structural foundation of great risotto.', appliance: 'stovetop' },
          { title: 'Ladle warm stock', description: 'Add warm stock one ladle at a time, stirring gently after each addition. Repeat for 18 minutes total.', duration: 1080, category: 'cook', aiTip: 'Keep stock at a gentle simmer — cold stock shocks the rice and breaks the starch release rhythm.', appliance: 'stovetop' },
          { title: 'Sear branzino skin-side', description: 'High heat, 1 tbsp olive oil. Lay fillets skin-down, press flat with a spatula for 30 seconds. Sear 3–4 min undisturbed until golden and releases naturally.', duration: 360, category: 'cook', aiTip: 'Do not move the fish. The skin releases on its own when the crust is fully formed — trust the process.', appliance: 'stovetop' },
          { title: 'Set ambiance', description: 'Dim lights to 15%, light candles, start playlist. Warm serving plates in oven at 80°C.', duration: 180, category: 'ambiance', aiTip: 'Cold plates drop dish temperature in under 60 seconds. Warm plates change everything.' },
          { title: 'Finish risotto', description: 'Off heat — fold in parmesan, 2 tbsp cold butter, and truffle oil. Season to taste. Risotto should flow slowly like a wave.', duration: 120, category: 'cook', aiTip: 'Mantecatura (the butter emulsion) must happen off heat. Heat breaks the fat and turns it greasy.', appliance: 'stovetop' },
          { title: 'Rest branzino & build sauce', description: 'Flip branzino, rest 2 min on a warm rack. Deglaze pan with lemon juice and capers for a quick pan sauce.', duration: 180, category: 'cook', aiTip: 'The fond on the pan is pure flavour — deglaze immediately while it\'s still hot.', appliance: 'stovetop' },
          { title: 'Plate & present', description: 'Spoon risotto left-centre, lay branzino skin-up on the right. Drizzle caper sauce over fish, finish with a lemon wheel and fresh dill.', duration: 180, category: 'plate', aiTip: 'Skin-side up always — it stays crispy longer and presents a stunning golden surface.' },
        ],
        aiTips: ['Prepare mise en place 45 min before guests arrive', 'Risotto cannot wait — plate it the moment it reaches all\'onda consistency', 'Serve burrata at room temperature for maximum creaminess'],
        alternatives: ['Lobster linguine if branzino unavailable', 'Porcini risotto as a mushroom-forward vegetarian option'],
      },

      japanese: {
        mealName: 'Miso-Glazed Black Cod & Dashi Udon',
        summary: (g: number, t: number) =>
          `A refined Japanese menu for ${g} — miso-glazed black cod, handmade dashi broth udon, and yuzu panna cotta. Precision and restraint in every step. ${t} minutes from mise en place to table.`,
        courses: this.buildCourses([
          { type: 'appetizer', name: 'Edamame with Black Sesame & Sea Salt', description: 'Blanched edamame tossed with toasted black sesame and fleur de sel — clean and precise.', prepTime: 5, cookTime: 3 },
          { type: 'main', name: 'Miso-Glazed Black Cod', description: 'Nobu-style black cod marinated 24h in white miso, mirin, and sake. Broiled to caramelised perfection.', prepTime: 10, cookTime: 15 },
          { type: 'dessert', name: 'Yuzu Panna Cotta', description: 'Silky panna cotta infused with fresh yuzu zest, set firm and served with a yuzu curd centre.', prepTime: 15, cookTime: 5 },
        ], guestCount),
        drinkPairings: [
          { name: 'Junmai Daiginjo Sake', type: 'non-alcoholic', description: 'Floral and clean — its delicate umami mirrors the depth of aged white miso.', servingTemp: 'chilled' },
          { name: 'Asahi Super Dry', type: 'beer', description: 'Crisp carbonation cuts through the richness of the miso-glazed cod perfectly.', servingTemp: 'ice cold' },
        ] as DrinkPairing[],
        steps: [
          { title: 'Mise en place', description: 'Prep all ingredients: slice negi, grate daikon and ginger, portion cod. Combine miso, mirin, sake, and sugar for the marinade.', duration: 600, category: 'prep', aiTip: 'Japanese cooking rewards immaculate prep. Every element should be in place before heat touches anything.' },
          { title: 'Marinate cod', description: 'Coat cod fillets generously in the white miso marinade. Even a 30-minute marinade transforms the fish — longer is better.', duration: 300, category: 'prep', aiTip: 'The sugar in the marinade is what creates the deeply caramelised glaze under the broiler. Do not skip it.' },
          { title: 'Prepare dashi stock', description: 'Cold-steep kombu in cold water for 20 min, then bring to 60°C. Add katsuobushi, steep 5 min, strain. Never boil.', duration: 480, category: 'cook', aiTip: 'Dashi above 80°C becomes bitter. Temperature control is the entire craft of Japanese stock-making.', appliance: 'stovetop' },
          { title: 'Cook udon', description: 'Boil udon in unsalted water 8–10 minutes. Rinse in cold water to stop cooking, toss lightly with sesame oil.', duration: 480, category: 'cook', aiTip: 'Rinse udon thoroughly — surface starch makes the broth cloudy and changes the texture.', appliance: 'stovetop' },
          { title: 'Broil miso cod', description: 'Wipe excess marinade from cod — glaze burns if too thick. Broil on high, 5–6 minutes each side until deep amber caramelisation.', duration: 360, category: 'cook', aiTip: 'Wipe off excess miso before broiling. Thick marinade chars instead of caramelises.', appliance: 'oven' },
          { title: 'Set ambiance', description: 'Minimalist table: white plates, single bamboo stem, low candlelight. Start a koto and jazz playlist.', duration: 180, category: 'ambiance', aiTip: 'Japanese aesthetics: negative space is as important as what\'s on the plate. Clear the table of clutter.' },
          { title: 'Assemble dashi udon', description: 'Warm dashi with soy and mirin. Divide udon into bowls, ladle hot dashi. Garnish with nori, negi, togarashi, and a soft-poached egg.', duration: 240, category: 'plate', aiTip: 'Serve dashi udon immediately — noodles continue absorbing broth and lose their texture within minutes.' },
          { title: 'Plate cod & present', description: 'Rest cod 1 min. Place on a warmed ceramic plate, garnish with pickled ginger, microgreens, and yuzu kosho on the side.', duration: 120, category: 'plate', aiTip: 'White or grey plates showcase the caramel glaze of the cod most effectively. Avoid dark ceramics.' },
        ],
        aiTips: ['If cod unavailable, salmon belly is an excellent substitute', 'Prepare panna cotta the night before — it must set for 4+ hours', 'Temperature control is the soul of Japanese cooking — use a thermometer'],
        alternatives: ['Teriyaki chicken thighs as a more accessible alternative', 'Vegetarian variation: miso-glazed aubergine with tofu dashi'],
      },

      french: {
        mealName: 'Duck Confit & Pommes Sarladaises',
        summary: (g: number, t: number) =>
          `Classic French bistro for ${g} guests — slow duck confit with crispy skin, garlic-and-duck-fat potatoes, and a chocolate fondant finish. Executed in ${t} minutes.`,
        courses: this.buildCourses([
          { type: 'appetizer', name: 'French Onion Soup Gratinée', description: 'Deeply caramelised onion broth, topped with a croûton raft and melted Gruyère.', prepTime: 10, cookTime: 45 },
          { type: 'main', name: 'Duck Confit & Pommes Sarladaises', description: 'Duck legs slow-cured in salt and herbs, then confit in duck fat until silky. Served with potatoes cooked in the same fat with garlic and parsley.', prepTime: 20, cookTime: 30 },
          { type: 'dessert', name: 'Chocolate Fondant', description: 'Valrhona 72% dark chocolate fondant — crisp shell, molten centre. Served with crème fraîche.', prepTime: 15, cookTime: 12 },
        ], guestCount),
        drinkPairings: [
          { name: 'Burgundy Pinot Noir', type: 'wine', description: 'Earthy, silky tannins are the classic companion for duck confit.', servingTemp: '15–17°C' },
          { name: 'Ricard & Water', type: 'cocktail', description: 'Classic French apéritif — anise-forward, opens the palate beautifully.', servingTemp: 'chilled' },
        ] as DrinkPairing[],
        steps: [
          { title: 'Mise en place', description: 'Score duck skin, trim excess fat, render duck fat in a pan. Peel and slice potatoes 3mm thick on a mandoline.', duration: 540, category: 'prep', aiTip: 'Score the skin to allow fat to render without the skin puckering.', appliance: 'stovetop' },
          { title: 'Caramelise onions', description: 'Thinly slice 4 large onions. Cook on medium-low in butter for 35–40 min, stirring every 5 min. They should be deep mahogany, not burnt.', duration: 2400, category: 'cook', aiTip: 'There is no shortcut for caramelised onions. Medium-low heat, patience, and frequent stirring.', appliance: 'stovetop' },
          { title: 'Sear duck confit', description: 'Pat duck completely dry. Place skin-down in a cold pan — bring heat up slowly to render fat before crisping. 8–10 min until skin is lacquered and crisped.', duration: 600, category: 'cook', aiTip: 'Starting in a cold pan allows the fat to render slowly before crisping — hot pan yields uneven rendering.', appliance: 'stovetop' },
          { title: 'Pommes Sarladaises', description: 'Layer potato slices in rendered duck fat with garlic. Roast at 190°C for 25 min, flipping halfway, until golden and crispy.', duration: 1500, category: 'cook', aiTip: 'Duck fat is the essential ingredient. Olive oil produces an inferior, greasy result.', appliance: 'oven' },
          { title: 'French onion soup assembly', description: 'Deglaze onions with cognac, add beef stock and thyme. Simmer 15 min. Ladle into oven-safe bowls, top with baguette and Gruyère.', duration: 900, category: 'cook', aiTip: 'Gratiné under the broiler — not in the oven — for a proper bubble and brown.', appliance: 'oven' },
          { title: 'Prepare fondant batter', description: 'Melt chocolate and butter, whisk in eggs and sugar. Fold in flour. Pour into buttered moulds. Refrigerate until ready.', duration: 600, category: 'prep', aiTip: 'Cold batter from the fridge goes into a very hot oven — that temperature differential creates the molten centre.' },
          { title: 'Set ambiance', description: 'White tablecloth, small bouquet, candelabra. Start Édith Piaf or Miles Davis. Wine to temperature.', duration: 180, category: 'ambiance', aiTip: 'Burgundy needs 20 minutes to breathe. Decant now if you have a decanter.' },
          { title: 'Bake fondants & plate', description: 'Bake fondants at 200°C for exactly 10–12 min. Rest 1 min. Duck on plates, potatoes alongside with scattered fresh parsley. Invert fondant into bowls.', duration: 720, category: 'cook', aiTip: 'Fondant timing is everything — every oven varies. Do a test fondant if this is your first time.', appliance: 'oven' },
          { title: 'Final plating', description: 'Plate duck with pommes, deglaze the duck pan for a sauce. Finish with fleur de sel and fresh thyme.', duration: 180, category: 'plate', aiTip: 'The pan deglaze is your sauce — a splash of cognac and chicken stock, reduced 2 minutes.' },
        ],
        aiTips: ['Duck confit can be pre-made 3 days ahead — just crisp the skin to order', 'Caramelise onions the day before to save time', 'Fondants can be prepped up to 2 hours ahead and refrigerated'],
        alternatives: ['Chicken thighs as a widely available duck substitute', 'Vegetarian: mushroom bourguignon with the same Burgundy pairing'],
      },

      korean: {
        mealName: 'Korean BBQ Banchan Feast',
        summary: (g: number, t: number) =>
          `An interactive Korean BBQ experience for ${g} — marinated galbi short ribs, samgyeopsal pork belly, 6 banchan sides, and a doenjang jjigae to start. ${t} minutes of flavour-layered luxury.`,
        courses: this.buildCourses([
          { type: 'soup', name: 'Doenjang Jjigae', description: 'Rich fermented soybean paste stew with tofu, zucchini, shiitake mushrooms, and scallions.', prepTime: 10, cookTime: 20 },
          { type: 'main', name: 'Galbi & Samgyeopsal', description: 'Flanken-cut short ribs marinated overnight in Asian pear, soy, sesame, and brown sugar. Pork belly sliced thick, grilled over charcoal.', prepTime: 15, cookTime: 20 },
          { type: 'side', name: '6 Banchan', description: 'Kimchi, japchae, kongnamul, gamja jorim, spinach sigeumchi-namul, and pickled daikon.', prepTime: 30, cookTime: 15 },
        ], guestCount),
        drinkPairings: [
          { name: 'Hite Extra Cold', type: 'beer', description: 'Ice-cold Korean lager is the authentic BBQ companion — crisp, clean, and endlessly refreshing.', servingTemp: 'ice cold' },
          { name: 'Chamisul Soju', type: 'spirit', description: 'Traditional Korean spirit — sip neat or mix with beer (somaek) for the authentic social experience.', servingTemp: 'chilled' },
        ] as DrinkPairing[],
        steps: [
          { title: 'Mise en place', description: 'Slice all vegetables, prepare gochujang sauces, mix galbi marinade (Asian pear, soy, sesame, garlic, ginger, sugar). Portion proteins.', duration: 720, category: 'prep', aiTip: 'Korean BBQ is fundamentally a social, interactive meal. Prep everything in advance so you eat and cook with guests.' },
          { title: 'Prepare banchan', description: 'Blanch spinach, dress kongnamul. Simmer gamja jorim until glazed. Plate kimchi and daikon pickles from ferment.', duration: 900, category: 'prep', aiTip: 'All banchan can and should be made ahead — they improve overnight as flavours develop.' },
          { title: 'Make doenjang jjigae', description: 'Sauté anchovy and garlic in sesame oil, add doenjang paste, dissolve in dashi. Add tofu and vegetables, simmer 15 min.', duration: 1200, category: 'cook', aiTip: 'Doenjang, like miso, should never be boiled vigorously — gentle simmering preserves the complex, living flavour.', appliance: 'stovetop' },
          { title: 'Prepare grill & table setup', description: 'Heat tabletop grill or cast-iron to high. Set scissor station, dipping sauces, ssam vegetables (lettuce, perilla), and rice.', duration: 300, category: 'setup', aiTip: 'The grill is the centrepiece. Ensure it\'s screaming hot before meat touches it for maximum Maillard reaction.', appliance: 'grill' },
          { title: 'Grill samgyeopsal', description: 'Grill pork belly at high heat 3–4 min per side until deeply caramelised. Use scissors to cut into bite-sized pieces directly on the grill.', duration: 480, category: 'cook', aiTip: 'Samgyeopsal fat must render completely before flipping — a pale, flabby result is from insufficient heat.', appliance: 'grill' },
          { title: 'Grill galbi', description: 'Short ribs over maximum heat, 2–3 min per side — they cook fast due to the thin cut. Caramelised glaze, not charred.', duration: 360, category: 'cook', aiTip: 'The Asian pear in the marinade tenderises the meat — but over-marinating beyond 24h can make it mushy.', appliance: 'grill' },
          { title: 'Set ambiance', description: 'K-pop or Korean jazz playlist, low warm lighting. Arrange all banchan bowls around the grill as centrepiece. Chill soju.', duration: 240, category: 'ambiance', aiTip: 'Korean dining is communal and generous — abundance of dishes creates the authentic feasting atmosphere.' },
          { title: 'Present & serve', description: 'Serve jjigae in individual stone bowls with lids to retain heat. Place meat on grill for guests. Demonstrate ssam wrapping with the first piece.', duration: 300, category: 'serve', aiTip: 'Teaching guests the ssam wrap (lettuce + rice + meat + sauce in one bite) is part of the experience.' },
        ],
        aiTips: ['Galbi and pork belly marinade is best at 12–24 hours — start the night before', 'All banchan can be prepared a day ahead', 'Use scissors for cutting meat on the grill — an essential Korean BBQ tool'],
        alternatives: ['Chicken dakgalbi if short ribs are unavailable', 'Mushroom and tofu skins as vegetarian grill options'],
      },

      indian: {
        mealName: 'Butter Chicken & Lamb Rogan Josh',
        summary: (g: number, t: number) =>
          `A north Indian feast for ${g} — silky butter chicken, aromatic lamb rogan josh, garlic naan from the tandoor, and a saffron kheer finale. The full flavour journey in ${t} minutes.`,
        courses: this.buildCourses([
          { type: 'appetizer', name: 'Chaat Platter', description: 'Papdi chaat with whipped yoghurt, tamarind chutney, pomegranate, and sev — a symphony of sweet, sour, spice, and crunch.', prepTime: 15, cookTime: 0 },
          { type: 'main', name: 'Butter Chicken & Lamb Rogan Josh', description: 'Charred tandoori chicken in a velvet tomato-cream makhani sauce. Alongside: slow-braised Kashmiri lamb with whole spices and dried Kashmiri chilies.', prepTime: 20, cookTime: 45 },
          { type: 'dessert', name: 'Saffron Kheer', description: 'Slow-cooked rice pudding with Kesar saffron, cardamom, pistachio, and rose water — served warm or chilled.', prepTime: 5, cookTime: 40 },
        ], guestCount),
        drinkPairings: [
          { name: 'Mango Lassi', type: 'non-alcoholic', description: 'Thick, sweet, and cooling — dairy tempers spice heat while the mango adds tropical sweetness.', servingTemp: 'chilled' },
          { name: 'Kingfisher Premium', type: 'beer', description: 'Light Indian lager that pairs perfectly with complex spiced dishes without overwhelming them.', servingTemp: 'ice cold' },
        ] as DrinkPairing[],
        steps: [
          { title: 'Mise en place', description: 'Prepare all masalas: bloom whole spices in dry pan. Marinate chicken in yoghurt-tandoori mix. Dice onions, tomatoes, ginger-garlic paste.', duration: 720, category: 'prep', aiTip: 'Blooming dry spices in a hot dry pan for 30 seconds unlocks volatile oils and deepens every subsequent flavour.' },
          { title: 'Start saffron kheer', description: 'Rinse basmati rice, simmer in full-fat milk on lowest heat, stirring every 10 min. Bloom saffron in warm milk separately.', duration: 600, category: 'cook', aiTip: 'Kheer must never rush — only low heat creates the thick, creamy reduction without scorching.', appliance: 'stovetop' },
          { title: 'Sear lamb for rogan josh', description: 'Brown lamb pieces in very hot ghee in batches — do not crowd the pan. Deep brown crust builds the flavour foundation of the braise.', duration: 600, category: 'cook', aiTip: 'Sear in small batches and give the lamb space. Crowded lamb steams instead of searing — pale, flavourless result.', appliance: 'stovetop' },
          { title: 'Build rogan josh gravy', description: 'In the same pan, add whole spices, fried onions, ginger-garlic, and soaked Kashmiri chilies. Braise lamb in yoghurt-tomato base 35 min.', duration: 2100, category: 'cook', aiTip: 'Kashmiri chili gives colour without excessive heat — it\'s the secret to rogan josh\'s deep red without burning.', appliance: 'stovetop' },
          { title: 'Char and build makhani', description: 'Grill marinated chicken until charred. In a separate pan, cook onion-tomato-cashew masala 20 min, blend smooth, add cream and butter.', duration: 1200, category: 'cook', aiTip: 'The smoky char from the grill is what makes butter chicken — the makhani sauce is only half the dish.', appliance: 'grill' },
          { title: 'Prepare garlic naan', description: 'Stretch dough, load with garlic and butter. Cook in a screaming-hot cast iron pan — flip once bubbles appear for the char.', duration: 480, category: 'cook', aiTip: 'A cast iron pan at maximum heat is the home equivalent of a tandoor — do not use medium heat.', appliance: 'cast-iron' },
          { title: 'Set ambiance', description: 'Warm lighting, Bollywood jazz or classical sitar playlist. Set small bowls and sharing plates — Indian dining is communal by nature.', duration: 240, category: 'ambiance', aiTip: 'Indian dining culture is built around abundance and sharing. More dishes on the table always looks better.' },
          { title: 'Finish & plate', description: 'Finish butter chicken with fenugreek leaf (kasuri methi) — non-negotiable. Garnish rogan josh with fried shallots. Plate on thali with rice, raita, and pickles.', duration: 300, category: 'plate', aiTip: 'Kasuri methi at the final moment is the signature of an authentic makhani. It is non-negotiable.' },
        ],
        aiTips: ['Rogan josh improves dramatically overnight — make it a day ahead if possible', 'Naan must be served instantly — it goes cold and tough within minutes', 'Kheer can be made hours ahead and refrigerated'],
        alternatives: ['Paneer makhani as a vegetarian butter chicken substitute', 'Lamb can be replaced with bone-in chicken for shorter cook time'],
      },

      mediterranean: {
        mealName: 'Slow-Roasted Lamb & Mezze Spread',
        summary: (g: number, t: number) =>
          `A sun-soaked Mediterranean feast for ${g} — slow-roasted lamb shoulder, a generous mezze spread, and baklava finale. Abundant, convivial, and spectacular in ${t} minutes.`,
        courses: this.buildCourses([
          { type: 'appetizer', name: 'Mezze Spread', description: 'House hummus, smoky baba ghanoush, tzatziki, warm pita, olives, and marinated feta — the Mediterranean greeting.', prepTime: 20, cookTime: 30 },
          { type: 'main', name: 'Slow-Roasted Lamb Shoulder', description: 'Lamb shoulder rubbed with preserved lemon, harissa, and za\'atar, slow-roasted until it pulls apart at a touch.', prepTime: 15, cookTime: 60 },
          { type: 'dessert', name: 'Baklava with Orange Blossom', description: 'Crisp phyllo layers with walnuts and pistachios, soaked in orange blossom and rose water honey syrup.', prepTime: 25, cookTime: 30 },
        ], guestCount),
        drinkPairings: [
          { name: 'Assyrtiko White Wine', type: 'wine', description: 'Volcanic Greek white — mineral, saline, and bright. Perfect with seafood mezze and lamb.', servingTemp: 'well chilled' },
          { name: 'Mint Lemonade', type: 'non-alcoholic', description: 'Fresh-pressed lemon with bruised mint and honey — quintessentially Mediterranean and endlessly refreshing.', servingTemp: 'over ice' },
        ] as DrinkPairing[],
        steps: [
          { title: 'Mise en place', description: 'Score lamb deeply, prepare harissa-preserved lemon rub. Soak chickpeas if making from scratch. Prep all mezze vegetables and herbs.', duration: 720, category: 'prep', aiTip: 'Score lamb all the way to the bone — the rub must penetrate the interior to season the pulled meat.' },
          { title: 'Slow-roast lamb', description: 'Rub lamb generously, place on a bed of onions and tomatoes. Cover tightly and roast at 160°C for 3.5–4 hours until completely tender.', duration: 3600, category: 'cook', aiTip: 'The covering is essential — it traps steam that slowly breaks down collagen into silky gelatin.', appliance: 'oven' },
          { title: 'Make hummus', description: 'Blend cooked chickpeas with tahini, lemon, garlic, and ice water until completely smooth. Season generously, drizzle olive oil.', duration: 600, category: 'prep', aiTip: 'Ice water in the blender — not warm — creates a lighter, creamier hummus. The temperature contrast matters.', appliance: 'blender' },
          { title: 'Smoke baba ghanoush', description: 'Char whole aubergines directly over a gas flame until completely blackened. Scoop flesh, drain, mix with tahini, garlic, and lemon.', duration: 720, category: 'cook', aiTip: 'The charring must be complete — partial charring means partial smoke flavour. Turn every 2 minutes for even blackening.', appliance: 'stovetop' },
          { title: 'Prepare tabbouleh & tzatziki', description: 'Fine bulgur soaked, mixed with abundant parsley, mint, tomato, and lemon. Tzatziki: strained yoghurt with grated cucumber, garlic, dill.', duration: 480, category: 'prep', aiTip: 'Wring the cucumber completely dry before adding to tzatziki — excess moisture thins it immediately.' },
          { title: 'Set ambiance', description: 'Warm white tablecloth, terracotta dishes, olive oil bottles as centrepieces. Greek or Flamenco guitar playlist. Set mezze spread as the table centrepiece.', duration: 300, category: 'ambiance', aiTip: 'Mediterranean hospitality is about abundance — more dishes, generous pours, and a table that overflows.' },
          { title: 'Rest and pull lamb', description: 'Remove lamb from oven, rest 20 min covered. Pull into large, luxurious chunks. Strain pan juices into a sauce.', duration: 1200, category: 'cook', aiTip: 'Pull lamb directly at the table for theatre — guests watching the meat fall apart is a powerful moment.' },
          { title: 'Plate & serve', description: 'Set mezze on sharing boards first. Bring lamb to the table whole, pull in front of guests. Drizzle with pan sauce and scatter fresh herbs.', duration: 300, category: 'plate', aiTip: 'Always serve mezze 10–15 min before the main to create the communal, unhurried feeling of Mediterranean dining.' },
        ],
        aiTips: ['Lamb can be slow-roasted a day ahead and reheated wrapped — it gets better', 'All mezze can be made hours ahead — they\'re best at room temperature', 'Baklava requires no reheating — make it the day before'],
        alternatives: ['Slow-roasted chicken thighs if lamb is unavailable', 'Roasted aubergine moussaka as a rich vegetarian centrepiece'],
      },
    };

    return data[cuisine] ?? data['italian'];
  }

  private buildCourses(
    specs: { type: string; name: string; description: string; prepTime: number; cookTime: number }[],
    servings: number,
  ): Course[] {
    return specs.map((s) => ({
      id: randomUUID(),
      type: s.type as Course['type'],
      name: s.name,
      description: s.description,
      prepTime: s.prepTime,
      cookTime: s.cookTime,
      ingredients: [],
      steps: [],
      platingGuide: { description: `Elegant plating for ${s.name}`, steps: [], garnishes: [], plateType: 'White ceramic' },
    }));
  }

  private getAmbianceConfig(style: string, cuisine: string): AmbianceConfig {
    const configs: Record<string, AmbianceConfig> = {
      romantic: {
        type: 'romantic',
        lightingMood: 'Warm amber candlelight, 15% brightness',
        colorPalette: ['#D4AF37', '#1A0A0A', '#F5E6D0'],
        playlistTheme: 'Miles Davis, Norah Jones, Diana Krall',
        tableSetup: 'White linen, rose centrepiece, crystal wine glasses, silver cutlery',
        scentSuggestion: 'Sandalwood & vanilla diffuser in room corner',
        decorElements: ['Pillar candles', 'Red roses', 'Linen napkins', 'Crystal glassware'],
      },
      minimal: {
        type: 'minimal',
        lightingMood: 'Clean white light, 60% brightness, architectural shadows',
        colorPalette: ['#FFFFFF', '#1C1917', '#E8E5DF'],
        playlistTheme: 'Khruangbin, Bonobo, Four Tet',
        tableSetup: 'Bare wood table, white ceramics, no decoration except a single stem',
        scentSuggestion: 'Cedarwood and white tea diffuser',
        decorElements: ['Single white calla lily', 'White ceramic vessels', 'Linen napkins'],
      },
      vibrant: {
        type: 'vibrant',
        lightingMood: 'Warm overhead + colour accents, 70% brightness',
        colorPalette: ['#FF6B35', '#FFD700', '#2D5016'],
        playlistTheme: 'Afrobeats, tropical house, Rosalía',
        tableSetup: 'Colourful tablecloth, mixed flowers, mismatched candles, abundance',
        scentSuggestion: 'Citrus and tropical flower diffuser',
        decorElements: ['Colourful wildflowers', 'Mixed candles', 'Bright napkins'],
      },
      traditional: {
        type: 'traditional',
        lightingMood: 'Warm tungsten, table lamp at corners, 45% brightness',
        colorPalette: ['#8B4513', '#D4AF37', '#2D5016'],
        playlistTheme: 'Classical piano, Vivaldi, acoustic folk',
        tableSetup: 'Formal white tablecloth, napkin rings, heritage crockery, centrepiece flowers',
        scentSuggestion: 'Beeswax candles, dried lavender',
        decorElements: ['Beeswax taper candles', 'Heirloom crockery', 'Napkin rings', 'Garden flowers'],
      },
    };
    return configs[style] ?? configs['romantic'];
  }

  private imageSeed(image: Express.Multer.File): number {
    const buf = image.buffer;
    let seed = 0;
    const step = Math.max(1, Math.floor(buf.length / 128));
    for (let i = 0; i < buf.length; i += step) {
      seed = ((seed * 31) + buf[i]) >>> 0;
    }
    return seed || 1;
  }

  private seededInt(seed: number, offset: number, min: number, max: number): number {
    const h = (seed ^ ((seed >>> 16) ^ (offset * 2654435761))) >>> 0;
    return min + (h % (max - min + 1));
  }

  private mockPlatingAnalysis(image?: Express.Multer.File): AIPlatingAnalysis {
    const seed = image ? this.imageSeed(image) : 42;

    const presentationScore = this.seededInt(seed, 1, 62, 94);
    const symmetryScore     = this.seededInt(seed, 2, 57, 92);
    const garnishScore      = this.seededInt(seed, 3, 59, 93);
    const compositionScore  = this.seededInt(seed, 4, 60, 93);
    const sauceScore        = this.seededInt(seed, 5, 54, 91);
    const avg = Math.round((presentationScore + symmetryScore + garnishScore + compositionScore + sauceScore) / 5);

    const allImprovements: AIPlatingAnalysis['improvements'] = [
      { aspect: 'Sauce Work', current: 'The sauce is pooled flat around the base of the protein with uneven distribution.', suggestion: 'Use a squeeze bottle or back of a spoon to create intentional sauce sweeps. The smear technique — drag 40ml across the plate in a single confident stroke — adds movement and professionalism.', priority: 'high' },
      { aspect: 'Garnish Precision', current: 'Herbs or microgreens are scattered casually without a clear anchor point.', suggestion: 'Cluster garnish tightly at one focal point (where protein meets starch) rather than scattering. Three intentional sprigs placed at 11 o\'clock beat a handful scattered at random.', priority: 'medium' },
      { aspect: 'Height & Dimension', current: 'All elements sit at the same level, creating a flat, one-dimensional composition.', suggestion: 'Lean protein against a quenelle of starch or build a small herb tower. Even a single point of elevation changes the perceived craft of the plate dramatically.', priority: 'medium' },
      { aspect: 'Negative Space', current: 'The plate is overcrowded, leaving little breathing room around the composition.', suggestion: 'Leave at least 30% of the plate bare. Empty space is a frame that focuses the eye — Michelin plates are never crowded.', priority: 'low' },
      { aspect: 'Colour Contrast', current: 'The plate reads as predominantly one colour tone, reducing visual appetite appeal.', suggestion: 'Introduce a contrasting colour element — a bright herb oil, coloured microgreens, or a vibrant sauce dot. The eye eats before the stomach does.', priority: 'high' },
      { aspect: 'Protein Placement', current: 'The protein is centred on the plate in a static, predictable position.', suggestion: 'Offset the protein to one third of the plate, leaving room for sauce work and garnish on the other side. The rule of thirds applies to plating as much as photography.', priority: 'medium' },
      { aspect: 'Plate Selection', current: 'The plate size is too small relative to the portion, making the dish look cramped.', suggestion: 'Use a plate at least 4cm wider than the plated composition. The visual frame a larger plate provides dramatically changes the perceived refinement.', priority: 'low' },
      { aspect: 'Herb Freshness', current: 'The herbs appear slightly wilted or discoloured, suggesting they were added too far in advance.', suggestion: 'Add delicate herbs in the last 30 seconds before service. Keep them in ice water until the final moment — wilted garnish signals rushed finishing.', priority: 'medium' },
      { aspect: 'Sauce Volume', current: 'There is too much sauce on the plate, overwhelming the other components.', suggestion: 'Use 30–40ml of sauce per portion maximum. Pool it artfully in one area rather than flooding the plate. Sauce should complement, not dominate.', priority: 'high' },
      { aspect: 'Starch Quenelle', current: 'The starch (purée or mash) is dropped in an irregular, unintentional shape.', suggestion: 'Use two warm spoons to form a smooth quenelle — a pointed oval that shows knife skills and craft. Practice the three-spoon transfer until it becomes muscle memory.', priority: 'medium' },
      { aspect: 'Plate Cleanliness', current: 'There are drips or smears on the plate rim that distract from the composition.', suggestion: 'Wipe the rim with a clean damp cloth before every service — without exception. A dirty rim signals lost attention to detail at the critical final moment.', priority: 'high' },
      { aspect: 'Texture Variety', current: 'All elements have a similar soft texture, lacking contrast that makes dishes exciting.', suggestion: 'Add a textural counterpoint — a crispy element, a crunch, or something raw. Texture contrast creates the sensory complexity that elevates a dish from good to memorable.', priority: 'medium' },
      { aspect: 'Composition Geometry', current: 'The plated elements form no clear visual geometry or flow across the plate.', suggestion: 'Think of the plate as a clock face. Place the hero at 6 o\'clock, sauce at 9–11, garnish at 12. This creates a visual flow the eye follows naturally.', priority: 'medium' },
      { aspect: 'Finishing Oil', current: 'The dish lacks a finishing element to add sheen and depth of flavour.', suggestion: 'A final drizzle of high-quality extra virgin olive oil, herb oil, or truffle oil gives visual sheen and a final aromatic layer. Use a teaspoon — not a tablespoon.', priority: 'low' },
      { aspect: 'Temperature Control', current: 'Hot and cold elements are plated together without separation, causing rapid heat loss.', suggestion: 'Keep hot elements on the warm centre of the plate. Add cold elements (crème fraîche, dressed salad) last and offset. Warm your plates to 60°C before service.', priority: 'medium' },
      { aspect: 'Sauce Placement', current: 'The sauce is applied underneath the protein, making it invisible and unable to coat the dish visually.', suggestion: 'Apply sauce around — not under — the protein so it\'s visible and acts as a frame. A thin ring of sauce around the base creates a clean, professional finishing line.', priority: 'high' },
    ];

    // Deterministically shuffle using seed and pick 4
    const indexed = allImprovements.map((item, i) => ({ item, score: (seed ^ (i * 2654435761)) >>> 0 }));
    indexed.sort((a, b) => a.score - b.score);
    const improvements = indexed.slice(0, 4).map(x => x.item);

    const overallFeedbacks = [
      `A ${avg >= 80 ? 'refined' : 'confident'} plate with ${presentationScore >= 80 ? 'excellent visual balance' : 'solid fundamentals'}. The composition shows ${compositionScore >= 80 ? 'clear culinary intent' : 'developing technique'}, though ${avg < 78 ? 'refinement in sauce work and garnish placement' : 'minor adjustments to height and negative space'} would elevate this to the next tier.`,
      `This plate demonstrates ${avg >= 80 ? 'strong classical training' : 'good foundational instincts'} with ${symmetryScore >= 80 ? 'commendable symmetry' : 'room for improved balance'}. The ${garnishScore >= 75 ? 'garnish is thoughtfully applied' : 'garnish needs more precision and intention'}, and the overall colour palette ${presentationScore >= 78 ? 'works effectively' : 'could use a brighter accent to lift the dish visually'}.`,
      `A ${sauceScore >= 75 ? 'well-sauced' : 'somewhat over-sauced'} plate with ${compositionScore >= 80 ? 'professional-grade composition' : 'a clear vision that needs tighter execution'}. The protein placement is ${avg >= 78 ? 'intentional and confident' : 'safe but predictable'} — push the composition further with asymmetry and elevation.`,
    ];

    const comparisons = [
      avg >= 88
        ? 'Approaching Michelin one-star presentation standards — the technique is clear and execution precise. Consistent refinement of finishing details will get this there.'
        : avg >= 78
        ? 'Brasserie-level presentation — confident, appetising, and skilled. With focused refinement of sauce technique and garnish placement, this approaches Michelin bistro standards.'
        : avg >= 68
        ? 'Solid gastropub presentation — the fundamentals are there, but the finishing craft that separates restaurant from home cook needs more development.'
        : 'Home cook level with clear ambition — the intent is visible and flavour is likely excellent, but the plating vocabulary needs systematic practice to reach restaurant standards.',
      avg >= 85
        ? 'Strong fine-dining foundational skills on display. The plate reads as intentional and professional — small adjustments to proportion and negative space will push this into starred territory.'
        : avg >= 74
        ? 'Upscale casual dining standard — this would not look out of place on a neighbourhood bistro menu. The jump to fine dining requires more attention to geometry, temperature, and finishing detail.'
        : 'Developing restaurant technique with clear potential. Focus on the fundamentals: clean plate rims, intentional sauce placement, and textural contrast before adding complexity.',
    ];

    return {
      imageUrl: '',
      presentationScore,
      symmetryScore,
      garnishScore,
      compositionScore,
      sauceScore,
      overallFeedback: overallFeedbacks[this.seededInt(seed, 6, 0, overallFeedbacks.length - 1)],
      improvements,
      restaurantComparison: comparisons[this.seededInt(seed, 7, 0, comparisons.length - 1)],
    };
  }

  private mockIngredientScan(): AIIngredientScan {
    return {
      detectedIngredients: [
        { name: 'Chicken breast', confidence: 0.94, category: 'protein', freshnessEstimate: 'fresh' },
        { name: 'Garlic', confidence: 0.96, category: 'produce', freshnessEstimate: 'good' },
        { name: 'Lemon', confidence: 0.91, category: 'produce', freshnessEstimate: 'fresh' },
        { name: 'Butter', confidence: 0.88, category: 'dairy', freshnessEstimate: 'good' },
        { name: 'Fresh rosemary', confidence: 0.85, category: 'produce', freshnessEstimate: 'fresh' },
        { name: 'Olive oil', confidence: 0.92, category: 'pantry', freshnessEstimate: 'good' },
      ],
      gourmetCombinations: [
        {
          name: 'Poulet Rôti à l\'Ail',
          description: 'French roast chicken with 40 cloves of confit garlic — Provençal bistro classic that delivers deeply savoury, silky sauce from its own juices.',
          ingredients: ['Chicken breast', 'Garlic', 'Rosemary', 'Butter', 'Lemon'],
          difficulty: 'medium',
          prepTime: 45,
          cuisineType: 'french',
          wowFactor: 8,
        },
        {
          name: 'Lemon-Herb Schnitzel',
          description: 'Pounded chicken schnitzel with lemon brown butter and fried capers — crispy, bright, and elegant enough for a dinner party.',
          ingredients: ['Chicken breast', 'Lemon', 'Butter', 'Rosemary'],
          difficulty: 'easy',
          prepTime: 20,
          cuisineType: 'italian',
          wowFactor: 7,
        },
      ],
      instantMealIdeas: [
        { name: 'Garlic Butter Chicken', description: 'Sear chicken in butter with crushed garlic and rosemary — 20-minute bistro classic.', prepTime: 20, servings: 2 },
        { name: 'Lemon Roast Chicken', description: 'Simple lemon and herb roast — let the oven do the work while you focus on the table.', prepTime: 10, servings: 4 },
      ],
      missingIngredients: ['White wine (for deglazing)', 'Shallots', 'Chicken stock', 'Fresh thyme'],
    };
  }
}
