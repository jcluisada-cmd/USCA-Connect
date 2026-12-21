export const BZD_EQ = [
  {nom:"Diazépam (Valium)",eq:10,t:"20-100h"},
  {nom:"Oxazépam (Séresta)",eq:30,t:"4-15h"},
  {nom:"Alprazolam (Xanax)",eq:0.5,t:"6-12h"},
  {nom:"Lorazépam (Témesta)",eq:1,t:"10-20h"},
  {nom:"Bromazépam (Lexomil)",eq:6,t:"20h"},
  {nom:"Clonazépam (Rivotril)",eq:0.25,t:"18-50h"},
  {nom:"Clorazépate (Tranxène)",eq:15,t:"30-150h"},
  {nom:"Prazépam (Lysanxia)",eq:10,t:"30-150h"},
  {nom:"Zopiclone (Imovane)",eq:7.5,t:"5h"},
  {nom:"Zolpidem (Stilnox)",eq:10,t:"2-3h"}
];

/* Équivalences antipsychotiques — référence 100 mg chlorpromazine (CPZ-eq).
   Sources : Woods 2003, Gardner 2010 (DDD), Atkins 1997, Leucht 2016.
   cls = classe thérapeutique (G1 = 1ère génération / G2 = 2e génération).
   eq = dose en mg équivalant à 100 mg CPZ. */
export const CPZ_EQ = [
  {nom:"Chlorpromazine (Largactil)",cls:"G1",eq:100},
  {nom:"Halopéridol (Haldol)",cls:"G1",eq:2},
  {nom:"Lévomépromazine (Nozinan)",cls:"G1",eq:100},
  {nom:"Cyamémazine (Tercian)",cls:"G1",eq:100},
  {nom:"Loxapine (Loxapac)",cls:"G1",eq:10},
  {nom:"Zuclopenthixol (Clopixol)",cls:"G1",eq:20},
  {nom:"Flupentixol (Fluanxol)",cls:"G1",eq:2},
  {nom:"Rispéridone (Risperdal)",cls:"G2",eq:2},
  {nom:"Palipéridone (Xeplion)",cls:"G2",eq:1.5},
  {nom:"Olanzapine (Zyprexa)",cls:"G2",eq:5},
  {nom:"Quétiapine (Xeroquel)",cls:"G2",eq:150},
  {nom:"Aripiprazole (Abilify)",cls:"G2",eq:7.5},
  {nom:"Clozapine (Leponex)",cls:"G2",eq:50},
  {nom:"Amisulpride (Solian)",cls:"G2",eq:100}
];
