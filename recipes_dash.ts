
import { Meal, DietType } from './types';

const DASH_PROTEINS = [
    { name: "Petto di Pollo alla Griglia", cal: 165, p: 31, f: 3.6, c: 0 },
    { name: "Filetto di Merluzzo al Vapore", cal: 82, p: 18, f: 0.7, c: 0 },
    { name: "Salmone al Forno", cal: 208, p: 20, f: 13, c: 0 },
    { name: "Tacchino Arrosto", cal: 135, p: 30, f: 1, c: 0 },
    { name: "Tonno Fresco Scottato", cal: 144, p: 30, f: 1, c: 0 },
    { name: "Gamberetti al Limone", cal: 99, p: 24, f: 0.3, c: 0 },
    { name: "Petto di Anatra (senza pelle)", cal: 140, p: 28, f: 2, c: 0 },
    { name: "Branzino al Cartoccio", cal: 124, p: 24, f: 2.5, c: 0 },
    { name: "Tofu Saltato", cal: 144, p: 15, f: 8, c: 3 },
    { name: "Fagioli Cannellini", cal: 120, p: 8, f: 0.5, c: 21 },
    { name: "Lenticchie Rosse", cal: 116, p: 9, f: 0.4, c: 20 },
    { name: "Ceci al Rosmarino", cal: 164, p: 9, f: 3, c: 27 },
    { name: "Sgombro al Forno", cal: 200, p: 19, f: 13, c: 0 },
    { name: "Orata alla Mediterranea", cal: 100, p: 20, f: 2, c: 0 },
    { name: "Polpette di Tacchino Light", cal: 170, p: 22, f: 8, c: 2 },
    { name: "Tempeh Marinato", cal: 195, p: 20, f: 11, c: 8 },
    { name: "Uova Sode (2)", cal: 140, p: 12, f: 10, c: 1 },
    { name: "Edamame al Vapore", cal: 120, p: 11, f: 5, c: 9 },
    { name: "Sardine Fresche", cal: 150, p: 18, f: 8, c: 0 },
    { name: "Filetto di Sogliola", cal: 86, p: 18, f: 1, c: 0 }
];

const DASH_STYLES = [
    { name: "al Limone e Erbe", desc: "marinato con succo di limone fresco, timo e rosmarino", carbAdd: 1 },
    { name: "alle Erbe Mediterranee", desc: "condito con origano, basilico e prezzemolo fresco", carbAdd: 0 },
    { name: "con Pomodorini e Basilico", desc: "saltato con pomodorini ciliegino e basilico fresco", carbAdd: 4 },
    { name: "al Vapore con Zenzero", desc: "cotto al vapore con fettine di zenzero fresco", carbAdd: 1 },
    { name: "alla Curcuma", desc: "speziato con curcuma, pepe nero e un filo d'olio EVO", carbAdd: 1 },
    { name: "con Salsa di Yogurt", desc: "accompagnato da salsa di yogurt greco magro ed erbe", carbAdd: 3 },
    { name: "Grigliato con Pepe Rosa", desc: "grigliato e finito con pepe rosa e scorza di limone", carbAdd: 0 },
    { name: "all'Arancia", desc: "glassato con succo d'arancia fresco e semi di finocchio", carbAdd: 6 },
    { name: "con Capperi e Olive", desc: "insaporito con capperi di Pantelleria e olive taggiasche", carbAdd: 2 },
    { name: "al Prezzemolo e Aglio", desc: "condito con trito di prezzemolo e aglio leggero", carbAdd: 1 },
    { name: "con Verdure Julienne", desc: "servito su un letto di verdure tagliate a julienne", carbAdd: 5 },
    { name: "alla Senape di Digione", desc: "spennellato con senape e miele in cottura", carbAdd: 4 },
    { name: "con Pesto Leggero", desc: "condito con pesto genovese alleggerito", carbAdd: 2 },
    { name: "al Vino Bianco", desc: "sfumato con vino bianco secco e scalogno", carbAdd: 2 },
    { name: "alla Paprika Dolce", desc: "speziato con paprika dolce affumicata", carbAdd: 1 }
];

const DASH_SIDES = [
    { name: "con Quinoa alle Verdure", c: 21, p: 4, f: 2, ing: ["Quinoa", "Zucchine", "Peperoni"] },
    { name: "con Riso Integrale", c: 23, p: 3, f: 1, ing: ["Riso Integrale", "Prezzemolo"] },
    { name: "con Insalata Mista", c: 5, p: 1, f: 5, ing: ["Lattuga", "Pomodori", "Cetrioli", "Olio EVO"] },
    { name: "con Patate Dolci al Forno", c: 26, p: 2, f: 0, ing: ["Patate Dolci", "Rosmarino"] },
    { name: "con Broccoli al Vapore", c: 6, p: 3, f: 0, ing: ["Broccoli", "Limone"] },
    { name: "con Spinaci Saltati", c: 3, p: 3, f: 3, ing: ["Spinaci", "Aglio", "Olio EVO"] },
    { name: "con Cavolfiore Arrosto", c: 5, p: 2, f: 3, ing: ["Cavolfiore", "Curcuma"] },
    { name: "con Farro e Pomodorini", c: 28, p: 5, f: 2, ing: ["Farro", "Pomodorini", "Basilico"] },
    { name: "con Cous Cous alle Verdure", c: 24, p: 4, f: 1, ing: ["Cous Cous", "Zucchine", "Carote"] },
    { name: "con Asparagi Grigliati", c: 4, p: 2, f: 2, ing: ["Asparagi", "Olio EVO"] },
    { name: "con Fagiolini e Mandorle", c: 8, p: 3, f: 5, ing: ["Fagiolini", "Mandorle a Lamelle"] },
    { name: "con Insalata di Barbabietole", c: 10, p: 2, f: 3, ing: ["Barbabietole", "Rucola", "Noci"] },
    { name: "con Zucca al Forno", c: 12, p: 1, f: 2, ing: ["Zucca", "Salvia"] },
    { name: "con Carote Glassate", c: 14, p: 1, f: 2, ing: ["Carote", "Miele", "Timo"] },
    { name: "con Piselli e Menta", c: 12, p: 5, f: 1, ing: ["Piselli", "Menta Fresca"] }
];

const DASH_BREAKFASTS = [
    "Porridge d'Avena con Banana e Cannella",
    "Yogurt Greco Magro con Frutti di Bosco",
    "Toast Integrale con Avocado",
    "Smoothie di Spinaci e Mela",
    "Muesli con Latte Scremato",
    "Uova Strapazzate con Pomodoro",
    "Pancake Integrali con Mirtilli",
    "Chia Pudding con Mango",
    "Frullato di Banana e Burro d'Arachidi",
    "Fette Biscottate con Ricotta e Miele",
    "Bowl di Quinoa con Frutta Fresca",
    "Spremuta d'Arancia e Toast con Marmellata Senza Zucchero",
    "Omelette agli Albumi con Verdure",
    "Granola Fatta in Casa con Yogurt",
    "Avena Overnight con Semi di Chia"
];

const DASH_SNACKS = [
    "Mela e 10 Mandorle",
    "Carote Baby e Hummus",
    "Yogurt Magro Naturale",
    "Frutta Secca Mista (30g)",
    "Banana",
    "Cetrioli con Tzatziki Light",
    "Frutti di Bosco Freschi",
    "Pera e Noci (5)",
    "Gallette di Riso con Avocado",
    "Edamame (50g)",
    "Arancia Fresca",
    "Crackers Integrali con Formaggio Magro",
    "Succo di Melograno",
    "Kiwi (2)",
    "Barretta ai Cereali Senza Zucchero"
];

export const generateDashRecipes = (): Meal[] => {
    const recipes: Meal[] = [];
    const diet = DietType.DASH;

    DASH_PROTEINS.forEach(prot => {
        DASH_STYLES.forEach(style => {
            DASH_SIDES.forEach(side => {
                const totalCal = prot.cal + side.c * 4 + side.f * 9 + side.p * 4;
                const totalCarb = prot.c + style.carbAdd + side.c;
                const totalProtein = prot.p + side.p;

                recipes.push({
                    name: `${prot.name} ${style.name} ${side.name}`,
                    description: `Piatto salutare a basso contenuto di sodio. ${prot.name} preparato ${style.desc}, servito ${side.name}. Ideale per la salute cardiovascolare.`,
                    ingredients: [prot.name, ...side.ing, "Sale (poco)", "Pepe", "Olio EVO"],
                    instructions: [
                        `Preparare ${prot.name} secondo la tecnica indicata.`,
                        `${style.desc}.`,
                        `Cucinare a parte: ${side.ing.join(", ")}.`,
                        `Impiattare con cura, evitando sale aggiunto.`,
                        `Servire con un filo d'olio EVO a crudo.`
                    ],
                    cookingTime: "25-35 min",
                    macros: {
                        calories: Math.round(totalCal),
                        protein: Math.round(totalProtein),
                        carbs: Math.round(totalCarb),
                        fat: Math.round(prot.f + side.f)
                    },
                    alternatives: [],
                    tags: [diet, DietType.MEDITERRANEAN]
                });
            });
        });
    });

    DASH_BREAKFASTS.forEach((b, i) => {
        recipes.push({
            name: b,
            description: `Colazione DASH equilibrata e ricca di fibre. Basso contenuto di sodio, perfetta per iniziare la giornata con energia.`,
            ingredients: b.split(" con ").flatMap(x => x.split(" e ")),
            instructions: ["Preparare gli ingredienti.", "Combinare secondo la ricetta.", "Servire subito."],
            cookingTime: "5-10 min",
            macros: { calories: 250 + (i % 3) * 30, protein: 8 + (i % 4) * 2, carbs: 35 + (i % 5) * 3, fat: 6 + (i % 3) * 2 },
            alternatives: [],
            tags: [diet]
        });
    });

    DASH_SNACKS.forEach((s, i) => {
        recipes.push({
            name: s,
            description: `Snack DASH leggero e nutriente, ideale per controllare la fame senza eccedere con sodio e grassi saturi.`,
            ingredients: [s],
            instructions: ["Consumare al naturale."],
            cookingTime: "0 min",
            macros: { calories: 80 + (i % 4) * 20, protein: 2 + (i % 3), carbs: 10 + (i % 5) * 2, fat: 2 + (i % 4) },
            alternatives: [],
            tags: [diet]
        });
    });

    return recipes;
};
