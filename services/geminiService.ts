
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { UserProfile, MealPlanResponse, AnalysisResult, PlanDuration, Meal } from "../types";
import { KNOWLEDGE_BASE, DEFAULT_SYSTEM_INSTRUCTION } from "../constants";
import { getRelevantKnowledge } from "./knowledgeLoader";

// Schema definition to ensure Gemini returns strict JSON
const macroSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    protein: { type: Type.NUMBER, description: "Proteins in grams" },
    fat: { type: Type.NUMBER, description: "Fats in grams" },
    carbs: { type: Type.NUMBER, description: "Net carbs in grams" },
    calories: { type: Type.NUMBER, description: "Total calories" },
  },
  required: ["protein", "fat", "carbs", "calories"],
};

const mealSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Name of the meal" },
    description: { type: Type.STRING, description: "Short appetizing description" },
    cookingTime: { type: Type.STRING, description: "Total preparation and cooking time (e.g. '20 min')" },
    ingredients: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of main ingredients with specific quantities"
    },
    instructions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Step-by-step detailed cooking instructions"
    },
    macros: macroSchema,
    alternatives: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2 distinct alternative meal options"
    }
  },
  required: ["name", "description", "cookingTime", "ingredients", "instructions", "macros", "alternatives"],
};

const daySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    day: { type: Type.INTEGER },
    breakfast: mealSchema,
    lunch: mealSchema,
    dinner: mealSchema,
    snack: mealSchema, // Optional in logic, but good to have in schema
    dailyTotals: macroSchema,
  },
  required: ["day", "breakfast", "lunch", "dinner", "dailyTotals"],
};

const tipsSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    hydration: { type: Type.STRING, description: "Consigli specifici su come bere e idratarsi per questa dieta." },
    emergencySnacks: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Lista di 3-4 cibi 'sicuri' da mangiare se si ha fame fuori pasto senza rovinare la dieta."
    },
    forbiddenFoods: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Lista di cibi assolutamente vietati per questa dieta."
    },
    cheatMealStrategy: { type: Type.STRING, description: "Strategia su come gestire un eventuale pasto libero o sgarro." },
    mealAccompaniments: { type: Type.STRING, description: "Consigli su contorni, condimenti e come completare il pasto." }
  },
  required: ["hydration", "emergencySnacks", "forbiddenFoods", "cheatMealStrategy", "mealAccompaniments"]
};

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    introduction: { type: Type.STRING, description: "Strategic advice based on the user goal, analysis, and knowledge base" },
    tips: tipsSchema, // NEW: Mandatory tips
    days: {
      type: Type.ARRAY,
      items: daySchema,
    }
  },
  required: ["introduction", "tips", "days"],
};

export const generateMealPlan = async (user: UserProfile, analysis: AnalysisResult): Promise<MealPlanResponse> => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("API Key not found");

  const ai = new GoogleGenAI({ apiKey });

  let daysToGenerate = 3;
  if (user.planDuration === PlanDuration.WEEKLY) daysToGenerate = 7;

  // Calcolo del peso attuale basato sullo storico (ultimo inserimento) o fallback al peso iniziale
  const currentWeight = user.weightHistory.length > 0 
    ? user.weightHistory[user.weightHistory.length - 1].weight 
    : user.weight;

  const prompt = `
    Genera un piano alimentare di ${daysToGenerate} giorni ESTREMAMENTE DETTAGLIATO per questo utente.
    Non limitarti a elencare i pasti, ma fornisci una "Guida Strategica" (Tips) completa.
    
    DATI UTENTE:
    - Età: ${user.age}, Peso Attuale: ${currentWeight}kg (Peso Iniziale: ${user.weight}kg), Altezza: ${user.height}cm, Sesso: ${user.gender}
    - Attività: ${user.activityLevel}
    - TIPO DIETA SCELTA: ${user.dietType} (FONDAMENTALE RISPETTARLA)
    - Digiuno Intermittente: ${user.fastingType}
    - Obiettivo: ${user.goal} (Peso Target: ${user.targetWeight}kg)
    - Preferenza Pasti: ${user.mealSizePreference} (Es: Pranzo più abbondante)
    - Tempo Cucina: ${user.cookingTime}
    - Allergie: ${user.allergies || "Nessuna"}
    - Cibi non graditi: ${user.foodDislikes || "Nessuno"}
    - Durata Richiesta: ${user.planDuration}
    
    PERSONALIZZAZIONE & PRIORITÀ:
    - FOCUS PRIORITARIO: ${user.priorityFocus?.toUpperCase() || 'EQUILIBRIO'}
    - NOTE EXTRA UTENTE: ${user.extraNotes || "Nessuna"}

    ANALISI METABOLICA (Target da rispettare):
    - Calorie Giornaliere Consigliate: ${analysis.recommendedCalories} kcal
    - Target Carboidrati: ${analysis.macroTargets.carbs.grams}g (${analysis.macroTargets.carbs.percentage}%)
    - Target Proteine: ${analysis.macroTargets.protein.grams}g (${analysis.macroTargets.protein.percentage}%)
    - Target Grassi: ${analysis.macroTargets.fat.grams}g (${analysis.macroTargets.fat.percentage}%)

    REGOLE DI GENERAZIONE:
    1. **GUIDA STRATEGICA (TIPS):** Compila l'oggetto 'tips' con consigli cruciali.
       - Idratazione: Se Keto, ricorda elettroliti. Se High Protein, bere molto.
       - Fame Improvvisa: Cosa mangiare? (Es. finocchi, cetrioli, brodo).
       - Vietati: Cosa blocca i progressi?
       - Pasto Libero: Se l'utente vuole sgarrare, cosa fare? (Es. fallo a pranzo, niente alcol, o "Non previsto in questa fase").
       - Accompagnamento: Spiega che le proteine vanno sempre accompagnate da verdure e grassi sani.
    
    2. **RICETTE:**
       - Se l'utente fa digiuno intermittente (es. 16/8), salta la colazione o la cena (imposta cal=0).
       - Rispetta rigorosamente i macro.
       - Adatta la complessità al "Tempo Cucina".
       - Fornisci istruzioni di cottura reali e dettagliate.
    
    BASE DI CONOSCENZA:
    ${KNOWLEDGE_BASE}
    
    === ESTRATTI DAI LIBRI DI NUTRIZIONE ===
    ${getRelevantKnowledge(user.dietType, undefined, 4)}
    === FINE ESTRATTI ===
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: DEFAULT_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as MealPlanResponse;

  } catch (error) {
    console.error("Error generating meal plan:", error);
    throw error;
  }
};

export const refineMealPlan = async (currentPlan: MealPlanResponse, userProfile: UserProfile, feedback: string): Promise<MealPlanResponse> => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) throw new Error("API Key not found");
  
    const ai = new GoogleGenAI({ apiKey });
  
    const prompt = `
      AGISCI COME EDITOR NUTRIZIONALE ESPERTO.
      L'utente vuole modificare il piano alimentare esistente.
  
      PIANO ATTUALE (JSON):
      ${JSON.stringify(currentPlan)}
  
      RICHIESTA DI MODIFICA DELL'UTENTE:
      "${feedback}"
  
      PROFILO UTENTE (Da rispettare):
      - Dieta: ${userProfile.dietType}
      - Allergie: ${userProfile.allergies}
      - Dislikes: ${userProfile.foodDislikes}
  
      REGOLE DI MODIFICA:
      1. Modifica SOLO i pasti o i giorni necessari. Lascia il resto del piano IDENTICO.
      2. Mantieni i campi 'tips' esistenti a meno che la modifica non li invalidi.
      3. Mantieni rigorosamente le regole della dieta scelta (${userProfile.dietType}).
      4. Aggiorna l'introduction per riflettere le modifiche.
  
      Output atteso: L'intero oggetto JSON del piano aggiornato.
    `;
  
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction: DEFAULT_SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: responseSchema,
        },
      });
  
      const text = response.text;
      if (!text) throw new Error("No response from AI for refinement");
      
      return JSON.parse(text) as MealPlanResponse;
  
    } catch (error) {
      console.error("Error refining meal plan:", error);
      throw error;
    }
  };

export const generateAlternativeMeal = async (originalMeal: Meal, userProfile: UserProfile, suggestedName?: string): Promise<Meal> => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("API Key not found");

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Genera un singolo pasto dettagliato che sostituisca "${originalMeal.name}".
    Include istruzioni di cottura complete e tempi.
    ${suggestedName ? `Il pasto DEVE basarsi su: "${suggestedName}".` : 'Scegli tu un\'alternativa valida.'}

    REQUISITI RIGIDI:
    1. DEVE mantenere i valori nutrizionali simili al pasto originale per non sbilanciare il piano.
       TARGET MACRO: 
       - Calorie: ~${originalMeal.macros.calories} kcal
       - Carboidrati: ~${originalMeal.macros.carbs}g
       - Proteine: ~${originalMeal.macros.protein}g
       - Grassi: ~${originalMeal.macros.fat}g
    
    2. Rispetta le preferenze utente:
       - Diet Type: ${userProfile.dietType}
       - Allergie: ${userProfile.allergies || "Nessuna"}
       - Dislikes: ${userProfile.foodDislikes || "Nessuno"}
       - Focus Prioritario: ${userProfile.priorityFocus || "Equilibrio"}
    
    3. Usa la Knowledge Base se possibile.

    BASE DI CONOSCENZA:
    ${KNOWLEDGE_BASE}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: DEFAULT_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: mealSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI for alternative meal");
    
    return JSON.parse(text) as Meal;

  } catch (error) {
    console.error("Error generating alternative meal:", error);
    throw error;
  }
};

// --- AI ASSISTANT CHAT FUNCTION ---
export const askAiAssistant = async (userMessage: string, history: { role: string, text: string }[], userDietType?: string): Promise<string> => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("API Key not found");

  const ai = new GoogleGenAI({ apiKey });

  // Convert simple history format to Gemini API format
  const chatHistory = history.map(h => ({
    role: h.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: h.text }]
  }));

  // Load relevant knowledge from nutrition books
  const bookKnowledge = getRelevantKnowledge(userDietType || 'Keto', userMessage, 3);

  const systemInstruction = `
    Sei "KetoGenius Assistant", un esperto specializzato in nutrizione metabolica (Keto, Low Carb, High Protein, Mediterranean, Carnivore, Plant-based).
    
    REGOLE FONDAMENTALI:
    1. Rispondi SOLO a domande riguardanti l'alimentazione, gli ingredienti, la gestione dei macronutrienti e l'utilizzo di questa app.
    2. Se l'utente ti chiede di argomenti non correlati (sport, politica, programmazione, ecc.), rifiuta gentilmente.
    3. Sii empatico, motivante ma conciso.
    4. Usa la Knowledge Base come fonte di verità se pertinente.
    5. IMPORTANTE: Basa le tue risposte sulla conoscenza dei libri di nutrizione forniti sotto.
    
    === CONOSCENZA DAI LIBRI DI NUTRIZIONE ===
    ${bookKnowledge}
    === FINE CONOSCENZA ===
    
    DISCLAIMER OBBLIGATORIO:
    Alla fine di OGNI singola risposta, devi appendere una nuova riga con questo testo esatto:
    "⚠️ Nota: Queste informazioni sono generiche e non sostituiscono il parere di un medico."
  `;

  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: systemInstruction,
      },
      history: chatHistory
    });

    const result = await chat.sendMessage({ message: userMessage });
    return result.text || "Mi dispiace, non ho ricevuto una risposta valida.";

  } catch (error) {
    console.error("Error asking AI Assistant:", error);
    return "Mi dispiace, ho avuto un problema di connessione. Riprova tra poco. \n⚠️ Nota: Info generiche, non sostituiscono il medico.";
  }
};
