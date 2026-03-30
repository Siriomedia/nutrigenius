
import { Meal, DietType } from './types';

// --- DATABASE PLANT BASED & VEGAN ---

const VEG_PROTEINS = [
    { name: "Tofu Grigliato", cal: 100, p: 12, f: 6, c: 2 },
    { name: "Tempeh Marinato", cal: 190, p: 20, f: 11, c: 9 },
    { name: "Burger di Lenticchie", cal: 180, p: 15, f: 5, c: 20 },
    { name: "Polpette di Ceci (Falafel al forno)", cal: 250, p: 10, f: 10, c: 30 },
    { name: "Seitan alla Piastra", cal: 150, p: 25, f: 2, c: 10 },
    { name: "Edamame", cal: 120, p: 11, f: 5, c: 10 },
    { name: "Hummus di Ceci", cal: 170, p: 8, f: 10, c: 15 },
    { name: "Ragù di Soia", cal: 130, p: 15, f: 5, c: 8 },
    { name: "Spezzatino di Muscolo di Grano", cal: 160, p: 22, f: 3, c: 12 },
    { name: "Fagioli Neri Messicani", cal: 140, p: 9, f: 1, c: 25 },
    { name: "Dahl di Lenticchie Rosse", cal: 180, p: 12, f: 4, c: 25 },
    { name: "Scramble di Tofu (Uova vegane)", cal: 110, p: 10, f: 7, c: 3 }
];

const VEG_STYLES = [
    { name: "al Curry e Latte di Cocco", desc: "cremoso e speziato con curcuma e cocco", fatAdd: 10, carbAdd: 5 },
    { name: "in Salsa Teriyaki", desc: "glassato con salsa di soia dolce e zenzero", fatAdd: 2, carbAdd: 10 },
    { name: "alla Mediterranea", desc: "con pomodorini, olive e capperi", fatAdd: 5, carbAdd: 5 },
    { name: "con Crema di Funghi", desc: "saltato con funghi misti e prezzemolo", fatAdd: 5, carbAdd: 4 },
    { name: "Agrodolce", desc: "con peperoni, ananas e salsa agrodolce", fatAdd: 2, carbAdd: 15 },
    { name: "Affumicato alla Paprika", desc: "arrostito con paprika affumicata e cumino", fatAdd: 5, carbAdd: 2 },
    { name: "al Limone e Salvia", desc: "fresco e aromatico", fatAdd: 5, carbAdd: 1 },
    { name: "alla Cacciatora Veg", desc: "con pomodoro, rosmarino e vino rosso", fatAdd: 5, carbAdd: 6 }
];

const VEG_SIDES = [
    { name: "con Riso Basmati", c: 40, f: 1, ing: ["Riso Basmati"] },
    { name: "con Quinoa alle Verdure", c: 30, f: 3, ing: ["Quinoa", "Zucchine", "Peperoni"] },
    { name: "con Patate Dolci al Forno", c: 35, f: 3, ing: ["Patata Dolce"] },
    { name: "con Insalata di Cavolo Viola", c: 10, f: 5, ing: ["Cavolo Viola", "Aceto di mele"] },
    { name: "con Broccoli al Vapore", c: 5, f: 2, ing: ["Broccoli"] },
    { name: "con Cous Cous di Mais", c: 35, f: 2, ing: ["Cous Cous Mais"] },
    { name: "con Noodles di Riso", c: 45, f: 2, ing: ["Noodles Riso"] },
    { name: "con Verdure Wok", c: 15, f: 8, ing: ["Carote", "Zucchine", "Germogli di soia"] }
];

const VEG_BREAKFASTS = [
    "Porridge d'Avena con Latte di Mandorla", "Chia Pudding al Cocco", "Toast con Avocado e Semi",
    "Pancake Vegani alla Banana", "Yogurt di Soia con Granola", "Frullato Verde (Spinaci, Banana, Mela)",
    "Scramble di Tofu su Pane Tostato", "Biscotti Avena e Banana", "Cappuccino di Soia e Fette Biscottate"
];

const VEG_SNACKS = [
    "Mandorle", "Noci", "Mela", "Banana", "Barretta ai Datteri", "Chips di Ceci", "Hummus e Carote"
];

export const generatePlantRecipes = (): Meal[] => {
    const recipes: Meal[] = [];
    const diets = [DietType.PLANT_BASED];

    // 1. MAINS -> 12 Prot * 8 Styles * 8 Sides = 768 combinations
    VEG_PROTEINS.forEach(prot => {
        VEG_STYLES.forEach(style => {
            VEG_SIDES.forEach(side => {
                recipes.push({
                    name: `${prot.name} ${style.name} ${side.name}`,
                    description: `Piatto 100% vegetale. ${prot.name} cucinato ${style.desc}, con ${side.name}. Etico e nutriente.`,
                    ingredients: [prot.name, ...side.ing, "Olio EVO", "Spezie"],
                    instructions: [
                        `Preparare la base proteica: ${prot.name}.`,
                        `Condire seguendo lo stile "${style.name}" (${style.desc}).`,
                        `Accompagnare con ${side.name}.`,
                        `Verificare la sapidità.`
                    ],
                    cookingTime: "25 min",
                    macros: {
                        calories: Math.round(prot.cal + (style.fatAdd * 9) + (style.carbAdd * 4) + (side.f * 9) + (side.c * 4)),
                        protein: Math.round(prot.p),
                        fat: Math.round(prot.f + style.fatAdd + side.f),
                        carbs: Math.round(prot.c + style.carbAdd + side.c)
                    },
                    alternatives: ["Pasta e Fagioli", "Zuppa di Lenticchie"],
                    tags: diets
                });
            });
        });
    });

    // 2. BREAKFASTS
    VEG_BREAKFASTS.forEach((name, i) => {
        recipes.push({
            name: name,
            description: "Colazione vegana energizzante.",
            ingredients: name.split(' '),
            instructions: ["Mescolare gli ingredienti o cuocere in padella."],
            cookingTime: "10 min",
            macros: { calories: 300, protein: 10, fat: 10, carbs: 45 },
            alternatives: ["Frutta fresca"],
            tags: diets
        });
    });

    // 3. SNACKS
    VEG_SNACKS.forEach(name => {
        recipes.push({
            name: name,
            description: "Snack vegetale.",
            ingredients: [name],
            instructions: ["Pronto al consumo."],
            cookingTime: "0 min",
            macros: { calories: 150, protein: 5, fat: 8, carbs: 15 },
            alternatives: ["Succo di frutta 100%"],
            tags: diets
        });
    });

    return recipes;
};
