
import { Meal, DietType } from './types';

// --- DATABASE HIGH PROTEIN ---

const HP_PROTEINS = [
    { name: "Petto di Pollo", cal: 110, p: 23, f: 1, c: 0 },
    { name: "Fesa di Tacchino", cal: 105, p: 24, f: 1, c: 0 },
    { name: "Albume d'uovo (300g)", cal: 150, p: 33, f: 0, c: 2 },
    { name: "Tonno al Naturale", cal: 100, p: 24, f: 0.5, c: 0 },
    { name: "Merluzzo", cal: 80, p: 18, f: 0.5, c: 0 },
    { name: "Yogurt Greco 0%", cal: 59, p: 10, f: 0, c: 3 },
    { name: "Bresaola", cal: 150, p: 32, f: 2, c: 0 },
    { name: "Fiocchi di Latte Magri", cal: 80, p: 13, f: 2, c: 2 },
    { name: "Gamberi", cal: 85, p: 20, f: 0.5, c: 0 },
    { name: "Manzo Magrissimo", cal: 120, p: 22, f: 3, c: 0 },
    { name: "Seitan (Protein Bomb)", cal: 370, p: 75, f: 2, c: 14 },
    { name: "Salmone (per grassi buoni)", cal: 200, p: 20, f: 13, c: 0 }
];

const HP_STYLES = [
    { name: "alla Piastra Semplice", desc: "senza grassi aggiunti, con spezie", fatAdd: 0, carbAdd: 0 },
    { name: "Bollito con Limone", desc: "cottura ultra-light", fatAdd: 0, carbAdd: 0 },
    { name: "al Forno con Spezie Cajun", desc: "piccante e saporito senza calorie", fatAdd: 2, carbAdd: 1 },
    { name: "in Salsa di Yogurt", desc: "con salsa proteica allo yogurt greco ed erbe", fatAdd: 0, carbAdd: 2 },
    { name: "Stir-Fry (Wok)", desc: "saltato veloce con poco olio spray", fatAdd: 3, carbAdd: 2 },
    { name: "Marinato alla Soia", desc: "saporito e magro", fatAdd: 0, carbAdd: 2 }
];

const HP_SIDES = [
    { name: "con Riso Basmati (porzione media)", c: 35, f: 0, ing: ["Riso Basmati"] },
    { name: "con Broccoli al Vapore", c: 5, f: 0, ing: ["Broccoli"] },
    { name: "con Patate Lesse", c: 20, f: 0, ing: ["Patate"] },
    { name: "con Insalata Mista", c: 3, f: 2, ing: ["Lattuga", "Pomodoro"] },
    { name: "con Gallette di Riso", c: 25, f: 0, ing: ["Gallette"] },
    { name: "con Pasta Integrale", c: 40, f: 1, ing: ["Pasta Integrale"] },
    { name: "con Fagiolini", c: 5, f: 0, ing: ["Fagiolini"] },
    { name: "con Spinaci", c: 2, f: 0, ing: ["Spinaci"] }
];

const HP_BREAKFASTS = [
    "Pancake Proteici (Albumi + Avena)", "Omelette di soli albumi e Tacchino", "Yogurt Greco 0% con Whey Protein",
    "Toast Integrale con Bresaola", "Uova sode e Fesa di Tacchino", "Porridge Proteico (Avena + Whey)",
    "Frullato Proteico Post-Workout", "Fiocchi di latte e frutta"
];

const HP_SNACKS = [
    "Barretta Proteica", "Shake di Whey", "Bresaola (50g)", "Yogurt Greco", "Fette di Tacchino", "Uovo sodo", "Lupini"
];

export const generateHighProteinRecipes = (): Meal[] => {
    const recipes: Meal[] = [];
    const diets = [DietType.HIGH_PROTEIN];

    // 1. MAINS -> 12 Prot * 6 Styles * 8 Sides = 576 base + variants
    HP_PROTEINS.forEach(prot => {
        HP_STYLES.forEach(style => {
            HP_SIDES.forEach(side => {
                recipes.push({
                    name: `${prot.name} ${style.name} ${side.name}`,
                    description: `Pasto Anabolico. Alto contenuto proteico per la massa muscolare. ${prot.name} con ${side.name}.`,
                    ingredients: [prot.name, ...side.ing, "Spezie a piacere", "Olio spray (poco)"],
                    instructions: [
                        `Cuocere ${prot.name} in modo pulito: ${style.desc}.`,
                        `Preparare il carboidrato/verdura a parte: ${side.name}.`,
                        `Unire e consumare post-workout o come pasto principale.`
                    ],
                    cookingTime: "20 min",
                    macros: {
                        calories: Math.round(prot.cal + (style.fatAdd * 9) + (side.f * 9) + side.c * 4),
                        protein: Math.round(prot.p),
                        fat: Math.round(prot.f + style.fatAdd + side.f),
                        carbs: Math.round(prot.c + style.carbAdd + side.c)
                    },
                    alternatives: ["Pollo e Riso classico", "Tonno e Gallette"],
                    tags: diets
                });
            });
        });
    });

    // 2. BREAKFASTS
    HP_BREAKFASTS.forEach((name, i) => {
        recipes.push({
            name: name,
            description: "Start proteico.",
            ingredients: name.split(' '),
            instructions: ["Mixare e cuocere/mangiare."],
            cookingTime: "10 min",
            macros: { calories: 350, protein: 30, fat: 5, carbs: 30 },
            alternatives: ["Shake veloce"],
            tags: diets
        });
    });

    // 3. SNACKS
    HP_SNACKS.forEach(name => {
        recipes.push({
            name: name,
            description: "Boost di proteine.",
            ingredients: [name],
            instructions: ["Mangiare."],
            cookingTime: "0 min",
            macros: { calories: 150, protein: 20, fat: 2, carbs: 5 },
            alternatives: ["Whey in acqua"],
            tags: diets
        });
    });

    return recipes;
};
