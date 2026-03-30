
import { Meal, DietType } from './types';

// --- DATABASE MEDITERRANEA & DASH ---

const MED_PROTEINS = [
    { name: "Orata al Forno", cal: 180, p: 20, f: 10, c: 0 },
    { name: "Petto di Pollo Bio", cal: 165, p: 31, f: 3.6, c: 0 },
    { name: "Ceci in Umido", cal: 200, p: 12, f: 4, c: 30 },
    { name: "Lenticchie di Castelluccio", cal: 180, p: 15, f: 1, c: 25 },
    { name: "Sarde a Beccafico", cal: 250, p: 20, f: 15, c: 10 },
    { name: "Tacchino alla Piastra", cal: 140, p: 29, f: 2, c: 0 },
    { name: "Mozzarella Light", cal: 180, p: 20, f: 10, c: 2 },
    { name: "Ricotta Fresca", cal: 150, p: 12, f: 10, c: 3 },
    { name: "Nasello al Vapore", cal: 90, p: 18, f: 1, c: 0 },
    { name: "Burger di Tonno Fresco", cal: 200, p: 25, f: 8, c: 0 },
    { name: "Frittata di Cipolle", cal: 220, p: 14, f: 16, c: 5 },
    { name: "Spezzatino di Vitello", cal: 200, p: 22, f: 10, c: 2 },
    { name: "Polpette di Melanzane", cal: 180, p: 8, f: 10, c: 15 },
    { name: "Insalata di Mare", cal: 150, p: 20, f: 5, c: 2 },
    { name: "Calamari in Umido", cal: 170, p: 18, f: 8, c: 5 }
];

const MED_STYLES = [
    { name: "alla Pizzaiola", desc: "cotto nel pomodoro San Marzano con origano e aglio", carbAdd: 5, fatAdd: 5 },
    { name: "al Cartoccio con Agrumi", desc: "chiuso in carta forno con fette di arancia e limone", carbAdd: 2, fatAdd: 2 },
    { name: "in Umido con Olive", desc: "stufato lentamente con olive taggiasche e capperi", carbAdd: 3, fatAdd: 8 },
    { name: "alla Griglia con Erbe", desc: "marinato con rosmarino, timo e grigliato", carbAdd: 0, fatAdd: 5 },
    { name: "al Limone e Prezzemolo", desc: "saltato in padella con emulsione di limone", carbAdd: 1, fatAdd: 5 },
    { name: "con Pomodorini Confit", desc: "accompagnato da pomodorini cotti al forno dolcemente", carbAdd: 8, fatAdd: 5 },
    { name: "in Crosta di Zucchine", desc: "ricoperto di zucchine grattugiate croccanti", carbAdd: 4, fatAdd: 5 },
    { name: "alla Ligure", desc: "con pinoli, patate e fagiolini (in piccole quantità)", carbAdd: 15, fatAdd: 8 },
    { name: "al Vino Bianco", desc: "sfumato con vino bianco secco e prezzemolo", carbAdd: 2, fatAdd: 2 },
    { name: "con Salsa Verde", desc: "servito con salsa di prezzemolo, acciughe e capperi", carbAdd: 1, fatAdd: 10 }
];

const MED_SIDES = [
    { name: "con Insalata Mista e Pomodori", c: 5, f: 5, ing: ["Lattuga", "Pomodoro", "Olio EVO"] },
    { name: "con Riso Venere alle Verdure", c: 35, f: 5, ing: ["Riso Venere", "Zucchine", "Carote"] },
    { name: "con Cous Cous Integrale", c: 30, f: 5, ing: ["Cous Cous", "Verdure"] },
    { name: "con Patate al Forno al Rosmarino", c: 25, f: 5, ing: ["Patate", "Rosmarino", "Olio EVO"] },
    { name: "con Verdure Grigliate (Peperoni/Melanzane)", c: 8, f: 5, ing: ["Peperoni", "Melanzane", "Olio EVO"] },
    { name: "con Farro e Pomodorini", c: 32, f: 5, ing: ["Farro", "Pomodorini"] },
    { name: "con Spinaci Saltati", c: 3, f: 5, ing: ["Spinaci", "Aglio", "Olio EVO"] },
    { name: "con Caponata Light (al forno)", c: 12, f: 8, ing: ["Melanzane", "Sedano", "Pomodoro"] },
    { name: "con Insalata di Finocchi e Arance", c: 10, f: 5, ing: ["Finocchi", "Arance", "Olive nere"] },
    { name: "con Pane Integrale Tostato (1 fetta)", c: 15, f: 0, ing: ["Pane Integrale"] }
];

const MED_BREAKFASTS = [
    "Yogurt Greco con Miele e Noci", "Porridge d'Avena e Frutti di Bosco", "Pane Integrale con Ricotta e Marmellata Bio",
    "Spremuta d'Arancia e Toast Integrale", "Latte Parzialmente Scremato e Fette Biscottate", "Macedonia di Frutta con Scaglie di Mandorle",
    "Pancake Integrali alla Banana", "Frullato di Pesca e Yogurt", "Uovo alla Coque e Pane di Segale"
];

const MED_SNACKS = [
    "Un Frutto di Stagione (Mela/Pera)", "Yogurt Magro", "3 Noci", "Mandorle (15g)", "Carote crude", "Cracker Integrali", "Parmigiano (20g)"
];

export const generateMedRecipes = (): Meal[] => {
    const recipes: Meal[] = [];
    const diets = [DietType.MEDITERRANEAN, DietType.DASH];

    // 1. MAINS -> 15 Prot * 10 Styles * 10 Sides = 1500 recipes
    MED_PROTEINS.forEach(prot => {
        MED_STYLES.forEach(style => {
            MED_SIDES.forEach(side => {
                recipes.push({
                    name: `${prot.name} ${style.name} ${side.name}`,
                    description: `Piatto bilanciato stile Mediterraneo. ${prot.name} preparato ${style.desc}, servito ${side.name}. Ricco di antiossidanti e fibre.`,
                    ingredients: [prot.name, ...side.ing, "Olio Extravergine di Oliva", "Erbe aromatiche"],
                    instructions: [
                        `Preparare ${prot.name} secondo lo stile "${style.name}".`,
                        `Usare poco sale, preferire spezie ed erbe.`,
                        `Preparare il contorno: ${side.name}.`,
                        `Condire rigorosamente con Olio EVO a crudo.`
                    ],
                    cookingTime: "30 min",
                    macros: {
                        calories: Math.round(prot.cal + (style.fatAdd * 9) + (style.carbAdd * 4) + (side.f * 9) + (side.c * 4)),
                        protein: Math.round(prot.p),
                        fat: Math.round(prot.f + style.fatAdd + side.f),
                        carbs: Math.round(prot.c + style.carbAdd + side.c)
                    },
                    alternatives: ["Pasta al Pomodoro e Basilico (integrale)", "Minestrone di Verdure"],
                    tags: diets
                });
            });
        });
    });

    // 2. BREAKFASTS
    MED_BREAKFASTS.forEach((name, i) => {
        recipes.push({
            name: name,
            description: "Colazione sana e ricca di fibre.",
            ingredients: name.split(' e '),
            instructions: ["Assemblare gli ingredienti freschi."],
            cookingTime: "5 min",
            macros: { calories: 300 + (i*5), protein: 12, fat: 10, carbs: 40 },
            alternatives: ["Tè verde e biscotti integrali"],
            tags: diets
        });
    });

    // 3. SNACKS
    MED_SNACKS.forEach(name => {
        recipes.push({
            name: name,
            description: "Spuntino leggero.",
            ingredients: [name],
            instructions: ["Pronto al consumo."],
            cookingTime: "0 min",
            macros: { calories: 100, protein: 2, fat: 2, carbs: 15 },
            alternatives: ["Acqua"],
            tags: diets
        });
    });

    return recipes;
};
