import { C } from '../theme.js'

export const SCORES = {
  cushman:{name:"Score de Cushman",sub:"Sevrage alcoolique",
    items:[
      {n:"Fréquence cardiaque",o:["< 80","80-100","101-120","> 120"],s:[0,1,2,3]},
      {n:"PA systolique",o:["< 135","135-160","161-200","> 200"],s:[0,1,2,3]},
      {n:"Fréquence respiratoire",o:["< 16","16-25","26-35","> 35"],s:[0,1,2,3]},
      {n:"Tremblements",o:["Absents","Mains en extension","Membres sup.","Généralisés"],s:[0,1,2,3]},
      {n:"Sueurs",o:["Absentes","Paumes","Paumes + front","Généralisées"],s:[0,1,2,3]},
      {n:"Agitation",o:["Absente","Discrète","Généralisée","Incoercible"],s:[0,1,2,3]},
      {n:"Troubles sensoriels",o:["Absents","Gêne lumière/bruit","Hallucinations critiquées","Hallucinations non critiquées"],s:[0,1,2,3]}
    ],
    interp:(s)=>s<=3?{l:"Léger",c:C.t[500],a:"Surveillance simple, pas de BZD systématique"}:s<=7?{l:"Modéré",c:C.a[500],a:"Diazépam 10 mg PO, réévaluer à 1h. Thiamine IV 500 mg/j"}:s<=12?{l:"Sévère",c:C.a[700],a:"Diazépam 10-20 mg PO/IV toutes les 1-2h. Monitoring continu. Lit monitoré"}:{l:"Très sévère",c:C.r[600],a:"⚠️ Risque DT/convulsions. Diazépam IV titré. Phénobarbital si échec. Transfert réa"}
  },
  cows:{name:"Score COWS",sub:"Sevrage opioïdes",
    items:[
      {n:"FC au repos",o:["≤ 80","81-100","101-120","> 120"],s:[0,1,2,4]},
      {n:"Sueurs",o:["Absentes","Légères","Front perlé","Ruisselantes"],s:[0,1,2,3]},
      {n:"Agitation",o:["Aucune","Remuant","Se lève souvent","Marche permanent"],s:[0,1,3,5]},
      {n:"Mydriase",o:["Normale","Possible","Modérée","Maximale"],s:[0,1,2,5]},
      {n:"Douleurs ostéo-articulaires",o:["Absentes","Légères","Frictions","Ne tient pas en place"],s:[0,1,2,4]},
      {n:"Rhinorrhée / larmoiement",o:["Absent","Nez bouché","Nez coule","Ruissellement"],s:[0,1,2,4]},
      {n:"Troubles digestifs",o:["Absents","Crampes","Nausées/vomiss.","Diarrhées"],s:[0,1,2,3]},
      {n:"Tremblements",o:["Absents","Légers mains","Bras étendus","Généralisés"],s:[0,1,2,4]},
      {n:"Bâillements",o:["Absents","1-2","3-4","Multiples"],s:[0,1,2,4]},
      {n:"Anxiété",o:["Aucune","Légère","Marquée","Sévère"],s:[0,1,2,4]},
      {n:"Chair de poule",o:["Peau lisse","Palpable","Visible","Majeure"],s:[0,3,5,5]}
    ],
    interp:(s)=>s<=4?{l:"Minimal",c:C.t[500],a:"Pas de sevrage significatif. Réévaluer à 1-2h"}:s<=12?{l:"Léger",c:C.a[400],a:"Sevrage léger. Induction buprénorphine possible si ≥ 8"}:s<=24?{l:"Modéré",c:C.a[600],a:"Induction buprénorphine 4-8 mg + symptomatique"}:s<=36?{l:"Sévère",c:C.r[500],a:"⚠️ BHD 8 mg + symptomatique intensif. Surveillance rapprochée"}:{l:"Très sévère",c:C.r[700],a:"⚠️ COWS > 36 : stabilité hémodynamique. BHD 8-16 mg. Lit monitoré"}
  },
  audit:{name:"AUDIT",sub:"Alcool (10 items)",
    items:[
      {n:"Fréquence de consommation",o:["Jamais","≤ 1×/mois","2-4×/mois","2-3×/sem","≥ 4×/sem"],s:[0,1,2,3,4]},
      {n:"Verres/jour de consommation",o:["1-2","3-4","5-6","7-9","≥ 10"],s:[0,1,2,3,4]},
      {n:"≥ 6 verres en 1 occasion",o:["Jamais","< 1×/mois","1×/mois","1×/sem","Quotidien"],s:[0,1,2,3,4]},
      {n:"Incapacité de s'arrêter",o:["Jamais","< 1×/mois","1×/mois","1×/sem","Quotidien"],s:[0,1,2,3,4]},
      {n:"Activités manquées",o:["Jamais","< 1×/mois","1×/mois","1×/sem","Quotidien"],s:[0,1,2,3,4]},
      {n:"Besoin d'OH le matin",o:["Jamais","< 1×/mois","1×/mois","1×/sem","Quotidien"],s:[0,1,2,3,4]},
      {n:"Culpabilité",o:["Jamais","< 1×/mois","1×/mois","1×/sem","Quotidien"],s:[0,1,2,3,4]},
      {n:"Trous de mémoire",o:["Jamais","< 1×/mois","1×/mois","1×/sem","Quotidien"],s:[0,1,2,3,4]},
      {n:"Blessure liée OH",o:["Non","Oui, pas 12 derniers mois","Oui, 12 derniers mois"],s:[0,2,4]},
      {n:"Entourage préoccupé",o:["Non","Oui, pas 12 derniers mois","Oui, 12 derniers mois"],s:[0,2,4]}
    ],
    interp:(s)=>s<=7?{l:"Usage simple",c:C.t[500],a:"Consommation faible risque. Conseil bref"}:s<=15?{l:"Usage à risque",c:C.a[500],a:"Usage nocif probable. Intervention brève. Rééval 3 mois"}:s<=19?{l:"Usage nocif",c:C.a[700],a:"Consultation spécialisée recommandée (CSAPA/addictologue)"}:{l:"Dépendance probable",c:C.r[600],a:"Orientation PEC spécialisée. Évaluer sevrage"}
  },
  phq9:{name:"PHQ-9",sub:"Dépression",
    items:[
      {n:"Peu d'intérêt / plaisir",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Triste, déprimé",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Difficultés de sommeil",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Fatigue",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Appétit modifié",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Mauvaise opinion de soi",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Difficultés concentration",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Ralentissement / agitation",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Idées suicidaires",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]}
    ],
    interp:(s)=>s<=4?{l:"Minimal",c:C.t[500],a:"Pas de dépression significative"}:s<=9?{l:"Léger",c:C.a[400],a:"Dépression légère. Psychothérapie de soutien"}:s<=14?{l:"Modéré",c:C.a[600],a:"Envisager antidépresseur (sertraline 50 mg ou vortioxétine 10 mg)"}:s<=19?{l:"Mod. sévère",c:C.a[700],a:"AD recommandé + psychothérapie"}:{l:"Sévère",c:C.r[600],a:"⚠️ AD + psychothérapie. Évaluer risque suicidaire (item 9)"}
  },
  gad7:{name:"GAD-7",sub:"Anxiété",
    items:[
      {n:"Nervosité, anxiété",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Incapacité contrôler inquiétude",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Inquiétude excessive",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Difficulté à se détendre",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Agitation",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Irritabilité",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]},
      {n:"Peur catastrophe",o:["Jamais","Plusieurs j","½ des j","Quasi quotidien"],s:[0,1,2,3]}
    ],
    interp:(s)=>s<=4?{l:"Minimal",c:C.t[500],a:"Anxiété non significative"}:s<=9?{l:"Léger",c:C.a[400],a:"Psychothérapie, hygiène de vie"}:s<=14?{l:"Modéré",c:C.a[600],a:"Psychothérapie + envisager tt (sertraline, venlafaxine)"}:{l:"Sévère",c:C.r[600],a:"Tt pharmacologique recommandé + TCC"}
  }
};
