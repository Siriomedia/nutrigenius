
import { Meal, DietType } from './types';

const PALEO_PROTEINS = [
    { name: "Bistecca di Manzo Grass-Fed", cal: 271, p: 26, f: 18, c: 0 },
    { name: "Costolette di Agnello", cal: 280, p: 25, f: 20, c: 0 },
    { name: "Petto di Pollo Ruspante", cal: 165, p: 31, f: 3.6, c: 0 },
    { name: "Salmone Selvaggio", cal: 208, p: 20, f: 13, c: 0 },
    { name: "Bisonte alla Griglia", cal: 143, p: 28, f: 2.4, c: 0 },
    { name: "Fegato di Vitello", cal: 135, p: 21, f: 4, c: 4 },
    { name: "Anatra Arrosto", cal: 201, p: 24, f: 11, c: 0 },
    { name: "Cervo (Venison)", cal: 158, p: 30, f: 3.2, c: 0 },
    { name: "Cinghiale Brasato", cal: 160, p: 28, f: 4, c: 0 },
    { name: "Quaglia Arrosto", cal: 192, p: 25, f: 10, c: 0 },
    { name: "Coniglio alla Cacciatora", cal: 173, p: 33, f: 4, c: 0 },
    { name: "Sgombro Fresco", cal: 200, p: 19, f: 13, c: 0 },
    { name: "Sardine Grigliate", cal: 150, p: 18, f: 8, c: 0 },
    { name: "Gamberi Wild-Caught", cal: 99, p: 24, f: 0.3, c: 0 },
    { name: "Polpo Arrosto", cal: 160, p: 30, f: 2, c: 4 },
    { name: "Ostriche Crude", cal: 68, p: 7, f: 2, c: 4 },
    { name: "Uova Biologiche (3)", cal: 210, p: 18, f: 15, c: 1 },
    { name: "Midollo Osseo Arrosto", cal: 150, p: 7, f: 12, c: 0 },
    { name: "Tacchino Intero", cal: 135, p: 30, f: 1, c: 0 },
    { name: "Trota Salmonata", cal: 148, p: 21, f: 6, c: 0 }
];

const PALEO_STYLES = [
    { name: "con Erbe Selvatiche", desc: "condito con rosmarino, timo e salvia freschi del bosco", carbAdd: 0 },
    { name: "alla Brace", desc: "cotto alla brace con legno di quercia per un sapore affumicato naturale", carbAdd: 0 },
    { name: "con Salsa Chimichurri", desc: "accompagnato da salsa argentina di prezzemolo, aglio e olio", carbAdd: 2 },
    { name: "al Cocco e Lime", desc: "marinato in latte di cocco e succo di lime fresco", carbAdd: 4 },
    { name: "con Guacamole Fresco", desc: "servito con guacamole fatto al momento", carbAdd: 6 },
    { name: "alla Harissa", desc: "speziato con pasta di peperoncino nordafricana", carbAdd: 3 },
    { name: "con Salsa di Mango", desc: "accompagnato da salsa tropicale di mango e coriandolo", carbAdd: 10 },
    { name: "al Ghee e Aglio", desc: "rosolato nel burro chiarificato con aglio schiacciato", carbAdd: 1 },
    { name: "con Pesto di Noci", desc: "condito con pesto di noci, basilico e olio EVO", carbAdd: 3 },
    { name: "marinato al Miele Grezzo", desc: "glassato con miele grezzo e senape", carbAdd: 8 },
    { name: "con Crema di Anacardi", desc: "nappato con salsa cremosa di anacardi", carbAdd: 5 },
    { name: "alla Curcuma e Zenzero", desc: "speziato con curcuma fresca e zenzero grattugiato", carbAdd: 2 },
    { name: "con Bacon Artigianale", desc: "avvolto in pancetta senza nitrati né zucchero", carbAdd: 0 },
    { name: "al Limone Preserved", desc: "cotto con limone sotto sale stile marocchino", carbAdd: 3 },
    { name: "con Tahini", desc: "condito con pasta di sesamo puro", carbAdd: 3 }
];

const PALEO_SIDES = [
    { name: "con Patate Dolci Arrosto", c: 26, f: 3, p: 2, ing: ["Patate Dolci", "Olio di Cocco", "Rosmarino"] },
    { name: "con Cavolfiore Rice", c: 5, f: 4, p: 2, ing: ["Cavolfiore", "Olio di Cocco"] },
    { name: "con Zucchine Grigliate", c: 4, f: 3, p: 1, ing: ["Zucchine", "Olio EVO"] },
    { name: "con Insalata Paleo", c: 8, f: 8, p: 2, ing: ["Rucola", "Noci", "Mela", "Olio EVO"] },
    { name: "con Funghi Portobello", c: 4, f: 5, p: 3, ing: ["Funghi Portobello", "Aglio", "Prezzemolo"] },
    { name: "con Asparagi e Uova", c: 5, f: 8, p: 7, ing: ["Asparagi", "Uova", "Ghee"] },
    { name: "con Verdure Fermentate", c: 4, f: 0, p: 1, ing: ["Crauti", "Kimchi"] },
    { name: "con Chips di Barbabietola", c: 12, f: 5, p: 2, ing: ["Barbabietola", "Olio di Cocco"] },
    { name: "con Purea di Zucca", c: 15, f: 4, p: 1, ing: ["Zucca", "Ghee", "Noce Moscata"] },
    { name: "con Cavolo Nero Croccante", c: 6, f: 6, p: 3, ing: ["Cavolo Nero", "Olio EVO"] },
    { name: "con Carote Glassate al Miele", c: 16, f: 3, p: 1, ing: ["Carote", "Miele Grezzo", "Burro Chiarificato"] },
    { name: "con Broccoli al Vapore", c: 6, f: 3, p: 3, ing: ["Broccoli", "Limone"] },
    { name: "con Spinaci all'Aglio", c: 3, f: 4, p: 3, ing: ["Spinaci", "Aglio", "Olio di Avocado"] },
    { name: "con Radicchio Grigliato", c: 4, f: 5, p: 1, ing: ["Radicchio", "Aceto Balsamico"] },
    { name: "con Finocchi al Forno", c: 7, f: 4, p: 1, ing: ["Finocchi", "Olio EVO", "Anice"] }
];

const PALEO_BREAKFASTS = [
    "Uova Strapazzate con Avocado e Pomodoro",
    "Pancake Paleo alla Banana e Mandorle",
    "Frittata con Spinaci e Funghi",
    "Smoothie Verde con Cocco e Spirulina",
    "Sweet Potato Hash con Uova",
    "Bacon e Uova all'Occhio di Bue",
    "Budino di Chia al Latte di Cocco",
    "Muffin Paleo alle Noci e Mirtilli",
    "Salmone Affumicato con Avocado",
    "Porridge di Semi di Lino e Noci",
    "Omelette con Prosciutto Crudo",
    "Bowl di Frutta con Burro di Mandorle",
    "Crepes di Cocco con Frutti Rossi",
    "Uova in Camicia su Patata Dolce",
    "Granola Paleo con Latte di Mandorla"
];

const PALEO_SNACKS = [
    "Noci Macadamia (30g)",
    "Stick di Sedano con Burro di Mandorle",
    "Uova Sode (2)",
    "Avocado con Sale Rosa",
    "Mela e Noci Pecan",
    "Chips di Cocco Tostato",
    "Bastoncini di Carota con Guacamole",
    "Manzo Essiccato (Beef Jerky Naturale)",
    "Olive e Mandorle",
    "Frutta Secca Mista",
    "Fette di Prosciutto con Melone",
    "Datteri con Noci",
    "Banana con Burro di Nocciole",
    "Cetrioli con Tahini",
    "Bacche di Goji e Anacardi"
];

export const generatePaleoRecipes = (): Meal[] => {
    const recipes: Meal[] = [];
    const diet = DietType.PALEO;

    PALEO_PROTEINS.forEach(prot => {
        PALEO_STYLES.forEach(style => {
            PALEO_SIDES.forEach(side => {
                const totalCal = prot.cal + side.c * 4 + side.f * 9 + side.p * 4 + style.carbAdd * 4;
                const totalCarb = prot.c + style.carbAdd + side.c;
                const totalProtein = prot.p + side.p;
                const totalFat = prot.f + side.f;

                recipes.push({
                    name: `${prot.name} ${style.name} ${side.name}`,
                    description: `Piatto Paleo ricco di nutrienti ancestrali. ${prot.name} ${style.desc}, accompagnato da ${side.name}. Privo di cereali, latticini e legumi.`,
                    ingredients: [prot.name, ...side.ing, "Sale Rosa dell'Himalaya", "Pepe Nero Macinato"],
                    instructions: [
                        `Portare ${prot.name} a temperatura ambiente.`,
                        `Preparazione: ${style.desc}.`,
                        `Cuocere il contorno: ${side.ing.join(", ")}.`,
                        `Impiattare con cura primitiva.`,
                        `Condire con sale rosa.`
                    ],
                    cookingTime: "20-35 min",
                    macros: {
                        calories: Math.round(totalCal),
                        protein: Math.round(totalProtein),
                        carbs: Math.round(totalCarb),
                        fat: Math.round(totalFat)
                    },
                    alternatives: [],
                    tags: [diet]
                });
            });
        });
    });

    PALEO_BREAKFASTS.forEach((b, i) => {
        recipes.push({
            name: b,
            description: `Colazione Paleo energetica e nutriente, senza cereali né latticini. Ingredienti naturali per iniziare la giornata come un cacciatore-raccoglitore.`,
            ingredients: b.split(" con ").flatMap(x => x.split(" e ")),
            instructions: ["Preparare gli ingredienti freschi.", "Cucinare secondo tradizione.", "Servire caldo."],
            cookingTime: "10-15 min",
            macros: { calories: 300 + (i % 4) * 40, protein: 15 + (i % 5) * 3, carbs: 12 + (i % 6) * 4, fat: 18 + (i % 4) * 3 },
            alternatives: [],
            tags: [diet]
        });
    });

    PALEO_SNACKS.forEach((s, i) => {
        recipes.push({
            name: s,
            description: `Snack Paleo naturale, ricco di grassi buoni e proteine. Perfetto per spuntini durante la giornata.`,
            ingredients: [s],
            instructions: ["Consumare al naturale."],
            cookingTime: "0 min",
            macros: { calories: 120 + (i % 5) * 25, protein: 3 + (i % 4) * 2, carbs: 6 + (i % 6) * 2, fat: 8 + (i % 5) * 3 },
            alternatives: [],
            tags: [diet]
        });
    });

    return recipes;
};
