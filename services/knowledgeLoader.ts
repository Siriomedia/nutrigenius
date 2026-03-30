// Knowledge Loader - Returns pre-compiled knowledge excerpts for browser compatibility
// Note: In browser environment, we use bundled knowledge data instead of filesystem access

interface KnowledgeChunk {
  source: string;
  topic: string[];
  content: string;
}

const TOPIC_KEYWORDS: Record<string, string[]> = {
  keto: ['chetogenica', 'chetosi', 'keto', 'chetoni', 'ketosis', 'low carb', 'carboidrati'],
  fasting: ['digiuno', 'intermittente', 'fasting', '16/8', 'autofagia', 'insulina'],
  longevity: ['longevità', 'invecchiamento', 'longo', 'mima-digiuno', 'rigenerazione', 'telomeri', 'telomerasa'],
  lowcarb: ['low carb', 'carboidrati', 'zuccheri', 'insulina', 'glucosio'],
  recipes: ['ricetta', 'ricette', 'ingredienti', 'preparazione', 'cottura', 'recipe'],
  carnivore: ['carnivore', 'carne', 'animale', 'proteine', 'meat', 'beef', 'ribeye'],
  metabolism: ['metabolismo', 'calorie', 'energia', 'grassi', 'bruciare'],
  paleo: ['paleo', 'paleolitico', 'hunter-gatherer', 'ancestrale', 'cordain', 'superfoods'],
  mediterranean: ['mediterranea', 'mediterranean', 'olio', 'olive oil', 'verdure', 'pesce', 'sostenibile'],
  dash: ['dash', 'sodium', 'sodio', 'ipertensione', 'blood pressure', 'cuore', 'heart']
};

const BUNDLED_KNOWLEDGE: KnowledgeChunk[] = [
  {
    source: 'keto_science',
    topic: ['keto', 'lowcarb', 'metabolism'],
    content: 'La dieta chetogenica induce uno stato metabolico chiamato chetosi, dove il corpo utilizza i grassi come fonte primaria di energia invece dei carboidrati. I chetoni prodotti dal fegato forniscono energia al cervello e ai muscoli. Per entrare in chetosi, è necessario limitare i carboidrati a 20-50g al giorno, aumentare il consumo di grassi sani e mantenere un apporto proteico moderato.'
  },
  {
    source: 'fasting_guide',
    topic: ['fasting', 'longevity', 'metabolism'],
    content: 'Il digiuno intermittente attiva processi di autofagia cellulare, migliorando la sensibilità insulinica e promuovendo la rigenerazione cellulare. Il protocollo 16/8 prevede 16 ore di digiuno e 8 ore di alimentazione. Durante il digiuno, il corpo passa dalla combustione del glucosio a quella dei grassi, producendo chetoni che hanno effetti neuroprotettivi.'
  },
  {
    source: 'longo_longevity',
    topic: ['longevity', 'fasting', 'metabolism'],
    content: 'La Dieta della Longevità del Prof. Valter Longo si basa su studi scientifici che dimostrano come periodi di restrizione calorica attivino geni della longevità. Il programma Mima-Digiuno di 5 giorni promuove la rigenerazione delle cellule staminali e riduce i fattori di rischio per malattie croniche. Una dieta prevalentemente vegetale con pesce 2-3 volte a settimana è raccomandata.'
  },
  {
    source: 'mediterranean_diet',
    topic: ['mediterranean', 'longevity', 'recipes'],
    content: 'La dieta mediterranea è ricca di olio d\'oliva extravergine, verdure, legumi, pesce e cereali integrali. Studi epidemiologici dimostrano una riduzione del rischio cardiovascolare del 30%. L\'olio d\'oliva contiene polifenoli antiossidanti. Il consumo moderato di vino rosso durante i pasti è parte della tradizione. Limitare carni rosse e processate.'
  },
  {
    source: 'dash_heart',
    topic: ['dash', 'mediterranean', 'metabolism'],
    content: 'La dieta DASH (Dietary Approaches to Stop Hypertension) è clinicamente provata per ridurre la pressione arteriosa. Enfatizza frutta, verdura, latticini magri e cereali integrali. Limita sodio a 2300mg/giorno (idealmente 1500mg). Ricca di potassio, magnesio e calcio. Riduce colesterolo LDL e migliora la salute cardiovascolare.'
  },
  {
    source: 'paleo_ancestral',
    topic: ['paleo', 'carnivore', 'metabolism'],
    content: 'La dieta Paleo si basa sull\'alimentazione dei nostri antenati cacciatori-raccoglitori. Esclude cereali, legumi, latticini e cibi processati. Privilegia carni grass-fed, pesce selvaggio, uova, verdure, frutta, noci e semi. L\'eliminazione di anti-nutrienti come lectine e fitati migliora l\'assorbimento dei nutrienti e riduce l\'infiammazione intestinale.'
  },
  {
    source: 'carnivore_protocol',
    topic: ['carnivore', 'paleo', 'metabolism'],
    content: 'La dieta carnivora elimina tutti i cibi vegetali, basandosi esclusivamente su prodotti animali: carne, pesce, uova, organi. Proponenti riportano miglioramenti in condizioni autoimmuni e digestive. Il profilo nutrizionale della carne grass-fed include vitamina B12, ferro eme, zinco e acidi grassi omega-3. Importante variare i tagli e includere organi per completezza nutrizionale.'
  },
  {
    source: 'protein_synthesis',
    topic: ['metabolism', 'carnivore', 'recipes'],
    content: 'Per la sintesi proteica muscolare ottimale, consumare 1.6-2.2g di proteine per kg di peso corporeo. Distribuire l\'apporto proteico in 4-5 pasti da 25-40g ciascuno massimizza la risposta anabolica. Proteine ad alto valore biologico: uova, carni, pesce, latticini. La leucina è l\'aminoacido chiave per attivare mTOR e la sintesi proteica.'
  }
];

export function getRelevantKnowledge(dietType: string, query?: string, maxChunks: number = 5): string {
  const dietTopicMap: Record<string, string[]> = {
    'Keto': ['keto', 'lowcarb', 'metabolism'],
    'Low Carb': ['lowcarb', 'keto', 'metabolism'],
    'Mediterranean': ['mediterranean', 'longevity', 'recipes'],
    'High Protein': ['metabolism', 'carnivore', 'recipes'],
    'Plant-based': ['mediterranean', 'dash', 'recipes'],
    'Carnivore': ['carnivore', 'paleo', 'metabolism'],
    'DASH': ['dash', 'mediterranean', 'metabolism'],
    'Paleo': ['paleo', 'carnivore', 'longevity'],
    'Intermittent Fasting': ['fasting', 'longevity', 'metabolism'],
    'Longevity': ['longevity', 'fasting', 'mediterranean']
  };
  
  const relevantTopics = dietTopicMap[dietType] || ['general'];
  
  if (query?.toLowerCase().includes('digiuno') || query?.toLowerCase().includes('fasting')) {
    relevantTopics.unshift('fasting');
  }
  
  let relevantChunks = BUNDLED_KNOWLEDGE.filter(chunk => 
    chunk.topic.some(t => relevantTopics.includes(t))
  );
  
  if (relevantChunks.length === 0) {
    relevantChunks = BUNDLED_KNOWLEDGE.slice(0, maxChunks);
  }
  
  const shuffled = relevantChunks.sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, maxChunks);
  
  return selected.map(c => `[${c.source}]: ${c.content}`).join('\n\n');
}
