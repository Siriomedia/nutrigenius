
import { Meal, DietType } from './types';

// --- DATABASE CARNIVORE & PALEO ---

const CARN_PROTEINS = [
    { name: "Bistecca Fiorentina", cal: 250, p: 20, f: 18, c: 0 },
    { name: "Fegato di Manzo", cal: 170, p: 25, f: 5, c: 4 },
    { name: "Cuore di Manzo", cal: 160, p: 28, f: 5, c: 0 },
    { name: "Midollo Osseo Arrosto", cal: 600, p: 5, f: 60, c: 0 },
    { name: "Macinato Misto (Manzo/Maiale)", cal: 280, p: 18, f: 22, c: 0 },
    { name: "Costine di Maiale", cal: 350, p: 15, f: 30, c: 0 },
    { name: "Agnello Scottadito", cal: 300, p: 20, f: 23, c: 0 },
    { name: "Uova Sode (4)", cal: 280, p: 24, f: 20, c: 2 },
    { name: "Pancetta (Bacon)", cal: 500, p: 30, f: 40, c: 1 },
    { name: "Salmone Reale", cal: 220, p: 22, f: 14, c: 0 },
    { name: "Cosce di Pollo con Pelle", cal: 210, p: 20, f: 14, c: 0 },
    { name: "Hamburger (Solo carne)", cal: 250, p: 20, f: 18, c: 0 }
];

const CARN_STYLES = [
    { name: "al Sale Maldon", desc: "grigliato semplicemente e finito con fiocchi di sale", fatAdd: 0, carbAdd: 0 },
    { name: "nel Sevo Bovino", desc: "fritto nel grasso di manzo puro", fatAdd: 15, carbAdd: 0 },
    { name: "al Burro Salato", desc: "nappato con abbondante burro", fatAdd: 12, carbAdd: 0 },
    { name: "Slow Cooked (Brodo d'ossa)", desc: "cotto 12 ore nel brodo d'ossa gelatinoso", fatAdd: 5, carbAdd: 0 },
    { name: "Crudo (Tartare)", desc: "battuto al coltello, solo tuorlo e sale", fatAdd: 5, carbAdd: 0 },
    { name: "Roast Beef", desc: "al forno, cottura al sangue", fatAdd: 5, carbAdd: 0 },
    { name: "in Padella di Ghisa", desc: "crosta croccante esterna", fatAdd: 10, carbAdd: 0 },
    { name: "con Crema di Uova", desc: "con salsa olandese o tuorli sbattuti", fatAdd: 10, carbAdd: 1 }
];

const CARN_SIDES = [
    { name: "(Solo Carne)", c: 0, f: 0, ing: [] },
    { name: "con Uova al tegamino", c: 1, f: 10, ing: ["Uova", "Burro"] },
    { name: "con Bacon Croccante extra", c: 0, f: 15, ing: ["Pancetta"] },
    { name: "con Fegatini di Pollo", c: 1, f: 5, ing: ["Fegatini", "Burro"] },
    { name: "con Cotenna Soffiata", c: 0, f: 10, ing: ["Cotenne"] },
    { name: "con Scaglie di Parmigiano (se tollerato)", c: 0, f: 8, ing: ["Parmigiano"] }
];

// PALEO ADDS (Fruit/Tubers allowed in Paleo but NOT Carnivore)
const PALEO_SIDES = [
    { name: "con Patata Dolce", c: 25, f: 0, ing: ["Patata Dolce"] },
    { name: "con Asparagi", c: 3, f: 0, ing: ["Asparagi"] },
    { name: "con Mezza Mela", c: 15, f: 0, ing: ["Mela"] },
    { name: "con Avocado", c: 5, f: 15, ing: ["Avocado"] }
];

export const generateCarnivoreRecipes = (): Meal[] => {
    const recipes: Meal[] = [];

    // 1. CARNIVORE MAINS
    CARN_PROTEINS.forEach(prot => {
        CARN_STYLES.forEach(style => {
            CARN_SIDES.forEach(side => {
                recipes.push({
                    name: `${prot.name} ${style.name} ${side.name}`,
                    description: `Pura nutrizione animale. ${prot.name} ${style.desc}. Zero vegetali, zero antinutrienti.`,
                    ingredients: [prot.name, ...side.ing, "Sale", "Acqua"],
                    instructions: [
                        `Cuocere ${prot.name} utilizzando ${style.name}.`,
                        `Salare abbondantemente.`,
                        `Aggiungere ${side.name} se previsto.`
                    ],
                    cookingTime: "15 min",
                    macros: {
                        calories: Math.round(prot.cal + (style.fatAdd * 9) + (side.f * 9) + side.c * 4),
                        protein: Math.round(prot.p),
                        fat: Math.round(prot.f + style.fatAdd + side.f),
                        carbs: Math.round(prot.c + style.carbAdd + side.c)
                    },
                    alternatives: ["Uova sode", "Bistecca al sangue"],
                    tags: [DietType.CARNIVORE, DietType.PALEO] // Carnivore is subset of Paleo usually
                });
            });
        });
    });

    // 2. PALEO EXCLUSIVES (Adding Veg/Fruit sides)
    CARN_PROTEINS.forEach(prot => {
        CARN_STYLES.slice(0, 4).forEach(style => {
            PALEO_SIDES.forEach(side => {
                recipes.push({
                    name: `${prot.name} Paleo ${side.name}`,
                    description: `Stile Paleo Ancestrale. ${prot.name} con ${side.name}. Cibo vero, non processato.`,
                    ingredients: [prot.name, ...side.ing, "Olio di Cocco/Strutto"],
                    instructions: ["Cucinare la carne.", "Preparare il contorno vegetale semplice."],
                    cookingTime: "20 min",
                    macros: {
                        calories: Math.round(prot.cal + 100 + (side.c * 4)),
                        protein: Math.round(prot.p),
                        fat: Math.round(prot.f + 10),
                        carbs: Math.round(side.c)
                    },
                    alternatives: ["Insalata di pollo"],
                    tags: [DietType.PALEO]
                });
            });
        });
    });

    // Breakfasts & Snacks
    const SIMPLE_BREAKFASTS = ["Uova e Bacon", "Bistecca a colazione", "Omelette di soli albumi", "Salsiccia e Uova"];
    SIMPLE_BREAKFASTS.forEach(b => {
        recipes.push({
            name: b,
            description: "Colazione proteica e grassa.",
            ingredients: b.split(' e '),
            instructions: ["Cuocere in padella col grasso animale."],
            cookingTime: "10 min",
            macros: { calories: 400, protein: 30, fat: 30, carbs: 1 },
            alternatives: ["Digiuno"],
            tags: [DietType.CARNIVORE, DietType.PALEO]
        });
    });

    return recipes;
};
