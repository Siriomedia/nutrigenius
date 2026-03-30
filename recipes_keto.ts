
import { Meal, DietType } from './types';

// --- DATABASE INGREDIENTI KETO & LOW CARB ---

const KETO_PROTEINS = [
    { name: "Salmone Selvaggio", cal: 208, p: 20, f: 13, c: 0 },
    { name: "Coscia di Pollo con Pelle", cal: 220, p: 24, f: 15, c: 0 },
    { name: "Bistecca Ribeye (Entrecôte)", cal: 290, p: 24, f: 22, c: 0 },
    { name: "Pancetta Croccante (Bacon)", cal: 540, p: 37, f: 42, c: 1 },
    { name: "Salsiccia di Maiale", cal: 300, p: 15, f: 25, c: 1 },
    { name: "Uova Bio (3 intere)", cal: 210, p: 18, f: 15, c: 1 },
    { name: "Macinato di Manzo Grass Fed", cal: 250, p: 17, f: 20, c: 0 },
    { name: "Sgombro dell'Atlantico", cal: 305, p: 24, f: 21, c: 0 },
    { name: "Costolette di Agnello", cal: 280, p: 25, f: 20, c: 0 },
    { name: "Lonza di Maiale Bardata", cal: 240, p: 26, f: 14, c: 0 },
    { name: "Mozzarella di Bufala Campana", cal: 280, p: 18, f: 25, c: 1 },
    { name: "Fegato di Vitello al Burro", cal: 180, p: 21, f: 8, c: 4 },
    { name: "Gamberi Argentini", cal: 99, p: 24, f: 0.3, c: 0 },
    { name: "Tonno Pinna Gialla sott'olio", cal: 190, p: 29, f: 8, c: 0 },
    { name: "Burrata Pugliese", cal: 350, p: 15, f: 30, c: 2 },
    { name: "Polpo Arrosto", cal: 160, p: 30, f: 2, c: 4 },
    { name: "Formaggio Brie", cal: 330, p: 21, f: 28, c: 0 },
    { name: "Cheddar Stagionato", cal: 400, p: 25, f: 33, c: 1 },
    { name: "Arrosto di Tacchino", cal: 150, p: 28, f: 4, c: 0 },
    { name: "Sardine Fresche", cal: 208, p: 25, f: 11, c: 0 }
];

const KETO_STYLES = [
    { name: "al Burro e Salvia", desc: "ripassato in padella con abbondante burro chiarificato e salvia croccante", fatAdd: 15, carbAdd: 0 },
    { name: "con Salsa Olandese", desc: "nappato con una ricca emulsione di tuorli e burro fuso", fatAdd: 22, carbAdd: 1 },
    { name: "ai 4 Formaggi", desc: "gratutinato con fonduta di Gorgonzola, Fontina, Parmigiano e Taleggio", fatAdd: 18, carbAdd: 1 },
    { name: "in Crosta di Mandorle", desc: "impanato con farina di mandorle e uovo, poi fritto nel ghee", fatAdd: 14, carbAdd: 3 },
    { name: "con Panna e Funghi Porcini", desc: "scaloppato e cotto in crema di panna fresca e funghi", fatAdd: 16, carbAdd: 4 },
    { name: "al Pesto Genovese (Senz'aglio)", desc: "condito con pesto ricco di Olio EVO, basilico e pinoli", fatAdd: 20, carbAdd: 2 },
    { name: "Gratinato al Parmigiano", desc: "ricoperto di crosta croccante di Parmigiano Reggiano 36 mesi", fatAdd: 10, carbAdd: 0 },
    { name: "alla Carbonara Keto", desc: "con crema di tuorli d'uovo, pecorino romano e pepe nero (no pasta)", fatAdd: 18, carbAdd: 1 },
    { name: "con Burro all'Aglio e Erbe", desc: "servito con una noce di burro composto maître d'hôtel", fatAdd: 15, carbAdd: 0 },
    { name: "Avvolto nel Bacon", desc: "bardato con fette di pancetta affumicata e rosolato", fatAdd: 15, carbAdd: 0 },
    { name: "con Maionese al Tartufo", desc: "accompagnato da maionese fatta in casa aromatizzata al tartufo", fatAdd: 25, carbAdd: 1 },
    { name: "al Cocco e Curry", desc: "stufato nel latte di cocco full-fat con spezie thai", fatAdd: 18, carbAdd: 5 },
    { name: "alla Pizzaiola Keto", desc: "con pomodoro, origano e abbondante mozzarella fusa", fatAdd: 10, carbAdd: 4 },
    { name: "con Salsa Bernese", desc: "salsa ricca a base di burro, scalogno e dragoncello", fatAdd: 22, carbAdd: 1 },
    { name: "Frittata Style", desc: "incorporato in una frittata spumosa con panna", fatAdd: 12, carbAdd: 1 }
];

const KETO_SIDES = [
    { name: "con Spinaci al Burro", c: 2, f: 5, ing: ["Spinaci", "Burro"] },
    { name: "con Asparagi Grigliati e Parmigiano", c: 3, f: 4, ing: ["Asparagi", "Parmigiano"] },
    { name: "con Purea di Cavolfiore (Fake Mash)", c: 5, f: 8, ing: ["Cavolfiore", "Panna", "Burro"] },
    { name: "con Zucchine Trifolate alla Menta", c: 4, f: 6, ing: ["Zucchine", "Olio EVO", "Menta"] },
    { name: "con Insalata di Avocado e Noci", c: 4, f: 15, ing: ["Avocado", "Noci", "Lattuga"] },
    { name: "con Broccoli Affogati (aglio e olio)", c: 5, f: 8, ing: ["Broccoli", "Olio EVO", "Peperoncino"] },
    { name: "con Fagiolini al Vapore e Limone", c: 6, f: 2, ing: ["Fagiolini", "Limone"] },
    { name: "con Crauti Fermentati", c: 3, f: 0, ing: ["Crauti"] },
    { name: "con Rucola, Grana e Olio EVO", c: 1, f: 10, ing: ["Rucola", "Grana Padano", "Olio EVO"] },
    { name: "con Funghi Champignon al tegame", c: 3, f: 5, ing: ["Funghi", "Prezzemolo"] },
    { name: "con Stick di Sedano e Gorgonzola", c: 2, f: 10, ing: ["Sedano", "Gorgonzola"] },
    { name: "con Chips di Cavolo Nero (Kale)", c: 4, f: 5, ing: ["Cavolo Nero", "Olio EVO"] }
];

const KETO_BREAKFASTS = [
    "Uova strapazzate con panna e salmone", "Omelette prosciutto e formaggio", "Pancake Keto con farina di mandorle",
    "Yogurt Greco 5% con noci pecan", "Avocado Toast (con pane keto)", "Bulletproof Coffee + 2 Uova sode",
    "Muffin salati uova e pancetta", "Chia Pudding al latte di cocco", "Roll di tacchino e formaggio spalmabile",
    "Uova all'occhio di bue con bacon", "Frittata di zucchine", "Caffè con panna montata e cioccolato 90%",
    "Crepes di albumi farcite con burro d'arachidi", "Salsiccia e uova", "Bowl di ricotta e frutti rossi"
];

const KETO_SNACKS = [
    "30g Mandorle tostate", "Cubetti di Parmigiano Reggiano", "Olive verdi giganti", "Keto Fat Bomb al cacao",
    "Gambo di sedano con burro d'arachidi", "Uovo sodo con maionese", "Chips di cotenna di maiale",
    "Cioccolato Fondente 90% (20g)", "Mini mozzarella", "Fette di salame ungherese", "Noci Macadamia",
    "Yogurt intero naturale", "Avocado condito con olio e sale", "Bresaola e grana", "Cetrioli e formaggio spalmabile"
];

export const generateKetoRecipes = (): Meal[] => {
    const recipes: Meal[] = [];
    const diets = [DietType.KETO, DietType.LOW_CARB];

    // 1. GENERATE MAINS (Lunch/Dinner) -> 20 Proteins * 15 Styles * 12 Sides = 3600 combinations
    KETO_PROTEINS.forEach(prot => {
        KETO_STYLES.forEach(style => {
            KETO_SIDES.forEach(side => {
                const totalCal = prot.cal + (style.fatAdd * 9) + side.f * 9 + side.c * 4;
                const totalCarb = prot.c + style.carbAdd + side.c;
                
                // Filtra combinazioni troppo alte in carbo per Keto Strict, ma ok per Low Carb
                const validDiets = totalCarb < 10 ? diets : [DietType.LOW_CARB];

                recipes.push({
                    name: `${prot.name} ${style.name} ${side.name}`,
                    description: `Un piatto ricco di grassi sani. ${prot.name} cucinato ${style.desc}, accompagnato da ${side.name}. Perfetto per mantenere la chetosi.`,
                    ingredients: [prot.name, ...side.ing, "Sale", "Pepe", "Olio/Burro per cottura"],
                    instructions: [
                        `Portare ${prot.name} a temperatura ambiente.`,
                        `Preparazione principale: ${style.desc}.`,
                        `Nel frattempo, preparare il contorno: ${side.name}.`,
                        `Impiattare aggiungendo i grassi di cottura rimasti sul piatto per massimizzare l'introito lipidico.`,
                        `Condire con sale integrale.`
                    ],
                    cookingTime: "20-30 min",
                    macros: {
                        calories: Math.round(totalCal),
                        protein: Math.round(prot.p),
                        fat: Math.round(prot.f + style.fatAdd + side.f),
                        carbs: Math.round(totalCarb)
                    },
                    alternatives: ["Uova al tegamino", "Tonno e Maionese"],
                    tags: validDiets
                });
            });
        });
    });

    // 2. ADD BREAKFASTS (Static generation for variety)
    KETO_BREAKFASTS.forEach((name, i) => {
        recipes.push({
            name: name,
            description: "Colazione chetogenica energetica per iniziare la giornata bruciando grassi.",
            ingredients: [name.split(' ')[0], "Burro/Olio", "Caffè/Tè"],
            instructions: ["Cucinare gli ingredienti freschi al momento.", "Abbinare una bevanda calda senza zucchero."],
            cookingTime: "10 min",
            macros: { calories: 350 + (i * 10), protein: 20, fat: 30, carbs: 4 },
            alternatives: ["Caffè Bulletproof"],
            tags: diets
        });
    });

    // 3. ADD SNACKS
    KETO_SNACKS.forEach((name, i) => {
        recipes.push({
            name: name,
            description: "Spuntino spezza-fame ad alto contenuto di grassi.",
            ingredients: [name],
            instructions: ["Consumare direttamente."],
            cookingTime: "0 min",
            macros: { calories: 150 + (i * 5), protein: 8, fat: 12, carbs: 2 },
            alternatives: ["Acqua e limone"],
            tags: diets
        });
    });

    return recipes;
};
