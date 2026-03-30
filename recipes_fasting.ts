
import { Meal, DietType } from './types';

const FASTING_PROTEINS = [
    { name: "Salmone al Forno", cal: 208, p: 20, f: 13, c: 0 },
    { name: "Petto di Pollo", cal: 165, p: 31, f: 3.6, c: 0 },
    { name: "Uova Biologiche (3)", cal: 210, p: 18, f: 15, c: 1 },
    { name: "Tonno Scottato", cal: 144, p: 30, f: 1, c: 0 },
    { name: "Bistecca Magra", cal: 200, p: 28, f: 10, c: 0 },
    { name: "Sgombro alla Griglia", cal: 200, p: 19, f: 13, c: 0 },
    { name: "Gamberi al Limone", cal: 99, p: 24, f: 0.3, c: 0 },
    { name: "Tacchino alla Piastra", cal: 135, p: 30, f: 1, c: 0 },
    { name: "Merluzzo al Vapore", cal: 82, p: 18, f: 0.7, c: 0 },
    { name: "Tofu Saltato", cal: 144, p: 15, f: 8, c: 3 },
    { name: "Lenticchie Rosse", cal: 116, p: 9, f: 0.4, c: 20 },
    { name: "Ceci al Rosmarino", cal: 164, p: 9, f: 3, c: 27 },
    { name: "Fagioli Neri", cal: 130, p: 9, f: 0.5, c: 23 },
    { name: "Tempeh Bio", cal: 195, p: 20, f: 11, c: 8 },
    { name: "Edamame", cal: 120, p: 11, f: 5, c: 9 },
    { name: "Fegato di Pollo", cal: 167, p: 25, f: 6, c: 1 },
    { name: "Sardine in Scatola", cal: 150, p: 18, f: 8, c: 0 },
    { name: "Orata alla Griglia", cal: 100, p: 20, f: 2, c: 0 },
    { name: "Polpo Bollito", cal: 160, p: 30, f: 2, c: 4 },
    { name: "Ricotta Magra", cal: 140, p: 11, f: 8, c: 5 }
];

const FASTING_STYLES = [
    { name: "Semplice con Olio EVO", desc: "condito solo con olio extravergine d'oliva di qualità", carbAdd: 0, fatAdd: 10 },
    { name: "al Limone e Prezzemolo", desc: "marinato con limone fresco e prezzemolo tritato", carbAdd: 2, fatAdd: 0 },
    { name: "con Erbe Mediterranee", desc: "insaporito con rosmarino, timo e origano", carbAdd: 0, fatAdd: 2 },
    { name: "alla Curcuma Golden", desc: "speziato con curcuma, pepe nero e zenzero", carbAdd: 2, fatAdd: 0 },
    { name: "con Aceto Balsamico", desc: "rifinito con riduzione di aceto balsamico di Modena", carbAdd: 4, fatAdd: 0 },
    { name: "al Vapore Leggero", desc: "cotto al vapore per preservare tutti i nutrienti", carbAdd: 0, fatAdd: 0 },
    { name: "Grigliato alla Perfezione", desc: "grigliato con solo sale e pepe", carbAdd: 0, fatAdd: 0 },
    { name: "con Salsa Tahini Light", desc: "accompagnato da salsa di sesamo alleggerita", carbAdd: 3, fatAdd: 5 },
    { name: "alla Paprika Affumicata", desc: "speziato con paprika dolce affumicata", carbAdd: 1, fatAdd: 0 },
    { name: "con Zenzero Fresco", desc: "insaporito con zenzero grattugiato e salsa di soia", carbAdd: 2, fatAdd: 0 },
    { name: "al Pomodoro Fresco", desc: "con pomodorini ciliegino tagliati a metà", carbAdd: 4, fatAdd: 2 },
    { name: "con Aglio e Peperoncino", desc: "saltato con aglio in camicia e peperoncino", carbAdd: 2, fatAdd: 5 },
    { name: "alla Menta e Yogurt", desc: "servito con salsa di yogurt greco e menta", carbAdd: 3, fatAdd: 3 },
    { name: "con Senape e Miele", desc: "glassato con senape di Digione e miele grezzo", carbAdd: 5, fatAdd: 2 },
    { name: "al Curry Leggero", desc: "speziato con mix di curry delicato", carbAdd: 2, fatAdd: 3 }
];

const FASTING_SIDES = [
    { name: "con Verdure Miste Grigliate", c: 8, f: 3, p: 2, ing: ["Zucchine", "Peperoni", "Melanzane"] },
    { name: "con Insalata Verde", c: 4, f: 5, p: 1, ing: ["Lattuga", "Cetrioli", "Olio EVO"] },
    { name: "con Broccoli al Vapore", c: 6, f: 0, p: 3, ing: ["Broccoli", "Limone"] },
    { name: "con Spinaci Saltati", c: 3, f: 4, p: 3, ing: ["Spinaci", "Aglio"] },
    { name: "con Quinoa Integrale", c: 21, f: 2, p: 4, ing: ["Quinoa", "Prezzemolo"] },
    { name: "con Riso Basmati", c: 25, f: 0, p: 3, ing: ["Riso Basmati", "Curcuma"] },
    { name: "con Cavolfiore Arrosto", c: 5, f: 3, p: 2, ing: ["Cavolfiore", "Spezie"] },
    { name: "con Fagiolini al Vapore", c: 7, f: 2, p: 2, ing: ["Fagiolini", "Mandorle a Lamelle"] },
    { name: "con Asparagi", c: 4, f: 2, p: 2, ing: ["Asparagi", "Limone"] },
    { name: "con Zucca Arrosto", c: 12, f: 2, p: 1, ing: ["Zucca", "Rosmarino"] },
    { name: "con Patate Dolci", c: 26, f: 0, p: 2, ing: ["Patate Dolci", "Cannella"] },
    { name: "con Barbabietole", c: 10, f: 0, p: 2, ing: ["Barbabietole", "Aceto"] },
    { name: "con Cavolo Cappuccio", c: 5, f: 0, p: 1, ing: ["Cavolo Cappuccio", "Aceto di Mele"] },
    { name: "con Carote Glassate", c: 12, f: 2, p: 1, ing: ["Carote", "Miele", "Timo"] },
    { name: "con Farro alle Verdure", c: 28, f: 2, p: 5, ing: ["Farro", "Zucchine", "Pomodorini"] }
];

const FASTING_BREAKFASTS = [
    "Uova Strapazzate con Avocado",
    "Smoothie Verde Detox",
    "Yogurt Greco con Noci e Mirtilli",
    "Omelette agli Spinaci",
    "Porridge Proteico con Semi",
    "Toast Integrale con Uova",
    "Bowl di Frutta con Semi di Chia",
    "Frittata con Verdure Miste",
    "Caffè Bulletproof (per Keto IF)",
    "Pancake Proteici alla Banana",
    "Avocado Toast con Uovo Pochè",
    "Muesli con Latte di Mandorla",
    "Chia Pudding con Cocco",
    "Uova Benedictine Light",
    "Smoothie Proteico al Cacao"
];

const FASTING_SNACKS = [
    "Mandorle (20g)",
    "Carote Baby",
    "Mela Verde",
    "Yogurt Greco Naturale",
    "Noci (15g)",
    "Cetrioli con Hummus",
    "Uovo Sodo",
    "Kiwi",
    "Edamame (50g)",
    "Frutta Secca Mista",
    "Avocado (mezzo)",
    "Banana",
    "Semi di Zucca",
    "Olive Verdi",
    "Crackers di Riso con Burro di Mandorle"
];

export const generateFastingRecipes = (): Meal[] => {
    const recipes: Meal[] = [];
    const diets = [DietType.INTERMITTENT_FASTING, DietType.LONGEVITY];

    FASTING_PROTEINS.forEach(prot => {
        FASTING_STYLES.forEach(style => {
            FASTING_SIDES.forEach(side => {
                const totalCal = prot.cal + side.c * 4 + side.f * 9 + side.p * 4 + style.fatAdd * 9;
                const totalCarb = prot.c + style.carbAdd + side.c;
                const totalProtein = prot.p + side.p;
                const totalFat = prot.f + side.f + style.fatAdd;

                recipes.push({
                    name: `${prot.name} ${style.name} ${side.name}`,
                    description: `Piatto bilanciato ideale per il digiuno intermittente. ${prot.name} ${style.desc}, servito ${side.name}. Alto contenuto proteico per preservare la massa muscolare durante le finestre di digiuno.`,
                    ingredients: [prot.name, ...side.ing, "Sale", "Pepe", "Olio EVO"],
                    instructions: [
                        `Preparare ${prot.name} a temperatura ambiente.`,
                        `${style.desc}.`,
                        `Preparare a parte: ${side.ing.join(", ")}.`,
                        `Impiattare in modo equilibrato.`,
                        `Consumare entro la finestra alimentare.`
                    ],
                    cookingTime: "20-30 min",
                    macros: {
                        calories: Math.round(totalCal),
                        protein: Math.round(totalProtein),
                        carbs: Math.round(totalCarb),
                        fat: Math.round(totalFat)
                    },
                    alternatives: [],
                    tags: diets
                });
            });
        });
    });

    FASTING_BREAKFASTS.forEach((b, i) => {
        recipes.push({
            name: b,
            description: `Primo pasto della giornata per rompere il digiuno. Alto contenuto proteico e grassi sani per sostenere l'energia durante tutta la giornata.`,
            ingredients: b.split(" con ").flatMap(x => x.split(" e ")),
            instructions: ["Preparare gli ingredienti.", "Cucinare con cura.", "Servire subito."],
            cookingTime: "10-15 min",
            macros: { calories: 280 + (i % 4) * 35, protein: 15 + (i % 5) * 3, carbs: 15 + (i % 6) * 4, fat: 14 + (i % 4) * 3 },
            alternatives: [],
            tags: diets
        });
    });

    FASTING_SNACKS.forEach((s, i) => {
        recipes.push({
            name: s,
            description: `Snack leggero da consumare durante la finestra alimentare. Ricco di nutrienti essenziali.`,
            ingredients: [s],
            instructions: ["Consumare durante la finestra alimentare."],
            cookingTime: "0 min",
            macros: { calories: 100 + (i % 5) * 20, protein: 3 + (i % 4) * 2, carbs: 8 + (i % 6) * 2, fat: 6 + (i % 5) * 2 },
            alternatives: [],
            tags: diets
        });
    });

    return recipes;
};
