import { C } from '../theme.js'

/* ══════════════════════ CLINICAL DATA ══════════════════════ */
export const SUBSTANCES = {
  alcool: {
    name:"Alcool", icon:"🍷", color:C.a[600],
    critereHosp:"CIWA-Ar ≥ 8 ou PAWSS ≥ 4, comorbidité sévère ou échec ambulatoire",
    sevrageJ1J4:{ title:"BZD symptom-triggered + Thiamine IV + Correction électrolytique", details:[
      {label:"Diazépam (Valium)",desc:"10-20 mg PO toutes les 1-2h selon Cushman, max 100 mg/j. Si hépatopathie → Oxazépam (Séresta) 25-50 mg"},
      {label:"Thiamine (Vitamine B1)",desc:"500 mg IV/j pendant 3-5 jours (prévention Gayet-Wernicke)"},
      {label:"Hydratation",desc:"Sérum physiologique + correction K+, Mg²⁺, phosphore"},
      {label:"Surveillance",desc:"Score Cushman ou CIWA-Ar toutes les 4-6h"}
    ]},
    decisionJ8:"Choisir naltrexone ou acamprosate ; envisager baclofène si hépatopathie avancée ou échec des antagonistes opioïdes",
    traitements:[
      {mol:"Naltrexone",marque:"Revia",poso:"50 mg/j",debut:"J5",ind:"Objectif abstinence, fonction hépatique normale",amm:"AMM",ci:"Hépatite aiguë, IH sévère, traitement opioïde en cours",np:"A"},
      {mol:"Acamprosate",marque:"Aotal",poso:"666 mg ×3/j (>60kg)",debut:"J5",ind:"Objectif abstinence, modulation glutamatergique",amm:"AMM",ci:"IR sévère (ClCr <30)",np:"A"},
      {mol:"Nalméfène",marque:"Selincro",poso:"18 mg à la demande, 1-2h avant exposition",debut:"Post-sevrage",ind:"Objectif réduction (pas abstinence)",amm:"AMM",ci:"Traitement opioïde en cours",np:"A"},
      {mol:"Baclofène",marque:"Baclofène",poso:"15-20 mg/j → +10 mg/3-4j → 30-80 mg/j",debut:"J5-J8",ind:"Hépatopathie avancée, échec NTX/acamprosate",amm:"Hors AMM",ci:"Épilepsie non contrôlée, IR sévère",np:"B"},
      {mol:"Topiramate",marque:"Epitomax",poso:"25-50 mg/j → 200-300 mg/j",debut:"J8+",ind:"Craving persistant, insomnie, anxiété résiduelle",amm:"Hors AMM",ci:"Lithiase rénale, glaucome angle fermé",np:"B"},
      {mol:"Disulfirame",marque:"Espéral",poso:"500 mg/j → 250 mg/j",debut:"Après sevrage complet",ind:"Patient très motivé, supervision possible",amm:"AMM",ci:"Hépatopathie sévère, cardiopathie, neuropathie",np:"B"}
    ],
    redFlags:["CIWA-Ar ≥ 25","Delirium tremens","Convulsions","Hépatopathie décompensée"],
    nonPharma:[
      {type:"Acupuncture NADA",timing:"J1-J3 ++",ind:"Craving, anxiété, insomnie de sevrage"},
      {type:"Hypnose",timing:"J4-J8",ind:"Automatismes, triggers, gestion émotionnelle"},
      {type:"Thérapie VR",timing:"J7-J12",ind:"Cue-exposure (environnements festifs/domestiques)"},
      {type:"tDCS",timing:"J5-J9",ind:"Si craving VAS ≥7/10 persistant malgré tt de fond + TCC"}
    ]
  },
  opioides: {
    name:"Opioïdes",icon:"💉",color:C.n[700],
    critereHosp:"COWS ≥ 8 ; grossesse ou comorbidité grave",
    sevrageJ1J4:{title:"Induction buprénorphine ou méthadone + contrôle symptômes autonomes",details:[
      {label:"Buprénorphine (Subutex)",desc:"4-8 mg J1 (fractionnée). Attendre COWS ≥ 8 avant induction. ↑ jusqu'à 16 mg/j"},
      {label:"Méthadone",desc:"10-30 mg J1 ; +10 mg/5j → 60-120 mg/j. Si déjà sous TSO ou refusant BHD"},
      {label:"Clonidine",desc:"0,1-0,3 mg /6-8h si hyperactivité sympathique ou CI agonistes"},
      {label:"Symptomatique",desc:"Lopéramide (diarrhées), ibuprofène (myalgies), métopimazine (nausées)"}
    ]},
    decisionJ8:"Ajuster la dose TSO ; évaluer éligibilité naltrexone si sevrage complet ≥ 7j",
    traitements:[
      {mol:"Buprénorphine",marque:"Subutex / génériques",poso:"2-16 mg/j SL",debut:"J1",ind:"TSO 1ère intention",amm:"AMM",ci:"IR sévère, association agonistes opioïdes purs",np:"A"},
      {mol:"Méthadone",marque:"Méthadone AP-HP",poso:"60-120 mg/j",debut:"J1",ind:"Forte dépendance, échec BHD, déjà sous TSO",amm:"AMM",ci:"IR sévère (relative), allongement QT",np:"A"},
      {mol:"Naltrexone",marque:"Revia",poso:"50 mg/j",debut:"Après ≥7j abstinence",ind:"Motivation abstinence totale",amm:"AMM",ci:"⚠️ Patient sous opioïdes (sevrage précipité !)",np:"B"}
    ],
    redFlags:["Sevrage précipité","Dépression respiratoire","COWS > 24","Association dépresseurs (BZD/OH)"],
    nonPharma:[
      {type:"Acupuncture NADA",timing:"J1-J5",ind:"Douleurs de sevrage, insomnie, syndrome neurovégétatif"},
      {type:"Hypnose",timing:"J4-J10",ind:"Hypnoanalgésie, gestion du craving"},
      {type:"Thérapie VR",timing:"J8-J12",ind:"Relaxation, prévention rechute"},
      {type:"tDCS",timing:"J5-J9",ind:"Craving persistant ou échec psychothérapies"}
    ]
  },
  stimulants: {
    name:"Cocaïne / Crack",icon:"⚡",color:C.r[600],
    critereHosp:"Intoxication aiguë, complication CV, psychose ou grossesse",
    sevrageJ1J4:{title:"Sédation BZD + surveillance ECG + refroidissement + halopéridol si psychose",details:[
      {label:"Diazépam",desc:"5-10 mg IV/PO si agitation, titrer jusqu'à 20 mg"},
      {label:"Halopéridol",desc:"2-5 mg IM/IV si hallucinations / psychose"},
      {label:"Monitorage",desc:"ECG systématique, surveillance cardiaque continue"},
      {label:"Crack : complications respi",desc:"Auscultation, SpO2, radio thorax si dyspnée/hémoptysie"}
    ]},
    decisionJ8:"Contingency management + community reinforcement ; envisager topiramate ou disulfiram",
    traitements:[
      {mol:"Topiramate",marque:"Epitomax",poso:"25-50 mg/j → progressif",debut:"J5-J8",ind:"Craving persistant",amm:"Hors AMM",ci:"Lithiase rénale, glaucome",np:"C"},
      {mol:"Disulfirame",marque:"Espéral",poso:"250 mg/j",debut:"Post-sevrage",ind:"Anti-craving cocaïne (inhib. DBH)",amm:"Hors AMM",ci:"IH sévère, cardiopathie",np:"C"},
      {mol:"N-acétylcystéine",marque:"Mucomyst",poso:"1200-2400 mg/j",debut:"J1",ind:"Modulation glutamatergique",amm:"Hors AMM",ci:"Allergie (rare)",np:"C"},
      {mol:"Bupropion",marque:"Zyban",poso:"150 mg bid",debut:"J5",ind:"Craving + sevrage tabagique",amm:"Hors AMM",ci:"Épilepsie, TCA",np:"C"}
    ],
    redFlags:["Psychose aiguë","Complications CV (SCA, AVC)","Hyperthermie","Grossesse"],
    nonPharma:[
      {type:"Thérapie VR",timing:"J5-J12",ind:"Cue-exposure + skills training (++ pertinent sans pharmaco spécifique)"},
      {type:"Hypnose",timing:"J4-J10",ind:"Craving, impulsivité, automatismes"},
      {type:"Acupuncture",timing:"J3-J8",ind:"Craving, anxiété, insomnie"},
      {type:"tDCS",timing:"J5-J9",ind:"Craving persistant ou échec psychothérapeutique"}
    ]
  },
  cannabis: {
    name:"Cannabis",icon:"🌿",color:C.t[600],
    critereHosp:"Usage quotidien lourd + comorbidité psy grave ou cannabinoïdes de synthèse",
    sevrageJ1J4:{title:"Soutien psychologique + environnement calme + symptomatique",details:[
      {label:"Hydroxyzine (Atarax)",desc:"25-50 mg au coucher si insomnie"},
      {label:"Oxazépam (Séresta)",desc:"10-30 mg/j si anxiété marquée (5-7j max)"},
      {label:"Cannabinoïdes synthétiques",desc:"BZD si agitation + antipsychotiques atypiques si hallucinations + surv. cardiaque/hépatique"}
    ]},
    decisionJ8:"Structurer programme psychothérapie ; envisager NAC ou gabapentine",
    traitements:[
      {mol:"N-acétylcystéine",marque:"Mucomyst",poso:"1200 mg bid",debut:"J5-J8",ind:"Craving persistant",amm:"Hors AMM",ci:"Allergie",np:"B"},
      {mol:"Gabapentine",marque:"Neurontin",poso:"300 mg tid",debut:"J5-J8",ind:"Craving + insomnie + anxiété",amm:"Hors AMM",ci:"IR (ajuster poso)",np:"C"}
    ],
    redFlags:["Psychose aiguë","Hallucinations","Hyperemesis cannabinoïde","Cannabinoïdes de synthèse"],
    nonPharma:[
      {type:"Hypnose",timing:"J4-J10",ind:"Irritabilité, sommeil, gestion émotionnelle"},
      {type:"Acupuncture",timing:"J2-J8",ind:"Insomnie, anxiété"},
      {type:"Thérapie VR",timing:"J6-J12",ind:"Relaxation immersive, gestion stress"},
      {type:"tDCS",timing:"J5-J9",ind:"Patients résistants aux psychothérapies"}
    ]
  },
  bzd: {
    name:"Benzodiazépines",icon:"💊",color:C.n[500],
    critereHosp:"Consommation > 40 mg diazépam-eq/j ou usage prolongé > 3 mois",
    sevrageJ1J4:{title:"Conversion BZD longue demi-vie + taper hyperbolique + surv. CIWA-B",details:[
      {label:"Conversion au diazépam",desc:"Calculer dose équivalente. Ex: alprazolam 1 mg ≈ diazépam 10 mg"},
      {label:"Dose < 50 mg DZP-eq, < 6 mois",desc:"Taper hyperbolique : -10% tous les 3-7 jours"},
      {label:"Dose > 50 mg ou > 6 mois",desc:"Taper lent : -5%/semaine + carbamazépine ou gabapentine"},
      {label:"Si hépatopathie",desc:"Préférer oxazépam ou lorazépam (métabolisme non hépatique)"}
    ]},
    decisionJ8:"Définir rythme de réduction et adjuvants (carbamazépine/gabapentine)",
    traitements:[
      {mol:"Carbamazépine",marque:"Tégrétol",poso:"200-600 mg/j",debut:"J1-J4",ind:"Adjuvant si dose élevée, prévention convulsions",amm:"Hors AMM",ci:"Bloc AV, porphyrie",np:"B"},
      {mol:"Gabapentine",marque:"Neurontin",poso:"900-1800 mg/j",debut:"J1-J4",ind:"Insomnie, anxiété de sevrage",amm:"Hors AMM",ci:"IR sévère",np:"C"},
      {mol:"Flumazénil",marque:"Anexate",poso:"Perfusion lente sous surveillance",debut:"J5+",ind:"Innovation : désensibilisation supervisée",amm:"Hors AMM",ci:"Épilepsie, dépendance BZD non stabilisée",np:"C"}
    ],
    redFlags:["Convulsions","Delirium","Polydépendance OH/opioïdes","Dose > 50 mg DZP-eq"],
    nonPharma:[
      {type:"Acupuncture",timing:"J1-J8",ind:"Anxiété de sevrage, insomnie (++ indiqué)"},
      {type:"Hypnose",timing:"J4-J12",ind:"Gestion anxiété, autohypnose post-sortie (++ indiqué)"},
      {type:"Thérapie VR",timing:"J5-J12",ind:"Relaxation immersive en complément du taper"},
      {type:"tDCS/rTMS",timing:"J5+",ind:"Anxiété résiduelle ou insomnie"}
    ]
  },
  nps: {
    name:"NPS / Cathinones",icon:"🧪",color:C.a[700],
    critereHosp:"Complications médicales, comorbidité psy, chemsex avec risque infectieux",
    sevrageJ1J4:{title:"PEC syndromique (stimulant → protocole stimulants ; sédatif → sédatifs)",details:[
      {label:"Profil stimulant (3-MMC, cathinones)",desc:"BZD sédatives + ECG + surveillance + refroidissement si hyperthermie"},
      {label:"Chemsex / slam",desc:"Dépistage VIH, VHC, VHB systématique. TPE si rapport à risque < 48h"},
      {label:"Bilan infectieux",desc:"Liaison hépatologie si sérologies +. Bilan IST complet"},
      {label:"Évaluation psy",desc:"Thymie à distance (J7+) : épisode dépressif post-stimulants fréquent"}
    ]},
    decisionJ8:"Programme psychothérapie intensive + réinsertion ; topiramate/disulfiram si craving",
    traitements:[
      {mol:"Topiramate",marque:"Epitomax",poso:"25-300 mg/j progressif",debut:"J8+",ind:"Craving persistant",amm:"Hors AMM",ci:"Lithiase rénale",np:"C"},
      {mol:"N-acétylcystéine",marque:"Mucomyst",poso:"1200 mg bid",debut:"J1",ind:"Modulation glutamatergique",amm:"Hors AMM",ci:"Allergie",np:"C"}
    ],
    redFlags:["Psychose aiguë","Hyperthermie sévère","Complication CV","Sérologies VIH/VHC+","Risque suicidaire (post-crash)"],
    nonPharma:[
      {type:"Thérapie VR",timing:"J5-J12",ind:"Scénarios chemsex/festifs, compétences de refus"},
      {type:"Hypnose",timing:"J5-J10",ind:"Gestion impulsivité, triggers"},
      {type:"Acupuncture",timing:"J2-J8",ind:"Anxiété, insomnie post-crash"},
      {type:"tDCS",timing:"J5-J9",ind:"Craving persistant"}
    ]
  },
  ketamine: {
    name:"Kétamine",icon:"🔮",color:C.t[800],
    critereHosp:"Complications somatiques (cystite, hépatotoxicité), usage compulsif quotidien",
    sevrageJ1J4:{title:"Approche symptomatique — pas de protocole standardisé",details:[
      {label:"Symptomatique",desc:"BZD si anxiété, antalgiques, antiémétiques"},
      {label:"Bilan somatique",desc:"ECBU + écho vésicale (cystite kétaminique), bilan hépatique/rénal"},
      {label:"Avis urologique",desc:"Systématique si plaintes urinaires (pollakiurie, hématurie)"},
      {label:"Paradoxe thérapeutique",desc:"Kétamine/eskétamine = traitement (dépression résistante) ≠ substance addictive"}
    ]},
    decisionJ8:"Évaluation psy complète, PEC comorbidités, orientation psychothérapique",
    traitements:[
      {mol:"N-acétylcystéine",marque:"Mucomyst",poso:"1200 mg bid",debut:"J1",ind:"Protection hépatique + anti-craving",amm:"Hors AMM",ci:"Allergie",np:"D"}
    ],
    redFlags:["Cystite kétaminique sévère","Hépatotoxicité","État dissociatif prolongé","Complications rénales"],
    nonPharma:[
      {type:"Hypnose",timing:"J4-J10",ind:"Craving, états dissociatifs"},
      {type:"Acupuncture",timing:"J2-J8",ind:"Douleurs pelviennes, anxiété"},
      {type:"Thérapie VR",timing:"J6-J12",ind:"Relaxation, prévention rechute"},
      {type:"tDCS",timing:"Au cas par cas",ind:"Données très limitées"}
    ]
  }
};
