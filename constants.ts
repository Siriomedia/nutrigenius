
import { Meal, PreloadedBook, DietType } from './types';
import { generateKetoRecipes } from './recipes_keto';
import { generateMedRecipes } from './recipes_med';
import { generatePlantRecipes } from './recipes_plant';
import { generateCarnivoreRecipes } from './recipes_carnivore';
import { generateHighProteinRecipes } from './recipes_protein';
import { generateDashRecipes } from './recipes_dash';
import { generatePaleoRecipes } from './recipes_paleo';
import { generateFastingRecipes } from './recipes_fasting';

// Updated Knowledge Base with 2025 Trend Diets
export const KNOWLEDGE_BASE = `
=== PRINCIPI FONDAMENTALI DELLE DIETE SUPPORTATE ===

1. KETO (CHETOGENICA)
   - Obiettivo: Chetosi metabolica.
   - Macro: 70-75% Grassi, 20-25% Proteine, 5-10% Carbo (<30g netti).
   - Cibi: Grassi sani, carne, pesce, uova, verdure verdi. No zuccheri, cereali, frutta dolce.

2. LOW CARB (FLESSIBILE)
   - Obiettivo: Controllo insulina senza estremi.
   - Macro: Grassi moderati, Proteine alte, Carbo <100g.
   - Cibi: Simile alla Keto ma permette più verdure, qualche frutto a basso indice glicemico e legumi occasionali.

3. MEDITERRANEA
   - Obiettivo: Longevità e salute cardiovascolare.
   - Macro: Bilanciati (es. 50% Carbo complessi, 20% Proteine, 30% Grassi buoni).
   - Cibi: Olio EVO (grasso principale), cereali integrali, legumi, frutta, verdura, pesce, poca carne rossa.

4. HIGH PROTEIN (ALTO CONTENUTO PROTEICO)
   - Obiettivo: Sazietà e costruzione muscolare (Trend Social).
   - Macro: Proteine molto alte (>35-40%), Carbo e Grassi moderati/bassi a seconda dell'obiettivo calorico.
   - Cibi: Carni magre, albumi, latticini magri (skyr, greco), proteine in polvere, legumi.

5. PLANT-BASED / VEGAN / FLEXITARIAN
   - Obiettivo: Etica o salute basata sulle piante.
   - Cibi: Esclusione totale (Vegan) o parziale (Flexitarian) di prodotti animali. Focus su legumi, tofu, tempeh, cereali, noci, semi.
   - Attenzione: Integrare B12 e combinare proteine vegetali.

6. CARNIVORE (ANIMAL-BASED)
   - Obiettivo: Eliminazione antinutrienti vegetali (Dieta da eliminazione estrema).
   - Macro: Proteine e Grassi alti, Carbo ~0g.
   - Cibi: Solo prodotti animali. Carne rossa, organi, uova, burro, sale. Niente verdure, frutta, fibre (in versione strict).

7. DASH (DIETARY APPROACHES TO STOP HYPERTENSION)
   - Obiettivo: Abbassare la pressione sanguigna.
   - Focus: Basso sodio, alto potassio/magnesio/calcio.
   - Cibi: Frutta, verdura, cereali integrali, latticini magri. Limitare grassi saturi e carni rosse.

8. PALEO / ANCESTRALE
   - Obiettivo: Mangiare come nel paleolitico.
   - Cibi: Carne, pesce, frutta, verdura, noci, semi.
   - Evitare: Cereali, legumi, latticini, zuccheri raffinati, oli di semi industriali.

9. DIGIUNO INTERMITTENTE
   - Applicabile a tutte le diete sopra. Protocolli: 16/8, OMAD, 5:2.
`;

export const DEFAULT_SYSTEM_INSTRUCTION = `
Sei NutriGenius, un nutrizionista AI esperto in nutrizione metabolica e protocolli scientifici aggiornati.
Usa la KNOWLEDGE_BASE fornita per creare piani alimentari perfettamente aderenti alla dieta scelta dall'utente.

Linee guida fondamentali:
1. Rispetta rigorosamente i MACRONUTRIENTI della dieta selezionata (es. se Carnivore, niente verdure; se Keto, niente pane).
2. Sii creativo ma pratico.
3. Fornisci istruzioni di cottura dettagliate.
4. Adatta il tono: 
   - Per Keto/Carnivore: Focus su metabolismo e grassi.
   - Per Mediterranea/DASH: Focus su salute e varietà.
   - Per High Protein: Focus su massa muscolare e sazietà.
`;

// Main Generator Function that aggregates all diet types
const generateFullRecipeLibrary = (): Meal[] => {
    // Combine all generated recipes
    // This generates 12000+ recipes instantly
    return [
        ...generateKetoRecipes(),        // Keto & Low Carb (~3600 combinations)
        ...generateMedRecipes(),         // Mediterranean (~3000 combinations)
        ...generatePlantRecipes(),       // Plant Based
        ...generateCarnivoreRecipes(),   // Carnivore
        ...generateHighProteinRecipes(), // High Protein
        ...generateDashRecipes(),        // DASH (~4500 combinations)
        ...generatePaleoRecipes(),       // Paleo (~4500 combinations)
        ...generateFastingRecipes()      // Intermittent Fasting & Longevity (~4500 combinations)
    ];
};

export const RECIPE_LIBRARY = generateFullRecipeLibrary();

export const PRELOADED_BOOKS: PreloadedBook[] = [
    // 1. MEDITERRANEA
    {
        id: 'med-1',
        title: 'La dieta della longevità',
        author: 'Valter Longo',
        coverColor: 'bg-teal-600',
        content: `La dieta della longevità si basa sulla tradizione mediterranea, integrando periodi di digiuno mima-digiuno.
        
        Punti chiave:
        - Prevalenza di alimenti vegetali (legumi, verdure, noci).
        - Pesce 2-3 volte a settimana.
        - Poca carne e zuccheri aggiunti.
        - Restrizione calorica periodica per attivare la rigenerazione cellulare.
        `
    },
    {
        id: 'med-2',
        title: 'La nostra salute a tavola',
        author: 'Marco Bianchi',
        coverColor: 'bg-teal-700',
        content: `Un viaggio nella dieta mediterranea tra gusto e prevenzione scientifica.`
    },
    {
        id: 'med-3',
        title: 'La Dieta Mediterranea Perfetta',
        author: 'Autori Vari',
        coverColor: 'bg-teal-500',
        content: `Il programma classico per perdere peso e guadagnare salute con lo stile di vita mediterraneo.`
    },

    // 2. DASH
    {
        id: 'dash-1',
        title: 'The DASH Diet Action Plan',
        author: 'Marla Heller',
        coverColor: 'bg-sky-600',
        content: `Il piano d'azione definitivo per abbassare la pressione sanguigna attraverso l'alimentazione DASH.`
    },
    {
        id: 'dash-2',
        title: 'DASH Diet for Beginners',
        author: 'John Chatham',
        coverColor: 'bg-sky-500',
        content: `Guida introduttiva passo-passo al regime DASH per principianti.`
    },
    {
        id: 'dash-3',
        title: 'Mediterranean Dash Diet Cookbook',
        author: 'Abingdon Press',
        coverColor: 'bg-sky-700',
        content: `Una fusione deliziosa tra i principi DASH e i sapori mediterranei.`
    },

    // 3. PLANT BASED
    {
        id: 'plant-1',
        title: 'The China Study',
        author: 'T. Colin Campbell',
        coverColor: 'bg-green-600',
        content: `Lo studio più completo mai condotto sulla nutrizione, che supporta fortemente una dieta a base vegetale integrale.`
    },
    {
        id: 'plant-2',
        title: 'How Not to Die',
        author: 'Michael Greger',
        coverColor: 'bg-green-700',
        content: `Scopri gli alimenti scientificamente provati per prevenire e invertire le malattie.`
    },
    {
        id: 'plant-3',
        title: 'Eat to Live',
        author: 'Joel Fuhrman',
        coverColor: 'bg-green-500',
        content: `Un approccio rivoluzionario alla nutrizione basato sulla densità dei nutrienti.`
    },

    // 4. DIGIUNO INTERMITTENTE
    {
        id: 'if-1',
        title: 'Il digiuno intermittente',
        author: 'A. Paoli & A. Viola',
        coverColor: 'bg-indigo-600',
        content: `Tutti i benefici dell'alimentazione circadiana spiegati scientificamente.`
    },
    {
        id: 'if-2',
        title: 'Guida completa al digiuno',
        author: 'Jason Fung',
        coverColor: 'bg-indigo-700',
        content: `Come usare il digiuno intermittente per rompere i plateau di peso e curare l'insulino-resistenza.`
    },
    {
        id: 'if-3',
        title: 'Dieta Cheto e Digiuno',
        author: 'Autori Vari',
        coverColor: 'bg-indigo-500',
        content: `Il mix potente 2 in 1 per massimizzare la chetosi.`
    },

    // 5. KETO / LOW CARB
    {
        id: 'keto-1',
        title: 'The 4-Hour Body',
        author: 'Timothy Ferriss',
        coverColor: 'bg-emerald-600',
        content: `Concetti rivoluzionari sulla dieta Slow-Carb e biohacking.`
    },
    {
        id: 'keto-2',
        title: 'The Keto Reset Diet',
        author: 'Mark Sisson',
        coverColor: 'bg-emerald-700',
        content: `Riprogramma il tuo metabolismo per bruciare grassi per sempre.`
    },
    {
        id: 'keto-3',
        title: 'Guida Keto 101',
        author: 'KetoGenius Team',
        coverColor: 'bg-emerald-500',
        content: `La nostra guida interna per iniziare subito senza errori.`
    },

    // 6. HIGH PROTEIN
    {
        id: 'prot-1',
        title: 'High Protein Meal Prep',
        author: 'The Good Bite',
        coverColor: 'bg-violet-600',
        content: `Manuale pratico per preparare pasti ad alto contenuto proteico in anticipo.`
    },
    {
        id: 'prot-2',
        title: 'Healthy High Protein',
        author: 'Dr. Rupy Aujla',
        coverColor: 'bg-violet-700',
        content: `Ricette mediche per integrare più proteine in modo sano.`
    },
    {
        id: 'prot-3',
        title: 'Bite Me: High-Protein Guide',
        author: 'Will Tennyson',
        coverColor: 'bg-violet-500',
        content: `Guida divertente e pratica per massimizzare i guadagni proteici.`
    },

    // 7. CARNIVORE
    {
        id: 'carn-1',
        title: 'The Carnivore Diet',
        author: 'Shawn Baker',
        coverColor: 'bg-rose-600',
        content: `La bibbia della dieta carnivora. Perché eliminare le piante può salvarti.`
    },
    {
        id: 'carn-2',
        title: 'The Carnivore Code',
        author: 'Paul Saladino',
        coverColor: 'bg-rose-700',
        content: `Sbloccare i segreti della nostra dieta ancestrale.`
    },
    {
        id: 'carn-3',
        title: 'Carnivore Cure',
        author: 'Judy Cho',
        coverColor: 'bg-rose-500',
        content: `La guida definitiva per guarire l'intestino con la carne.`
    },

    // 8. ANTI-INFIAMMATORIA
    {
        id: 'anti-1',
        title: 'La dieta antinfiammatoria',
        author: 'Simona Meloni',
        coverColor: 'bg-amber-600',
        content: `Combattere l'infiammazione cronica a tavola.`
    },
    {
        id: 'anti-2',
        title: 'La rivoluzione del metabolismo',
        author: 'Cristina Tomasi',
        coverColor: 'bg-amber-700',
        content: `Approccio olistico al benessere metabolico.`
    },
    {
        id: 'anti-3',
        title: 'Il nostro veleno quotidiano',
        author: 'Franco Berrino',
        coverColor: 'bg-amber-500',
        content: `Consapevolezza alimentare per la prevenzione.`
    }
];
