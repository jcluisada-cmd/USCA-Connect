/* Fiches EEG (handbook) — servies depuis /eeg_ect/fiche_<slug>.html.
   icon = clé de I (icons.jsx) ; color = [palette C, nuance] → C[palette][nuance]. */
export const EEG_FICHES = [
  {slug:"technical", nom:"Comprendre un EEG en 10 min", desc:"Aspects techniques — bandes, montages, filtres, artefacts", icon:"activity", color:["t",700]},
  {slug:"normal_eeg", nom:"EEG normal", desc:"Activité de fond, variantes, frontières du normal", icon:"heart", color:["t",600]},
  {slug:"sommeil", nom:"Sommeil et variants bénins", desc:"Stades N1/N2/N3/REM · vertex sharp · POST · sawtooth", icon:"steth", color:["n",600]},
  {slug:"artefacts", nom:"Artefacts EEG", desc:"EMG · ECG · oculaires · sueur · 50 Hz — méthode systématique", icon:"alert", color:["a",700]},
  {slug:"epileptiforme", nom:"Activité épileptiforme", desc:"Pointes · sharp waves · pointes-ondes 3 Hz · polypointe-onde", icon:"alert", color:["r",600]},
  {slug:"status_epilepticus", nom:"Status epilepticus", desc:"État de mal · convulsif et NCSE · urgence absolue", icon:"thermo", color:["r",700]},
  {slug:"icu_eeg", nom:"EEG en réanimation", desc:"Encéphalopathies · LPDs · GPDs · burst-suppression · triphasiques", icon:"activity", color:["n",800]}
];
