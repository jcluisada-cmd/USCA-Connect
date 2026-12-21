/* ─── TRAITEMENTS — Fiches Patient (HTML) + Fiches Expert (PDF) ─── */
export const FICHES_PATIENT_CATS = [
  {cat:"Sevrage / Maintien",fiches:[{s:"aotal",n:"Acamprosate (Aotal)"},{s:"baclofene",n:"Baclofène"},{s:"nalmefene",n:"Nalméfène (Selincro)"},{s:"naltrexone",n:"Naltrexone (Revia)"},{s:"topiramate",n:"Topiramate (Epitomax)"},{s:"nac",n:"N-Acétylcystéine (NAC)"}]},
  {cat:"TSO",fiches:[{s:"buprenorphine",n:"Buprénorphine (Subutex)"},{s:"methadone",n:"Méthadone"},{s:"naloxone",n:"Naloxone (kit d'urgence)"}]},
  {cat:"Anxiolytiques",fiches:[{s:"alprazolam",n:"Alprazolam (Xanax)"},{s:"bromazepam",n:"Bromazépam (Lexomil)"},{s:"valium",n:"Diazépam (Valium)"},{s:"seresta",n:"Oxazépam (Séresta)"},{s:"prazepam",n:"Prazépam (Lysanxia)"},{s:"propranolol",n:"Propranolol (Avlocardyl)"}]},
  {cat:"Hypnotiques / Sédatifs",fiches:[{s:"agomelatine",n:"Agomélatine (Valdoxan)"},{s:"theralene",n:"Alimémazine (Théralène)"},{s:"tercian",n:"Cyamémazine (Tercian)"},{s:"quviviq",n:"Daridorexant (Quviviq)"},{s:"atarax",n:"Hydroxyzine (Atarax)"},{s:"zopiclone",n:"Zopiclone (Imovane)"}]},
  {cat:"Antidépresseurs",fiches:[{s:"sertraline",n:"Sertraline (Zoloft)"},{s:"venlafaxine",n:"Venlafaxine (Effexor)"},{s:"vortioxetine",n:"Vortioxetine (Brintellix)"}]},
  {cat:"Antipsychotiques",fiches:[{s:"aripiprazole",n:"Aripiprazole (Abilify)"},{s:"chlorpromazine",n:"Chlorpromazine (Largactil)"},{s:"quetiapine",n:"Quétiapine (Xeroquel)"}]},
  {cat:"Thymorégulateurs",fiches:[{s:"lamotrigine",n:"Lamotrigine (Lamictal)"},{s:"lithium",n:"Lithium (Téralithe)"}]},
  {cat:"Stimulants",fiches:[{s:"methylphenidate",n:"Méthylphénidate (Ritaline)"}]}
];

// Fiches substances poussées au patient — HTML servies depuis /fiches-substances/fiche_<slug>_patient.html
export const FICHES_SUBSTANCES_CATS = [
  {cat:"Dépresseurs du SNC",fiches:[{s:"alcool",n:"Alcool"},{s:"ghb",n:"GHB / GBL"}]},
  {cat:"Stimulants",fiches:[{s:"3mmc",n:"3-MMC / Cathinones"},{s:"cocaine",n:"Cocaïne"},{s:"crack",n:"Crack"},{s:"mdma",n:"MDMA / Ecstasy"},{s:"methamphetamine",n:"Méthamphétamine"}]},
  {cat:"Opioïdes",fiches:[{s:"heroine",n:"Héroïne"},{s:"opioides_prescription",n:"Opioïdes de prescription"}]},
  {cat:"Psychodysleptiques",fiches:[{s:"cannabis",n:"Cannabis"},{s:"ketamine",n:"Kétamine"},{s:"lsd",n:"LSD"},{s:"psilocybine",n:"Psilocybine"}]},
  {cat:"Mésusage médicamenteux",fiches:[{s:"bzd_mesusage",n:"Benzodiazépines (mésusage)"},{s:"protoxyde",n:"Protoxyde d'azote (N₂O)"}]},
  {cat:"Tabac",fiches:[{s:"tabac",n:"Tabac / Nicotine"}]}
];

// Les PDFs expert sont servis depuis /fiches-traitements/fiches_expert/fiche_<slug>.pdf
export const FICHES_EXPERT_CATS = [
  {cat:"Neuroleptiques classiques (1ʳᵉ génération)", fiches:[
    {s:"chlorpromazine", n:"Chlorpromazine (Largactil)"},
    {s:"haloperidol",    n:"Halopéridol (Haldol)"}
  ]},
  {cat:"Antipsychotiques atypiques (2ᵉ génération)", fiches:[
    {s:"amisulpride",   n:"Amisulpride (Solian)"},
    {s:"aripiprazole",  n:"Aripiprazole (Abilify)"},
    {s:"clozapine",     n:"Clozapine (Leponex)"},
    {s:"olanzapine",    n:"Olanzapine (Zyprexa)"},
    {s:"quetiapine",    n:"Quétiapine (Xeroquel)"},
    {s:"risperidone",   n:"Rispéridone (Risperdal)"}
  ]}
];
