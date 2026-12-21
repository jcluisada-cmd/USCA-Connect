import { useState, useEffect } from 'react'
import { I } from './icons.jsx'
import { C, alpha15 } from './theme.js'
import { SUBSTANCES } from './data/substances.js'
import { SCORES } from './data/scores.js'
import { INTERACTIONS } from './data/interactions.js'
import { BZD_EQ, CPZ_EQ } from './data/equivalences.js'
import { ELSA } from './data/elsa.js'
import { FICHES_PATIENT_CATS, FICHES_SUBSTANCES_CATS, FICHES_EXPERT_CATS } from './data/fiches.js'
import { RESSOURCE_TAGS } from './data/ressources.js'
import { EEG_FICHES } from './data/eeg.js'

/* ══════════════════════ COMPONENTS ══════════════════════ */

function Badge({children, color=C.t[500]}) {
  return <span className="badge" style={{background:color+"20",color}}>{children}</span>;
}

function BackBtn({onClick}) {
  return <button onClick={onClick} style={{display:"flex",alignItems:"center",gap:4,border:"none",background:"none",cursor:"pointer",color:C.t[600],fontWeight:600,fontSize:13,marginBottom:14,padding:0}}>
    {I.chevL(C.t[600])} Retour
  </button>;
}

function SectionHead({icon,title,sub}) {
  return <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
    {icon && <div style={{width:40,height:40,borderRadius:12,background:"#243b53",display:"flex",alignItems:"center",justifyContent:"center"}}>{icon}</div>}
    <div><div style={{fontSize:17,fontWeight:800,color:C.n[900]}}>{title}</div>{sub&&<div style={{fontSize:12,color:C.n[400]}}>{sub}</div>}</div>
  </div>;
}

/* ─── SCORE CALCULATOR ─── */
function ScoreCalc({scoreKey, onBack}) {
  const sc = SCORES[scoreKey];
  const [ans, setAns] = useState(Array(sc.items.length).fill(-1));
  const total = ans.reduce((s,a,i) => s + (a>=0 ? sc.items[i].s[a] : 0), 0);
  const done = ans.every(a=>a>=0);
  const res = done ? sc.interp(total) : null;

  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <SectionHead icon={I.calc(C.t[300])} title={sc.name} sub={sc.sub}/>
    {sc.items.map((it,i) => <div key={i} className="card" style={{padding:12,marginBottom:10}}>
      <div style={{fontSize:13,fontWeight:700,color:C.n[800],marginBottom:8}}>{i+1}. {it.n}</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
        {it.o.map((opt,j)=><button key={j} className="btn-pill" onClick={()=>{const n=[...ans];n[i]=j;setAns(n);}}
          style={ans[i]===j?{borderColor:C.t[500],background:C.t[50],color:C.t[700]}:{}}>
          {opt} <span style={{opacity:.4,marginLeft:4}}>({it.s[j]})</span>
        </button>)}
      </div>
    </div>)}
    <div className="card" style={{padding:16,marginTop:12,borderWidth:2,borderColor:res?.c||C.bdr,position:"sticky",bottom:70}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><div style={{fontSize:12,color:C.n[400]}}>Score total</div>
        <div style={{fontSize:32,fontWeight:900,color:res?.c||C.n[800]}}>{total}</div></div>
        {res && <Badge color={res.c}>{res.l}</Badge>}
      </div>
      {res && <div style={{fontSize:12,marginTop:8,padding:8,borderRadius:8,background:res.c+"10",color:C.n[800]}}>{res.a}</div>}
      {!done && <div style={{fontSize:11,marginTop:6,color:C.n[400]}}>Répondez à toutes les questions</div>}
      {done && <button onClick={()=>setAns(Array(sc.items.length).fill(-1))} style={{display:"flex",alignItems:"center",gap:4,border:"none",background:"none",cursor:"pointer",color:C.t[600],fontSize:12,marginTop:8,padding:0,fontWeight:600}}>
        {I.reset(C.t[600])} Réinitialiser
      </button>}
    </div>
  </div>;
}

/* ─── BZD CALCULATOR ─── */
function BZDCalc({onBack}) {
  const [sel, setSel] = useState(null);
  const [dose, setDose] = useState("");
  const dzp = sel!==null && dose ? (parseFloat(dose)/BZD_EQ[sel].eq)*10 : null;

  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <SectionHead icon={I.scale(C.t[300])} title="Convertisseur BZD" sub="Équivalences diazépam"/>
    <div className="card" style={{padding:12,marginBottom:12}}>
      <div style={{fontSize:13,fontWeight:700,color:C.n[800],marginBottom:10}}>BZD du patient :</div>
      {BZD_EQ.map((b,i)=><button key={i} onClick={()=>setSel(i)} style={{width:"100%",textAlign:"left",padding:"8px 12px",borderRadius:10,border:`2px solid ${sel===i?C.t[500]:C.bdr}`,background:sel===i?C.t[50]:C.bg,marginBottom:4,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:13}}>
        <span style={{fontWeight:600,color:C.n[800]}}>{b.nom}</span>
        <span style={{fontSize:11,color:C.n[400]}}>t½ {b.t}</span>
      </button>)}
    </div>
    {sel!==null && <div className="card" style={{padding:12,marginBottom:12}}>
      <div style={{fontSize:13,fontWeight:700,color:C.n[800],marginBottom:8}}>Dose journalière (mg) :</div>
      <input type="number" value={dose} onChange={e=>setDose(e.target.value)} placeholder="Ex: 30"
        style={{width:"100%",padding:12,border:`2px solid ${C.t[300]}`,borderRadius:10,fontSize:18,fontWeight:800,textAlign:"center",color:C.n[900],background:C.bg,outline:"none"}}/>
    </div>}
    {dzp>0 && <div className="card" style={{padding:16,borderWidth:2,borderColor:dzp>40?C.r[500]:C.t[500]}}>
      <div style={{fontSize:12,color:C.n[500]}}>Équivalent diazépam</div>
      <div style={{fontSize:40,fontWeight:900,color:dzp>40?C.r[600]:C.t[600]}}>{dzp.toFixed(1)} mg/j</div>
      {dzp>40 && <Badge color={C.r[600]}>Critère hospitalisation USCA (&gt;40 mg DZP-eq)</Badge>}
      <div style={{marginTop:10,padding:10,borderRadius:8,background:C.n[50]}}>
        <div style={{fontSize:11,fontWeight:700,color:C.n[700]}}>Stratégie de sevrage :</div>
        <div style={{fontSize:11,color:C.n[600],marginTop:2}}>{dzp<50?"Taper hyperbolique : -10% tous les 3-7 jours":"Taper lent : -5%/semaine + carbamazépine ou gabapentine"}</div>
      </div>
    </div>}
  </div>;
}

/* ─── CONVERTISSEUR CHLORPROMAZINE (équivalences antipsychotiques) ─── */
function CPZCalc({onBack}) {
  const [sel, setSel] = useState(null);
  const [dose, setDose] = useState("");
  const cpz = sel!==null && dose ? (parseFloat(dose)/CPZ_EQ[sel].eq)*100 : null;

  const GROUPS = [
    {key:"G1", label:"Neuroleptiques classiques (1ʳᵉ génération)"},
    {key:"G2", label:"Antipsychotiques atypiques (2ᵉ génération)"}
  ];

  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <SectionHead icon={I.scale(C.t[300])} title="Convertisseur CPZ" sub="Équivalences chlorpromazine (100 mg CPZ)"/>
    <div className="card" style={{padding:12,marginBottom:12}}>
      <div style={{fontSize:13,fontWeight:700,color:C.n[800],marginBottom:10}}>Antipsychotique du patient :</div>
      {GROUPS.map(g => <div key={g.key} style={{marginBottom:10}}>
        <div style={{fontSize:10,fontWeight:800,color:C.n[500],letterSpacing:"0.5px",marginBottom:4,textTransform:"uppercase"}}>{g.label}</div>
        {CPZ_EQ.map((b,i) => b.cls === g.key && <button key={i} onClick={()=>setSel(i)} style={{width:"100%",textAlign:"left",padding:"8px 12px",borderRadius:10,border:`2px solid ${sel===i?C.t[500]:C.bdr}`,background:sel===i?C.t[50]:C.bg,marginBottom:4,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:13}}>
          <span style={{fontWeight:600,color:C.n[800]}}>{b.nom}</span>
          <span style={{fontSize:11,color:C.n[400]}}>{b.eq} mg ≈ 100 CPZ</span>
        </button>)}
      </div>)}
    </div>
    {sel!==null && <div className="card" style={{padding:12,marginBottom:12}}>
      <div style={{fontSize:13,fontWeight:700,color:C.n[800],marginBottom:8}}>Dose journalière (mg) :</div>
      <input type="number" value={dose} onChange={e=>setDose(e.target.value)} placeholder="Ex: 10"
        style={{width:"100%",padding:12,border:`2px solid ${C.t[300]}`,borderRadius:10,fontSize:18,fontWeight:800,textAlign:"center",color:C.n[900],background:C.bg,outline:"none"}}/>
    </div>}
    {cpz>0 && <div className="card" style={{padding:16,borderWidth:2,borderColor:cpz>1000?C.r[500]:C.t[500]}}>
      <div style={{fontSize:12,color:C.n[500]}}>Équivalent chlorpromazine</div>
      <div style={{fontSize:40,fontWeight:900,color:cpz>1000?C.r[600]:C.t[600]}}>{cpz.toFixed(0)} mg/j</div>
      {cpz>1000 && <Badge color={C.r[600]}>Haute dose (&gt;1000 mg CPZ-eq) — risque EI majorés</Badge>}
      <div style={{marginTop:10,padding:10,borderRadius:8,background:C.n[50]}}>
        <div style={{fontSize:11,fontWeight:700,color:C.n[700]}}>Points de vigilance :</div>
        <div style={{fontSize:11,color:C.n[600],marginTop:2}}>
          {cpz<300 && "Dose basse / introduction. Surveillance standard."}
          {cpz>=300 && cpz<=600 && "Dose thérapeutique usuelle. Surveillance ECG (QT), métabolique (glycémie, BMI), SEP."}
          {cpz>600 && cpz<=1000 && "Dose haute. ECG + iono avant toute majoration. Réévaluer la monothérapie."}
          {cpz>1000 && "Très haute dose. Privilégier rotation ou clozapine plutôt qu'escalade. Risque CV ↑↑."}
        </div>
      </div>
      <div style={{marginTop:8,padding:10,borderRadius:8,background:C.a[50],border:`1px solid ${C.a[200]}`}}>
        <div style={{fontSize:11,fontWeight:700,color:C.a[700]}}>⚠ En addictologie :</div>
        <div style={{fontSize:11,color:C.n[700],marginTop:2}}>Association OH / BZD / opioïdes = dépression respiratoire, hypotension orthostatique, chutes. Clozapine CI si sevrage OH sévère.</div>
      </div>
    </div>}
    <div style={{fontSize:10,color:C.n[400],textAlign:"center",marginTop:12,padding:"0 8px",lineHeight:1.4}}>
      Équivalences approximatives (Woods 2003, Gardner 2010, Leucht 2016). À moduler selon indication, voie, tolérance individuelle.
    </div>
  </div>;
}


function TraitementsView({onBack, onPickPatient}) {
  // Tous les accordions repliés par défaut (Fiches Patient / Substances / Expert)
  const [open, setOpen] = useState(null);
  // Classes médicamenteuses : repliées par défaut, plusieurs ouvertes possibles
  const [openCats, setOpenCats] = useState({});
  const toggleCat = (cat) => setOpenCats(prev => ({...prev, [cat]: !prev[cat]}));

  // Groupe repliable par classe — commun aux 3 sections (patient / substances / expert).
  // prefix distingue les clés d'ouverture entre sections ; renderFiche dessine une entrée.
  const renderCatGroups = (cats, prefix, renderFiche) =>
    cats.map(group => {
      const isOpen = !!openCats[prefix+group.cat];
      return <div key={group.cat} style={{marginBottom:6,borderRadius:8,border:`1px solid ${C.bdr}`,overflow:"hidden"}}>
        <button onClick={()=>toggleCat(prefix+group.cat)}
          style={{width:"100%",padding:"10px 12px",display:"flex",alignItems:"center",justifyContent:"space-between",background:C.bg,border:"none",cursor:"pointer"}}>
          <span style={{fontSize:11,fontWeight:800,color:C.n[600],letterSpacing:"0.5px",textTransform:"uppercase"}}>
            {group.cat} <span style={{color:C.n[400],fontWeight:600,letterSpacing:0,textTransform:"none"}}>({group.fiches.length})</span>
          </span>
          {isOpen ? I.chevD(C.n[400]) : I.chevR(C.n[400])}
        </button>
        {isOpen && <div style={{padding:"8px 10px 4px",borderTop:`1px solid ${C.bdr}`,background:"#fff"}}>
          {group.fiches.map(renderFiche)}
        </div>}
      </div>;
    });

  const renderHtmlFiche = (emoji, onPick) => f => <div key={f.s} className="card card-tap" style={{padding:11,marginBottom:5,display:"flex",alignItems:"center",justifyContent:"space-between"}} onClick={()=>onPick(f)}>
    <div style={{display:"flex",alignItems:"center",gap:10}}>
      <span style={{fontSize:18}}>{emoji}</span>
      <span style={{fontSize:13,fontWeight:700,color:C.n[800]}}>{f.n}</span>
    </div>
    {I.chevR(C.n[300])}
  </div>;

  const renderPatientSection = () =>
    renderCatGroups(FICHES_PATIENT_CATS, "", renderHtmlFiche("💊", f => onPickPatient(f)));

  const renderSubstancesSection = () =>
    renderCatGroups(FICHES_SUBSTANCES_CATS, "subst_", renderHtmlFiche("📖", f => onPickPatient({...f, kind:"substance"})));

  const renderExpertSection = () =>
    renderCatGroups(FICHES_EXPERT_CATS, "expert_", f => <a key={f.s} href={"/fiches-traitements/fiches_expert/fiche_"+f.s+".pdf"} target="_blank" rel="noopener noreferrer"
      className="card card-tap"
      style={{padding:11,marginBottom:5,display:"flex",alignItems:"center",justifyContent:"space-between",textDecoration:"none"}}>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <span style={{fontSize:18}}>📄</span>
        <span style={{fontSize:13,fontWeight:700,color:C.n[800]}}>{f.n}</span>
      </div>
      <span style={{fontSize:9,fontWeight:800,color:C.n[400],letterSpacing:"0.5px"}}>PDF ↗</span>
    </a>);

  const ACC = [
    {key:"patient", icon:"💊", title:"Fiches Traitements Patient", sub:"Fiches d'information à remettre au patient (HTML)"},
    {key:"substances", icon:"📖", title:"Fiches Substances", sub:"Fiches d'information sur les substances (HTML)"},
    {key:"expert",  icon:"🎓", title:"Fiches Traitements Expert",  sub:"Synthèses cliniques (PDF, ouverture nouvel onglet)"}
  ];

  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <SectionHead icon={I.heart(C.a[300])} title="Fiches Traitements et Substances" sub="Fiches patient · fiches substances · fiches expert"/>
    {ACC.map(a => {
      const isOpen = open === a.key;
      return <div key={a.key} className="card" style={{marginBottom:10,overflow:"hidden"}}>
        <button className="section-btn" onClick={()=>setOpen(isOpen?null:a.key)}>
          <div style={{textAlign:"left",display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:20}}>{a.icon}</span>
            <div>
              <div style={{fontSize:13,fontWeight:700,color:C.n[800]}}>{a.title}</div>
              <div style={{fontSize:11,color:C.n[400]}}>{a.sub}</div>
            </div>
          </div>
          {isOpen ? I.chevD(C.n[400]) : I.chevR(C.n[400])}
        </button>
        {isOpen && <div style={{padding:"10px 12px",borderTop:`1px solid ${C.bdr}`}}>
          {a.key === "patient" ? renderPatientSection() : a.key === "substances" ? renderSubstancesSection() : renderExpertSection()}
        </div>}
      </div>;
    })}
  </div>;
}

/* ─── SUBSTANCE DETAIL ─── */
// Section repliable de SubDetail — définie hors du composant pour ne pas être
// recréée (et remontée) à chaque rendu.
function Sec({id,title,icon,open,setOpen,children}) {
  return <div className="card" style={{marginBottom:10,overflow:"hidden"}}>
    <button className="section-btn" onClick={()=>setOpen(open===id?null:id)} style={{background:open===id?C.n[50]:C.bg}}>
      <div style={{display:"flex",alignItems:"center",gap:8}}>{icon}<span style={{fontSize:13,fontWeight:700,color:C.n[800]}}>{title}</span></div>
      {open===id?I.chevD(C.n[400]):I.chevR(C.n[400])}
    </button>
    {open===id && <div style={{padding:12,borderTop:`1px solid ${C.bdr}`}}>{children}</div>}
  </div>;
}

function SubDetail({sKey, onBack}) {
  const s = SUBSTANCES[sKey];
  const [open, setOpen] = useState("sevrage");
  const sec = {open, setOpen};

  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
      <span style={{fontSize:36}}>{s.icon}</span>
      <div>
        <div style={{fontSize:20,fontWeight:900,color:C.n[900]}}>{s.name}</div>
        <div style={{fontSize:11,padding:"3px 8px",borderRadius:99,background:C.r[100],color:C.r[700],display:"inline-block",marginTop:4}}>Hospit si : {s.critereHosp}</div>
      </div>
    </div>

    <Sec {...sec} id="sevrage" title="Sevrage J1-J4" icon={I.thermo(s.color)}>
      <div style={{fontSize:13,fontWeight:700,color:C.n[700],marginBottom:8}}>{s.sevrageJ1J4.title}</div>
      {s.sevrageJ1J4.details.map((d,i)=><div key={i} style={{padding:8,borderRadius:8,background:C.n[50],marginBottom:6}}>
        <div style={{fontSize:11,fontWeight:800,color:s.color}}>{d.label}</div>
        <div style={{fontSize:11,color:C.n[600]}}>{d.desc}</div>
      </div>)}
    </Sec>

    <Sec {...sec} id="decision" title="Décision J8 (Staff)" icon={I.star(s.color)}>
      <div style={{padding:10,borderRadius:8,background:C.a[50],border:`1px solid ${C.a[200]}`,fontSize:13,color:C.n[800]}}>{s.decisionJ8}</div>
    </Sec>

    <Sec {...sec} id="tt" title="Traitements de fond" icon={I.pill(s.color)}>
      {s.traitements.map((t,i)=><div key={i} style={{padding:10,borderRadius:10,border:`1px solid ${C.bdr}`,marginBottom:8}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
          <div><span style={{fontSize:13,fontWeight:800,color:C.n[900]}}>{t.mol}</span><span style={{fontSize:11,color:C.n[400],marginLeft:6}}>({t.marque})</span></div>
          <Badge color={t.amm==="AMM"?C.t[600]:C.a[600]}>{t.amm}</Badge>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:4,marginTop:4}}>
          <div style={{fontSize:11}}><b style={{color:C.n[600]}}>Poso : </b><span style={{color:C.n[800]}}>{t.poso}</span></div>
          <div style={{fontSize:11}}><b style={{color:C.n[600]}}>Début : </b><span style={{color:C.n[800]}}>{t.debut}</span></div>
        </div>
        <div style={{fontSize:11,marginTop:3}}><b style={{color:C.n[600]}}>Ind : </b>{t.ind}</div>
        <div style={{fontSize:11,marginTop:2}}><b style={{color:C.r[500]}}>CI : </b><span style={{color:C.n[600]}}>{t.ci}</span></div>
        <div style={{marginTop:4}}><Badge color={t.np==="A"?C.t[600]:t.np==="B"?C.a[500]:C.n[400]}>Preuve : {t.np}</Badge></div>
      </div>)}
    </Sec>

    <Sec {...sec} id="np" title="Approches non pharmaco" icon={I.heart(s.color)}>
      {s.nonPharma.map((np,i)=><div key={i} style={{padding:8,borderRadius:8,background:np.type.includes("tDCS")?C.a[50]:C.t[50],marginBottom:6}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:3}}>
          <span style={{fontSize:11,fontWeight:800,color:np.type.includes("tDCS")?C.a[700]:C.t[700]}}>{np.type.includes("tDCS")?"⚡ ":""}{np.type}</span>
          <Badge color={C.t[600]}>{np.timing}</Badge>
        </div>
        <div style={{fontSize:11,color:C.n[600]}}>{np.ind}</div>
      </div>)}
    </Sec>

    <Sec {...sec} id="rf" title="Red flags" icon={I.alert(C.r[500])}>
      {s.redFlags.map((rf,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:8,borderRadius:8,background:C.r[100],marginBottom:4}}>
        {I.alertCircle(C.r[600])}
        <span style={{fontSize:12,fontWeight:600,color:C.r[700]}}>{rf}</span>
      </div>)}
    </Sec>
  </div>;
}

/* ─── INTERACTIONS ─── */
// Liste des molécules : statique, calculée une fois au chargement du module.
const ALL_DRUGS = [...new Set(INTERACTIONS.flatMap(i=>[i.d1,i.d2]))].sort();

function InterCheck({onBack}) {
  const allD = ALL_DRUGS;
  const [sel, setSel] = useState([]);
  const [q, setQ] = useState("");
  const toggle = d => setSel(p=>p.includes(d)?p.filter(x=>x!==d):[...p,d]);
  const found = INTERACTIONS.filter(i=>(sel.includes(i.d1)&&sel.includes(i.d2))||(sel.includes(i.d2)&&sel.includes(i.d1)));
  const filt = q ? allD.filter(d=>d.toLowerCase().includes(q.toLowerCase())) : allD;

  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <SectionHead icon={I.alert(C.t[300])} title="Interactions (MetaboScope)" sub="Sélectionnez les traitements"/>
    <div style={{position:"relative",marginBottom:10}}>
      <div style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)"}}>{I.search(C.n[400])}</div>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Rechercher..." style={{width:"100%",paddingLeft:34,paddingRight:12,paddingTop:10,paddingBottom:10,border:`1px solid ${C.bdr}`,borderRadius:10,fontSize:13,outline:"none",background:C.bg,color:C.n[900]}}/>
    </div>
    <div className="card" style={{padding:10,marginBottom:14}}>
      <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
        {filt.map(d=><button key={d} className={`btn-pill ${sel.includes(d)?'active':''}`} onClick={()=>toggle(d)}>
          {sel.includes(d)&&<span style={{marginRight:3}}>✓</span>}{d}
        </button>)}
      </div>
    </div>
    {sel.length>=2 && <div>
      <div style={{fontSize:13,fontWeight:700,color:C.n[700],marginBottom:8}}>{found.length} interaction(s)</div>
      {found.length===0 && <div className="card" style={{padding:14,borderColor:C.t[400]}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>{I.checkCircle(C.t[500])}<span style={{fontSize:13,color:C.t[700]}}>Pas d'interaction critique identifiée</span></div>
      </div>}
      {found.map((inter,i)=><div key={i} className="card" style={{padding:12,marginBottom:8,borderLeftWidth:4,borderLeftColor:inter.sev==="grave"?C.r[500]:C.a[500]}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
          <span style={{fontSize:13,fontWeight:800,color:C.n[800]}}>{inter.d1} + {inter.d2}</span>
          <Badge color={inter.sev==="grave"?C.r[600]:C.a[600]}>{inter.sev==="grave"?"⚠️ GRAVE":"Modérée"}</Badge>
        </div>
        <div style={{fontSize:12,color:C.n[600]}}>{inter.desc}</div>
      </div>)}
    </div>}
  </div>;
}

/* ─── ELSA HUB ─── */
function ELSAHub({onNav, onBack}) {
  const items = [
    {l:"Liaisons en cours",desc:"Liste des patients à voir",i:I.clipboard,v:"liaisons",c:C.a[600]},
    {l:"Admission & Orientation",desc:"Critères USCA & filières",i:I.building,v:"admission",c:C.n[700]},
    {l:"Fiches réflexes",desc:"5 situations cliniques courantes",i:I.steth,v:"elsa_fiches",c:C.t[600]}
  ];
  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <SectionHead icon={I.steth(C.t[300])} title="ELSA" sub="Liaison Addictologie"/>
    {items.map(item=><div key={item.v} className="card card-tap" style={{padding:14,marginBottom:10,display:"flex",alignItems:"center",justifyContent:"space-between"}} onClick={()=>onNav(item.v)}>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div style={{width:40,height:40,borderRadius:12,background:item.c+"15",display:"flex",alignItems:"center",justifyContent:"center"}}>{item.i(item.c,22)}</div>
        <div><div style={{fontSize:14,fontWeight:800,color:C.n[800]}}>{item.l}</div><div style={{fontSize:11,color:C.n[400]}}>{item.desc}</div></div>
      </div>
      {I.chevR(C.n[300])}
    </div>)}
    <div className="card" style={{padding:14,background:C.n[50],marginTop:8}}>
      <div style={{fontSize:13,fontWeight:800,color:C.n[800],marginBottom:6}}>Scores repérage rapide ELSA</div>
      {[["AUDIT-C","alcool","≥ 4 (H) / ≥ 3 (F) → usage à risque"],["CAST","cannabis","≥ 2 → interv. brève. ≥ 3 → addictologie"],["DAST-10","drogues","≥ 3 → usage problématique. ≥ 6 → dépendance"],["Fagerström","tabac","≥ 7 → dépendance forte"]].map(([n,s,d],i)=>
        <div key={i} style={{fontSize:12,color:C.n[600],marginBottom:3}}><b>{n}</b> ({s}) : {d}</div>)}
    </div>
  </div>;
}

/* ─── ELSA FICHES RÉFLEXES ─── */
function ELSAFichesView({onBack}) {
  const [op, setOp] = useState(null);
  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <SectionHead icon={I.steth(C.t[300])} title="Fiches réflexes ELSA" sub="Situations cliniques courantes"/>
    {ELSA.map((f,i)=><div key={i} className="card" style={{marginBottom:8,overflow:"hidden"}}>
      <button className="section-btn" onClick={()=>setOp(op===i?null:i)}>
        <div style={{textAlign:"left"}}><div style={{fontSize:13,fontWeight:700,color:C.n[800]}}>{f.title}</div><div style={{fontSize:11,color:C.n[400]}}>{f.motif}</div></div>
        {op===i?I.chevD(C.n[400]):I.chevR(C.n[400])}
      </button>
      {op===i && <div style={{padding:12,borderTop:`1px solid ${C.bdr}`}}>
        {f.conduite.map((c,j)=><div key={j} style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:6}}>
          <span style={{width:22,height:22,borderRadius:99,background:C.t[100],color:C.t[700],fontSize:11,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{j+1}</span>
          <span style={{fontSize:12,color:C.n[700]}}>{c}</span>
        </div>)}
      </div>}
    </div>)}
  </div>;
}

/* ─── LIAISONS ELSA (ToDo localStorage) ─── */
const DEFAULT_SERVICES = ["Urgences (Circuit court)","Hépatologie","Cardiologie","Maladies infectieuses (MIT)","Neurologie"];
const ORIENTATIONS = ["Réévaluation","Pré-admission","CSAPA","Addictologue","Hospitalisation"];

function WaitlistForm({item, onAdded}) {
  const [age, setAge] = useState("");
  const [ddn, setDdn] = useState("");
  const [dateEntree, setDateEntree] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const onDdnChange = (val) => {
    setDdn(val);
    if (val) {
      const birth = new Date(val);
      const today = new Date();
      let a = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) a--;
      setAge(String(a));
    }
  };

  const submit = async () => {
    const ageNum = parseInt(age);
    if (!ageNum || ageNum < 1) { setError("Âge requis"); return; }
    setError(""); setSending(true);
    try {
      // Accès au Supabase du parent (dashboard admin)
      let parentDb = null;
      try { parentDb = window.parent && window.parent.db; } catch(x) {}
      // Pas de client Supabase de secours : un client créé ici serait anonyme (sans la
      // session du soignant) et l'insertion serait refusée par la RLS.
      if (!parentDb || !parentDb.addListeAttente) {
        setError("Ouvrir la Toolbox depuis le dashboard soignant"); setSending(false); return;
      }
      await parentDb.addListeAttente({ age: ageNum, date_entree_prevue: dateEntree || null, addressage: item.service || 'Non précisé', commentaire: item.details || '' });
      // Rafraîchir la liste dans le dashboard parent
      try { if (window.parent.loadListeAttente) window.parent.loadListeAttente(); } catch(x) {}
      onAdded();
    } catch(e) {
      console.error('Erreur ajout liste attente:', e);
      setError(typeof e === 'object' ? (e.message || JSON.stringify(e)) : String(e));
    }
    setSending(false);
  };

  return <div style={{marginBottom:12,padding:12,borderRadius:10,background:C.a[50],border:`1px solid ${C.a[200]}`}}>
    <div style={{fontSize:11,fontWeight:800,color:C.a[700],marginBottom:8}}>AJOUTER EN LISTE D'ATTENTE</div>

    {/* Âge */}
    <div style={{marginBottom:8}}>
      <div style={{fontSize:10,fontWeight:700,color:C.n[600],marginBottom:3}}>Âge du patient *</div>
      <input type="number" min="18" max="100" placeholder="65" value={age} onChange={e=>setAge(e.target.value)}
        style={{width:"100%",padding:"8px 10px",border:`2px solid ${C.a[200]}`,borderRadius:8,fontSize:13,fontWeight:700,background:C.bg,color:C.n[900]}}/>
    </div>

    {/* DDN optionnelle — calcule l'âge */}
    <div style={{marginBottom:8}}>
      <div style={{fontSize:10,fontWeight:700,color:C.n[400],marginBottom:3}}>ou Date de naissance (calcule l'âge)</div>
      <input type="date" value={ddn} onChange={e=>onDdnChange(e.target.value)}
        style={{width:"100%",padding:"8px 10px",border:`1px dashed ${C.n[300]}`,borderRadius:8,fontSize:12,background:C.n[50],color:C.n[700]}}/>
    </div>

    <div style={{height:1,background:C.a[200],margin:"10px 0"}}/>

    {/* Date d'entrée prévue */}
    <div style={{marginBottom:10}}>
      <div style={{fontSize:10,fontWeight:700,color:C.t[700],marginBottom:3}}>📅 Date d'entrée prévue</div>
      <input type="date" value={dateEntree} onChange={e=>setDateEntree(e.target.value)}
        style={{width:"100%",padding:"8px 10px",border:`2px solid ${C.t[400]}`,borderRadius:8,fontSize:13,fontWeight:600,background:C.t[50],color:C.t[800]}}/>
    </div>

    {error && <div style={{fontSize:11,color:C.r[500],marginBottom:6,fontWeight:600}}>{error}</div>}

    <button onClick={submit} disabled={sending}
      style={{width:"100%",padding:"10px",borderRadius:10,border:"none",background:C.a[600],color:"#fff",fontWeight:800,fontSize:12,cursor:"pointer",opacity:sending?.6:1}}>
      {sending ? "Ajout en cours..." : "Ajouter à la liste d'attente"}
    </button>
  </div>;
}

function ChoiceBtns({options, value, onChange}) {
  return <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
    {options.map(o=><button key={o} className={`btn-pill ${value===o?'active':''}`} onClick={()=>onChange(o)} style={{fontSize:11}}>{value===o&&"✓ "}{o}</button>)}
  </div>;
}

function LiaisonsView({onBack}) {
  const loadData = () => { try { return JSON.parse(localStorage.getItem('elsa_liaisons')) || []; } catch { return []; } };
  const loadServices = () => { try { const s = JSON.parse(localStorage.getItem('elsa_services_custom')); return s || []; } catch { return []; } };
  const [items, setItems] = useState(loadData);
  const [customServices, setCustomServices] = useState(loadServices);
  const [showForm, setShowForm] = useState(false);
  const [newService, setNewService] = useState("");
  const [newAutreService, setNewAutreService] = useState("");
  const [newDetails, setNewDetails] = useState("");
  const [openId, setOpenId] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);

  const allServices = [...DEFAULT_SERVICES, ...customServices, "Autre"];

  const save = (data) => { setItems(data); localStorage.setItem('elsa_liaisons', JSON.stringify(data)); };
  const saveCustomServices = (s) => { setCustomServices(s); localStorage.setItem('elsa_services_custom', JSON.stringify(s)); };

  const addItem = () => {
    let svc = newService;
    if (svc === "Autre" && newAutreService.trim()) {
      svc = newAutreService.trim();
      if (!DEFAULT_SERVICES.includes(svc) && !customServices.includes(svc)) {
        const ns = [...customServices, svc];
        saveCustomServices(ns);
      }
    }
    if (!svc || svc === "Autre") return;
    const item = { id: Date.now(), service: svc, details: newDetails.trim(), checklist: { indication: null, motivation: null, orientation: [] }, created: new Date().toISOString() };
    save([...items, item]);
    setNewService(""); setNewAutreService(""); setNewDetails(""); setShowForm(false);
  };

  const removeItem = (id) => save(items.filter(i=>i.id!==id));

  const updateChecklist = (id, field, value) => {
    save(items.map(i => i.id===id ? {...i, checklist:{...i.checklist, [field]:value}} : i));
  };

  const toggleOrientation = (id, val) => {
    const item = items.find(i=>i.id===id);
    const curr = item.checklist.orientation || [];
    const next = curr.includes(val) ? curr.filter(v=>v!==val) : [...curr, val];
    updateChecklist(id, "orientation", next);
  };

  const onDragStart = (idx) => setDragIdx(idx);
  const onDragOver = (e, idx) => { e.preventDefault(); };
  const onDrop = (idx) => {
    if (dragIdx === null || dragIdx === idx) return;
    const copy = [...items];
    const [moved] = copy.splice(dragIdx, 1);
    copy.splice(idx, 0, moved);
    save(copy);
    setDragIdx(null);
  };

  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <SectionHead icon={I.clipboard(C.t[300])} title="Liaisons en cours" sub="Patients à voir"/>

    {items.length === 0 && !showForm && <div className="card" style={{padding:20,textAlign:"center"}}>
      <div style={{fontSize:13,color:C.n[400],marginBottom:12}}>Aucune liaison en cours</div>
    </div>}

    {items.map((item, idx) => <div key={item.id} className="card" style={{marginBottom:8,overflow:"hidden",borderLeftWidth:3,borderLeftColor:C.t[500]}}
      draggable onDragStart={()=>onDragStart(idx)} onDragOver={(e)=>onDragOver(e,idx)} onDrop={()=>onDrop(idx)}>
      <button className="section-btn" onClick={()=>setOpenId(openId===item.id?null:item.id)}>
        <div style={{display:"flex",alignItems:"center",gap:8,flex:1}}>
          <span style={{cursor:"grab",touchAction:"none"}}>{I.grip(C.n[300])}</span>
          <div style={{textAlign:"left",flex:1}}>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <span style={{fontSize:13,fontWeight:800,color:C.n[800]}}>Patient {idx+1}</span>
              <Badge color={C.t[600]}>{item.service}</Badge>
            </div>
            {item.details && <div style={{fontSize:11,color:C.n[400],marginTop:2}}>{item.details}</div>}
          </div>
        </div>
        {openId===item.id?I.chevD(C.n[400]):I.chevR(C.n[400])}
      </button>
      {openId===item.id && <div style={{padding:12,borderTop:`1px solid ${C.bdr}`}}>
        <div style={{marginBottom:12}}>
          <div style={{fontSize:11,fontWeight:800,color:C.n[500],marginBottom:6}}>1. INDICATION D'HOSPITALISATION</div>
          <ChoiceBtns options={["Oui","Non"]} value={item.checklist.indication} onChange={(v)=>updateChecklist(item.id,"indication",v)}/>
        </div>
        <div style={{marginBottom:12}}>
          <div style={{fontSize:11,fontWeight:800,color:C.n[500],marginBottom:6}}>2. MOTIVATION</div>
          <ChoiceBtns options={["Oui","À travailler","Non"]} value={item.checklist.motivation} onChange={(v)=>updateChecklist(item.id,"motivation",v)}/>
        </div>
        <div style={{marginBottom:12}}>
          <div style={{fontSize:11,fontWeight:800,color:C.n[500],marginBottom:6}}>3. ORIENTATION</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
            {ORIENTATIONS.map(o=><button key={o} className={`btn-pill ${(item.checklist.orientation||[]).includes(o)?'active':''}`} onClick={()=>toggleOrientation(item.id,o)} style={{fontSize:11}}>{(item.checklist.orientation||[]).includes(o)&&"✓ "}{o}</button>)}
          </div>
        </div>
        {/* Ajouter en liste d'attente */}
        {item.checklist.indication === "Oui" && !item._addedToWaitlist && <WaitlistForm item={item} onAdded={()=>{
          save(items.map(i=>i.id===item.id?{...i,_addedToWaitlist:true}:i));
        }}/>}
        {item._addedToWaitlist && <div style={{padding:8,borderRadius:8,background:C.t[50],marginBottom:12}}>
          <span style={{fontSize:11,fontWeight:700,color:C.t[700]}}>✓ Ajouté à la liste d'attente</span>
        </div>}

        <button onClick={()=>removeItem(item.id)} style={{display:"flex",alignItems:"center",gap:6,border:"none",background:"none",cursor:"pointer",color:C.r[500],fontSize:12,fontWeight:600,padding:0,marginTop:4}}>
          {I.trash(C.r[500])} Retirer de la liste
        </button>
      </div>}
    </div>)}

    {showForm ? <div className="card" style={{padding:14,marginTop:8}}>
      <div style={{fontSize:13,fontWeight:800,color:C.n[800],marginBottom:10}}>Nouvelle liaison</div>
      <div style={{marginBottom:10}}>
        <div style={{fontSize:11,fontWeight:700,color:C.n[600],marginBottom:4}}>Service</div>
        <select value={newService} onChange={e=>setNewService(e.target.value)} style={{width:"100%",padding:"10px 12px",border:`2px solid ${C.bdr}`,borderRadius:10,fontSize:13,fontFamily:"inherit",outline:"none",background:C.bg,color:C.n[900]}}>
          <option value="">— Choisir un service —</option>
          {allServices.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {newService === "Autre" && <div style={{marginBottom:10}}>
        <div style={{fontSize:11,fontWeight:700,color:C.n[600],marginBottom:4}}>Nom du service</div>
        <input value={newAutreService} onChange={e=>setNewAutreService(e.target.value)} placeholder="Saisir le service..." className="fb-input"/>
      </div>}
      <div style={{marginBottom:12}}>
        <div style={{fontSize:11,fontWeight:700,color:C.n[600],marginBottom:4}}>Détails (optionnel)</div>
        <textarea value={newDetails} onChange={e=>setNewDetails(e.target.value)} placeholder="Motif, chambre, commentaire..." className="fb-textarea" style={{minHeight:60}}/>
      </div>
      <div style={{display:"flex",gap:8}}>
        <button onClick={addItem} className="fb-submit" style={{flex:1}}>Ajouter</button>
        <button onClick={()=>{setShowForm(false);setNewService("");setNewAutreService("");setNewDetails("");}} style={{flex:0,padding:"12px 16px",border:`2px solid ${C.bdr}`,borderRadius:12,background:C.bg,cursor:"pointer",fontWeight:700,fontSize:13,color:C.n[600]}}>Annuler</button>
      </div>
    </div> : <button onClick={()=>setShowForm(true)} style={{width:"100%",padding:14,borderRadius:14,border:`2px dashed ${C.t[400]}`,background:C.t[50],color:C.t[700],fontWeight:700,fontSize:13,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginTop:8}}>
      {I.plus(C.t[600])} Ajouter une liaison
    </button>}
  </div>;
}

/* ─── RESSOURCES (articles, fiches, recos) ─── */

function RessourcesView({onBack}) {
  const GROUPS = [
    {key:"fiche",   label:"Fiches pratiques",  icon:"📑", sub:"Aides-mémoire imprimables"},
    {key:"article", label:"Résumés d'articles", icon:"🧪", sub:"Evidence-based, veille scientifique"},
    {key:"reco",    label:"Recommandations",   icon:"📘", sub:"HAS, SFA, NICE"},
    {key:"algo",    label:"Algos / arbres décisionnels", icon:"🧩", sub:"Arbres cliquables"}
  ];
  const [op, setOp] = useState(null);
  const [ressources, setRessources] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // SW : ce manifest est en stratégie network-first sans écriture cache (sw.js NO_CACHE_WRITE).
    fetch("/ressources_doc/index.json")
      .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(data => setRessources(Array.isArray(data.ressources) ? data.ressources : []))
      .catch(e => setError(e.message || "Chargement impossible"));
  }, []);

  const byType = (t) => (ressources || [])
    .filter(r => r.type === t)
    .sort((a,b) => (b.date||"").localeCompare(a.date||""));

  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <SectionHead icon={I.book(C.t[300])} title="Ressources" sub="Articles, fiches, recommandations"/>

    {error && <div className="card" style={{padding:12,marginBottom:10,borderColor:C.r[500],background:C.r[100]}}>
      <div style={{fontSize:12,color:C.r[700],fontWeight:700}}>Chargement impossible</div>
      <div style={{fontSize:11,color:C.r[600],marginTop:2}}>{error}</div>
    </div>}

    {ressources === null && !error && <div className="card" style={{padding:20,textAlign:"center",marginBottom:10}}>
      <div style={{fontSize:12,color:C.n[400]}}>Chargement…</div>
    </div>}

    {ressources !== null && GROUPS.map(g => {
      const list = byType(g.key);
      const open = op === g.key;
      return <div key={g.key} className="card" style={{marginBottom:10,overflow:"hidden"}}>
        <button className="section-btn" onClick={()=>setOp(open?null:g.key)}>
          <div style={{textAlign:"left",display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:20}}>{g.icon}</span>
            <div>
              <div style={{fontSize:13,fontWeight:700,color:C.n[800]}}>{g.label}</div>
              <div style={{fontSize:11,color:C.n[400]}}>{list.length>0 ? `${list.length} ressource${list.length>1?"s":""}` : "Bientôt…"}</div>
            </div>
          </div>
          {open ? I.chevD(C.n[400]) : I.chevR(C.n[400])}
        </button>
        {open && <div style={{padding:10,borderTop:`1px solid ${C.bdr}`}}>
          {list.length === 0 ? (
            <div style={{fontSize:12,color:C.n[400],fontStyle:"italic",padding:"10px 4px"}}>
              Aucune ressource pour le moment. {g.sub}.
            </div>
          ) : list.map((r,i) => {
            const tag = RESSOURCE_TAGS[r.tag] || RESSOURCE_TAGS["Général"];
            const href = r.fichier.startsWith("http") ? r.fichier : "/ressources_doc/" + r.fichier;
            return <a key={i} href={href} target="_blank" rel="noopener noreferrer"
              className="card card-tap"
              style={{display:"flex",alignItems:"center",gap:10,padding:10,marginBottom:i===list.length-1?0:6,textDecoration:"none",borderColor:C.bdr}}>
              <span style={{fontSize:18,flexShrink:0}}>{g.icon}</span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13,fontWeight:700,color:C.n[800],lineHeight:1.3}}>{r.titre}</div>
                <div style={{fontSize:11,color:C.n[400],marginTop:2}}>{r.meta}</div>
              </div>
              <span style={{
                fontSize:10,fontWeight:800,color:"#fff",background:tag.color,
                padding:"3px 8px",borderRadius:99,flexShrink:0,letterSpacing:"0.2px"
              }}>{tag.label}</span>
            </a>;
          })}
        </div>}
      </div>;
    })}

    {ressources !== null && <div style={{fontSize:11,color:C.n[400],textAlign:"center",marginTop:16,padding:"0 8px"}}>
      Les ressources s'ouvrent dans un nouvel onglet. Rotation paysage gérée par le navigateur.
    </div>}
  </div>;
}

/* ─── ADMISSION ─── */
function AdmView({onBack}) {
  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <SectionHead icon={I.building(C.t[300])} title="Admission & Orientation"/>
    <div className="card" style={{padding:14,marginBottom:12}}>
      <div style={{fontSize:13,fontWeight:800,color:C.n[800],marginBottom:8}}>Critères admission USCA</div>
      {["Sevrage nécessitant surveillance médicale","Échec sevrage ambulatoire","Comorbidités psy intégrées","Polyconsommations complexes","Introduction tt sous surveillance","Bilan addictologique (TDAH…)","Préparation orientation post-cure"].map((c,i)=>
        <div key={i} style={{display:"flex",alignItems:"flex-start",gap:6,marginBottom:4}}>{I.checkCircle(C.t[500])}<span style={{fontSize:12,color:C.n[700]}}>{c}</span></div>)}
    </div>
    <div className="card" style={{padding:14}}>
      <div style={{fontSize:13,fontWeight:800,color:C.n[800],marginBottom:10}}>Orientation post-sortie</div>
      {[{t:"Ambulatoire",d:"CSAPA, CMP, addictologue ville, HDJ",c:"Autonome, soutien social, objectif clair"},
        {t:"Post-cure (SSR addictologie)",d:"Épinettes, Montevideo, G. Raby, CALME, Concorde, Abbaye",c:"Rechute précoce, vulnérabilité sociale → app pré-admission"},
        {t:"SSR polyvalent",d:"SSR non spécialisé",c:"Comorbidité somatique + suivi addicto"},
        {t:"HDJ addictologie",d:"Hôpital de jour",c:"Suivi intensif ambulatoire, TCC, prévention rechute"},
        {t:"Réhospitalisation USCA",d:"Nouveau séjour programmé",c:"Rechute installée, réajustement thérapeutique"}
      ].map((o,i)=><div key={i} style={{padding:10,borderRadius:10,border:`1px solid ${C.bdr}`,marginBottom:8}}>
        <div style={{fontSize:13,fontWeight:800,color:C.t[700]}}>{o.t}</div>
        <div style={{fontSize:11,color:C.n[500]}}>{o.d}</div>
        <div style={{fontSize:11,color:C.n[700],marginTop:3}}><b>Critères :</b> {o.c}</div>
      </div>)}
    </div>
  </div>;
}

/* ─── FEEDBACK ─── */
function FeedbackView({onBack}) {
  const MODULES = ["Protocoles USCA","ELSA / Liaisons","Traitements","Scores","Interactions","Convertisseur BZD","Convertisseur CPZ","Ressources","Général / Autre"];
  const TYPES = [{id:"bug",label:"🐛 Bug / Erreur",desc:"Quelque chose ne marche pas"},{id:"content",label:"📝 Correction contenu",desc:"Posologie, protocole, CI inexacte"},{id:"feature",label:"💡 Suggestion",desc:"Nouvelle fonctionnalité ou amélioration"},{id:"ux",label:"🎨 Ergonomie",desc:"Navigation, lisibilité, design"}];
  const PRIORITIES = ["Faible","Normale","Haute","Urgente"];

  const [type, setType] = useState(null);
  const [mod, setMod] = useState(null);
  const [prio, setPrio] = useState(1);
  const [desc, setDesc] = useState("");
  const [from, setFrom] = useState("");
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const buildFeedback = () => {
    const lines = [
      "═══ USCA FEEDBACK ═══",
      `Date: ${new Date().toLocaleDateString('fr-FR')} ${new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}`,
      `Type: ${TYPES.find(t=>t.id===type)?.label || "—"}`,
      `Module: ${mod || "—"}`,
      `Priorité: ${PRIORITIES[prio]}`,
      `De: ${from || "Anonyme"}`,
      "───────────────────",
      desc,
      "═══════════════════"
    ];
    return lines.join("\n");
  };

  const feedbackText = buildFeedback();

  const handleEmail = () => {
    const subject = encodeURIComponent(`Feedback USCA Toolbox — ${TYPES.find(t=>t.id===type)?.label||""} — ${mod||"Général"}`);
    const body = encodeURIComponent(feedbackText);
    window.location.href = `mailto:jc.luisada@gmail.com?subject=${subject}&body=${body}`;
    setSent(true);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(feedbackText).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);}).catch(()=>{
      // Fallback for older browsers
      const ta = document.createElement('textarea');
      ta.value = feedbackText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);setTimeout(()=>setCopied(false),2000);
    });
  };

  if (sent) return <div className="fade-in">
    <BackBtn onClick={()=>{setSent(false);onBack();}}/>
    <div className="fb-sent">
      <div style={{fontSize:48,marginBottom:12}}>✅</div>
      <div style={{fontSize:18,fontWeight:800,color:C.n[900],marginBottom:8}}>Merci pour votre retour !</div>
      <div style={{fontSize:13,color:C.n[500],marginBottom:20}}>Votre feedback sera traité pour améliorer l'application.</div>
      <button onClick={()=>{setSent(false);setType(null);setMod(null);setDesc("");setFrom("");}} style={{padding:"10px 20px",border:`2px solid ${C.t[500]}`,borderRadius:10,background:"transparent",color:C.t[600],fontWeight:700,fontSize:13,cursor:"pointer"}}>Envoyer un autre feedback</button>
    </div>
  </div>;

  return <div className="fade-in">
    <BackBtn onClick={onBack}/>
    <SectionHead icon={I.msgSquare(C.t[300])} title="Feedback" sub="Aidez-nous à améliorer l'app"/>

    {/* Type */}
    <div className="card" style={{padding:14,marginBottom:10}}>
      <div style={{fontSize:13,fontWeight:700,color:C.n[800],marginBottom:10}}>Type de retour</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
        {TYPES.map(t=><button key={t.id} className={`fb-tag ${type===t.id?'sel':''}`} onClick={()=>setType(t.id)} style={{textAlign:"left",padding:10}}>
          <div style={{fontSize:13,fontWeight:700}}>{t.label}</div>
          <div style={{fontSize:10,color:C.n[500],marginTop:2}}>{t.desc}</div>
        </button>)}
      </div>
    </div>

    {/* Module */}
    <div className="card" style={{padding:14,marginBottom:10}}>
      <div style={{fontSize:13,fontWeight:700,color:C.n[800],marginBottom:10}}>Module concerné</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
        {MODULES.map(m=><button key={m} className={`fb-tag ${mod===m?'sel':''}`} onClick={()=>setMod(m)}>{m}</button>)}
      </div>
    </div>

    {/* Priority */}
    <div className="card" style={{padding:14,marginBottom:10}}>
      <div style={{fontSize:13,fontWeight:700,color:C.n[800],marginBottom:10}}>Priorité</div>
      <div style={{display:"flex",gap:5}}>
        {PRIORITIES.map((p,i)=><button key={p} className={`fb-tag ${prio===i?'sel':''}`} onClick={()=>setPrio(i)}
          style={prio===i&&i===3?{borderColor:C.r[500],background:C.r[100],color:C.r[700]}:{}}>
          {i===3?"🔴 ":""}{p}
        </button>)}
      </div>
    </div>

    {/* Description */}
    <div className="card" style={{padding:14,marginBottom:10}}>
      <div style={{fontSize:13,fontWeight:700,color:C.n[800],marginBottom:10}}>Description</div>
      <textarea className="fb-textarea" value={desc} onChange={e=>setDesc(e.target.value)}
        placeholder="Décrivez le bug, l'erreur de contenu, ou votre suggestion...&#10;&#10;Si correction de contenu : précisez la molécule, la posologie actuelle et la correction proposée."/>
    </div>

    {/* From */}
    <div className="card" style={{padding:14,marginBottom:10}}>
      <div style={{fontSize:13,fontWeight:700,color:C.n[800],marginBottom:10}}>Votre nom <span style={{fontWeight:400,color:C.n[400]}}>(optionnel)</span></div>
      <input className="fb-input" value={from} onChange={e=>setFrom(e.target.value)} placeholder="Dr. Dupont, Interne X..."/>
    </div>

    {/* Preview */}
    {(type && desc.length > 5) && <div className="card" style={{padding:14,marginBottom:10,background:C.n[50]}}>
      <div style={{fontSize:11,fontWeight:700,color:C.n[500],marginBottom:6}}>APERÇU DU FEEDBACK</div>
      <pre style={{fontSize:11,color:C.n[700],whiteSpace:"pre-wrap",fontFamily:"inherit",lineHeight:1.5}}>{feedbackText}</pre>
    </div>}

    {/* Actions */}
    <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:20}}>
      <button className="fb-submit" onClick={handleEmail}
        disabled={!type||!desc.trim()}
        style={{opacity:(!type||!desc.trim())?0.4:1,cursor:(!type||!desc.trim())?"not-allowed":"pointer"}}>
        {I.send("#fff")} &nbsp;Envoyer par email
      </button>
      {(type && desc.length > 5) && <button onClick={handleCopy}
        style={{width:"100%",padding:12,border:`2px solid ${C.t[500]}`,borderRadius:12,background:"transparent",color:C.t[600],fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
        {copied ? <span>✅ Copié !</span> : <span>{I.copy(C.t[600])} Copier le texte (pour WhatsApp, Slack…)</span>}
      </button>}
    </div>

    {/* Help */}
    <div className="card" style={{padding:12,background:C.a[50]}}>
      <div style={{fontSize:11,fontWeight:700,color:C.a[700],marginBottom:4}}>💡 Comment est traité votre feedback</div>
      <div style={{fontSize:11,color:C.n[600]}}>
        Votre retour est envoyé par email structuré. Il sera directement utilisé pour mettre à jour l'application (correction de contenu, ajout de fonctionnalité, correction de bug). Les mises à jour sont déployées en quelques minutes.
      </div>
    </div>
  </div>;
}

/* ══════════════════════ MAIN APP ══════════════════════ */
function App() {
  // Depuis v4.45 le toggle dark ne recharge plus l'iframe (variables CSS) : plus besoin de
  // sauvegarder/restaurer la vue via sessionStorage.
  const [view, setView] = useState("home");
  const [selSub, setSelSub] = useState(null);
  const [selScore, setSelScore] = useState(null);
  const [selFiche, setSelFiche] = useState(null);
  const [selEegFiche, setSelEegFiche] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const nav = (v) => { setView(v); setSelSub(null); setSelScore(null); setSelEegFiche(null); setMenuOpen(false); window.scrollTo(0,0); };

  const navItems = [
    {id:"home",label:"Accueil",icon:I.home},
    {id:"substances",label:"Protocoles",icon:I.pill},
    {id:"elsa_hub",label:"ELSA",icon:I.steth},
    {id:"scores",label:"Scores",icon:I.calc},
    {id:"more",label:"Plus",icon:I.menu}
  ];

  const moreItems = [
    {id:"fiches_traitements",label:"Traitements",icon:I.heart},
    {id:"interactions",label:"MetaboScope (Interactions)",icon:I.alert},
    {id:"bzdcalc",label:"Convertisseur BZD",icon:I.scale},
    {id:"cpzcalc",label:"Convertisseur CPZ",icon:I.scale},
    {id:"feedback",label:"💬 Feedback",icon:I.msgSquare}
  ];

  const renderContent = () => {
    if (selSub) return <SubDetail sKey={selSub} onBack={()=>setSelSub(null)}/>;
    if (selScore) return <ScoreCalc scoreKey={selScore} onBack={()=>setSelScore(null)}/>;
    switch(view) {
      case "home": return <div className="fade-in">
        <div style={{marginBottom:20}}>
          <h1 style={{fontSize:26,fontWeight:900,color:C.n[900],letterSpacing:"-0.5px"}}>USCA Toolbox</h1>
          <p style={{fontSize:13,color:C.n[400],marginTop:2}}>Pitié-Salpêtrière — Addictologie</p>
        </div>

        {/* 4 grandes cartes mises en valeur */}
        {/* Carte "Livret IFSI" retirée 2026-04-19 — accès suffisant via dashboard admin (carte "Mon élève") */}
        {[{l:"Protocoles USCA",desc:"Protocoles cliniques par substance",i:I.pill,v:"substances",dm:"toolbox_protocoles",c:C.t[600],bg:`linear-gradient(135deg, ${C.t[50]}, ${C.bg})`},
          {l:"Ressources USCA",desc:"Articles, fiches, recos, algos",i:I.book,v:"ressources",dm:"toolbox_ressources",c:C.n[700],bg:`linear-gradient(135deg, ${C.n[50]}, ${C.bg})`},
          {l:"Fiches Traitements et Substances",desc:"Fiches patient, fiches expert, fiches substances",i:I.heart,v:"fiches_traitements",dm:"toolbox_traitements",c:C.a[700],bg:`linear-gradient(135deg, ${C.a[50]}, ${C.bg})`},
          {l:"MetaboScope",desc:"Atlas voies métaboliques + analyse interactions",i:I.alert,v:"interactions",dm:"toolbox_interactions",c:C.r[500],bg:`linear-gradient(135deg, ${C.r[100]}, ${C.bg})`},
          {l:"Dossier post-cure",desc:"Volet médical, envoi patient",i:I.clipboard,v:"postcure_medecin",dm:"toolbox_postcure",c:C.t[800],bg:`linear-gradient(135deg, ${C.t[100]}, ${C.bg})`}
        ].map(item=>
          <div key={item.v} data-module={item.dm} className="card card-tap" style={{padding:16,marginBottom:10,display:"flex",alignItems:"center",gap:14,background:item.bg}} onClick={()=>{
            if(item.v==='postcure_medecin'){window.open('/postcure/medecin.html','_blank');return;}
            nav(item.v);
          }}>
            <div style={{width:48,height:48,borderRadius:14,background:item.c+"20",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{item.i(item.c,26)}</div>
            <div style={{flex:1}}><div style={{fontSize:15,fontWeight:900,color:C.n[900]}}>{item.l}</div><div style={{fontSize:11,color:C.n[400],marginTop:2}}>{item.desc}</div></div>
            {I.chevR(C.n[300])}
          </div>)}

        {/* Petites cartes — outils cliniques (2 — MetaboScope est passée en grande carte v4.32) */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
          {[{l:"Scores",i:I.calc,v:"scores",dm:"toolbox_scores",c:C.n[600]},
            {l:"EEG / ECT",i:I.activity,v:"eeg_ect",dm:"toolbox_eeg_ect",c:C.t[700]}].map(item=>
            <div key={item.v} data-module={item.dm} className="card card-tap" style={{padding:12,textAlign:"center"}} onClick={()=>nav(item.v)}>
              {item.i(item.c, 22)}
              <div style={{fontSize:12,fontWeight:800,color:C.n[800],marginTop:6}}>{item.l}</div>
            </div>)}
        </div>

        {/* Petites cartes — équipe & retour (2) */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
          {[{l:"ELSA",desc:"Liaison addictologie",i:I.steth,v:"elsa_hub",dm:"toolbox_elsa",c:C.t[400]},
            {l:"Feedback",desc:"Bug, suggestion",i:I.msgSquare,v:"feedback",dm:"toolbox_feedback",c:C.n[500]}].map(item=>
            <div key={item.v} data-module={item.dm} className="card card-tap" style={{padding:12,display:"flex",alignItems:"center",gap:10}} onClick={()=>nav(item.v)}>
              <div style={{width:32,height:32,borderRadius:10,background:item.c+"15",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{item.i(item.c,18)}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:12,fontWeight:800,color:C.n[800]}}>{item.l}</div>
                <div style={{fontSize:10,color:C.n[400],whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{item.desc}</div>
              </div>
            </div>)}
        </div>
      </div>;


      case "substances": return <div className="fade-in">
        <BackBtn onClick={()=>nav("home")}/>
        <SectionHead icon={I.pill(C.t[300])} title="Protocoles USCA" sub="Protocoles par substance"/>
        {Object.entries(SUBSTANCES).map(([k,s])=><div key={k} className="card card-tap" style={{padding:12,marginBottom:8,display:"flex",alignItems:"center",justifyContent:"space-between"}} onClick={()=>setSelSub(k)}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <span style={{fontSize:28}}>{s.icon}</span>
            <div><div style={{fontSize:13,fontWeight:800,color:C.n[800]}}>{s.name}</div><div style={{fontSize:11,color:C.n[400]}}>{s.traitements.length} tt de fond</div></div>
          </div>
          {I.chevR(C.n[300])}
        </div>)}
      </div>;


      case "ressources": return <RessourcesView onBack={()=>nav("home")}/>;

      case "scores": return <div className="fade-in">
        <BackBtn onClick={()=>nav("home")}/>
        <SectionHead icon={I.calc(C.t[300])} title="Scores & Calculateurs"/>
        <div style={{fontSize:11,fontWeight:800,color:C.n[500],marginBottom:6,marginTop:12}}>SEVRAGE</div>
        {["cushman","cows"].map(k=><div key={k} className="card card-tap" style={{padding:12,marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}} onClick={()=>setSelScore(k)}>
          <div><div style={{fontSize:13,fontWeight:800,color:C.n[800]}}>{SCORES[k].name}</div><div style={{fontSize:11,color:C.n[400]}}>{SCORES[k].sub}</div></div>
          {I.chevR(C.n[300])}
        </div>)}
        <div style={{fontSize:11,fontWeight:800,color:C.n[500],marginBottom:6,marginTop:12}}>REPÉRAGE</div>
        <div className="card card-tap" style={{padding:12,marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}} onClick={()=>setSelScore("audit")}>
          <div><div style={{fontSize:13,fontWeight:800,color:C.n[800]}}>AUDIT</div><div style={{fontSize:11,color:C.n[400]}}>Alcool (10 items)</div></div>
          {I.chevR(C.n[300])}
        </div>
        <div style={{fontSize:11,fontWeight:800,color:C.n[500],marginBottom:6,marginTop:12}}>PSYCHIATRIE</div>
        {["phq9","gad7"].map(k=><div key={k} className="card card-tap" style={{padding:12,marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}} onClick={()=>setSelScore(k)}>
          <div><div style={{fontSize:13,fontWeight:800,color:C.n[800]}}>{SCORES[k].name}</div><div style={{fontSize:11,color:C.n[400]}}>{SCORES[k].sub}</div></div>
          {I.chevR(C.n[300])}
        </div>)}
        <div style={{fontSize:11,fontWeight:800,color:C.n[500],marginBottom:6,marginTop:12}}>OUTILS</div>
        <div className="card card-tap" style={{padding:12,marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}} onClick={()=>nav("bzdcalc")}>
          <div><div style={{fontSize:13,fontWeight:800,color:C.n[800]}}>Convertisseur BZD</div><div style={{fontSize:11,color:C.n[400]}}>Équivalences diazépam + stratégie taper</div></div>
          {I.chevR(C.n[300])}
        </div>
        <div className="card card-tap" style={{padding:12,display:"flex",justifyContent:"space-between",alignItems:"center"}} onClick={()=>nav("cpzcalc")}>
          <div><div style={{fontSize:13,fontWeight:800,color:C.n[800]}}>Convertisseur CPZ</div><div style={{fontSize:11,color:C.n[400]}}>Équivalences chlorpromazine (antipsychotiques)</div></div>
          {I.chevR(C.n[300])}
        </div>
      </div>;

      case "interactions": {
        // Iframe MetaboScope — pattern aligné sur eeg_ect (v4.17).
        // Sync dark/light mode (v4.26) :
        //   - param URL ?theme= initial (lu au boot par metaboscope/src/main.tsx)
        //   - postMessage live via shared/theme.js déjà en place (notifie toutes les iframes au toggle)
        const themeParam = (localStorage.getItem('usca_theme') === 'dark') ? '?theme=dark' : '?theme=light';
        const metaboscopePath = `/metaboscope/dist/index.html${themeParam}`;
        return <div className="fade-in">
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
            <button onClick={()=>nav("home")} title="Retour" style={{display:"flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:8,background:C.n[100],border:"none",cursor:"pointer",flexShrink:0}}>{I.chevL(C.n[600])}</button>
            <span style={{fontSize:14,fontWeight:800,color:C.n[800],flex:1,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>Interactions · MetaboScope</span>
            <button onClick={()=>window.open(metaboscopePath,'_blank')} title="Ouvrir dans un nouvel onglet" style={{display:"flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:8,background:C.t[50],border:`1px solid ${C.t[300]}`,cursor:"pointer",flexShrink:0,fontSize:14,fontWeight:700,color:C.t[700]}}>↗</button>
          </div>
          <iframe className="fiche-iframe" src={metaboscopePath} style={{width:"100%",border:"none",height:"calc(100vh - 180px)",borderRadius:12}} title="MetaboScope"/>
        </div>;
      }
      case "eeg_ect":
        if (selEegFiche) {
          const themeParam = (localStorage.getItem('usca_theme') === 'dark') ? '?theme=dark' : '?theme=light';
          const fichePath = `/eeg_ect/fiche_${selEegFiche.slug}.html${themeParam}`;
          return <div className="fade-in">
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
              <button onClick={()=>setSelEegFiche(null)} title="Retour" style={{display:"flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:8,background:C.n[100],border:"none",cursor:"pointer",flexShrink:0}}>{I.chevL(C.n[600])}</button>
              <span style={{fontSize:14,fontWeight:800,color:C.n[800],flex:1,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{selEegFiche.nom}</span>
              <button onClick={()=>window.open(fichePath,'_blank')} title="Ouvrir dans un nouvel onglet" style={{display:"flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:8,background:C.t[50],border:`1px solid ${C.t[300]}`,cursor:"pointer",flexShrink:0,fontSize:14,fontWeight:700,color:C.t[700]}}>↗</button>
            </div>
            <iframe className="fiche-iframe" src={fichePath} style={{width:"100%",border:"none",height:"calc(100vh - 180px)",borderRadius:12}} title={selEegFiche.nom}/>
          </div>;
        }
        return <div className="fade-in">
          <BackBtn onClick={()=>nav("home")}/>
          <SectionHead icon={I.activity(C.t[300])} title="EEG / ECT" sub="Pratique ECT + handbook EEG"/>

          <div style={{fontSize:11,fontWeight:800,color:C.n[500],letterSpacing:"0.5px",marginBottom:6,marginTop:4,textTransform:"uppercase"}}>Pratique ECT</div>
          <div className="card card-tap" style={{padding:14,marginBottom:14,display:"flex",alignItems:"center",justifyContent:"space-between"}} onClick={()=>setSelEegFiche({slug:"ect",nom:"Fiche pratique ECT"})}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:40,height:40,borderRadius:12,background:alpha15(C.t[600]),display:"flex",alignItems:"center",justifyContent:"center"}}>{I.clipboard(C.t[600],22)}</div>
              <div>
                <div style={{fontSize:14,fontWeight:800,color:C.n[800]}}>Fiche pratique ECT</div>
                <div style={{fontSize:11,color:C.n[400]}}>Pitié-Salpêtrière — protocole, prise en charge, post-séance</div>
              </div>
            </div>
            {I.chevR(C.n[300])}
          </div>

          <div style={{fontSize:11,fontWeight:800,color:C.n[500],letterSpacing:"0.5px",marginBottom:6,textTransform:"uppercase"}}>Fiches EEG (handbook)</div>
          {EEG_FICHES.map(f => {
            const col = C[f.color[0]][f.color[1]];
            return <div key={f.slug} className="card card-tap" style={{padding:14,marginBottom:8,display:"flex",alignItems:"center",justifyContent:"space-between"}} onClick={()=>setSelEegFiche({slug:f.slug,nom:f.nom})}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:40,height:40,borderRadius:12,background:alpha15(col),display:"flex",alignItems:"center",justifyContent:"center"}}>{I[f.icon](col,22)}</div>
                <div>
                  <div style={{fontSize:14,fontWeight:800,color:C.n[800]}}>{f.nom}</div>
                  <div style={{fontSize:11,color:C.n[400]}}>{f.desc}</div>
                </div>
              </div>
              {I.chevR(C.n[300])}
            </div>;
          })}
        </div>;
      case "elsa_hub": return <ELSAHub onNav={nav} onBack={()=>nav("home")}/>;
      case "elsa_fiches": return <ELSAFichesView onBack={()=>nav("elsa_hub")}/>;
      case "admission": return <AdmView onBack={()=>nav("elsa_hub")}/>;
      case "liaisons": return <LiaisonsView onBack={()=>nav("elsa_hub")}/>;
      case "fiches_traitements": return selFiche ? <div className="fade-in">
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
          <button onClick={()=>setSelFiche(null)} style={{display:"flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:8,background:C.n[100],border:"none",cursor:"pointer"}}>{I.chevL(C.n[600])}</button>
          <span style={{fontSize:14,fontWeight:800,color:C.n[800]}}>{selFiche.n}</span>
        </div>
        <iframe className="fiche-iframe" src={selFiche.kind === "substance" ? ("/fiches-substances/fiche_"+selFiche.s+"_patient.html") : ("/fiches-traitements/fiches_patient/fiche_"+selFiche.s+"_patient.html")} style={{width:"100%",border:"none",height:"calc(100vh - 180px)",borderRadius:12}} title={selFiche.n}/>
      </div> : <TraitementsView onBack={()=>nav("home")} onPickPatient={setSelFiche}/>;
      case "bzdcalc": return <BZDCalc onBack={()=>nav("scores")}/>;
      case "cpzcalc": return <CPZCalc onBack={()=>nav("scores")}/>;
      case "feedback": return <FeedbackView onBack={()=>nav("home")}/>;
    }
  };

  return <div>
    {/* Top bar */}
    <div className="top-bar">
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{width:30,height:30,borderRadius:8,background:"#243b53",display:"flex",alignItems:"center",justifyContent:"center"}}>{I.activity(C.t[300])}</div>
        <span style={{fontSize:14,fontWeight:800,color:C.n[800]}}>USCA</span>
      </div>
      <span style={{fontSize:11,color:C.n[400]}}>Pitié-Salpêtrière</span>
    </div>

    {/* Content */}
    <div className="content">{renderContent()}</div>

    {/* More menu */}
    {menuOpen && <div className="more-overlay" onClick={()=>setMenuOpen(false)}>
      <div className="more-menu" onClick={e=>e.stopPropagation()}>
        {moreItems.map(item=><button key={item.id} className="more-item" onClick={()=>nav(item.id)}>
          {item.icon(C.t[600],18)}<span>{item.label}</span>
        </button>)}
      </div>
    </div>}

    {/* Bottom nav */}
    <div className="bottom-nav">
      <div className="bottom-nav-inner">
        {navItems.map(item=>{
          const elsaViews = ["elsa_hub","elsa_fiches","admission","liaisons"];
          const act = item.id==="more"?menuOpen:
            item.id==="substances"?(view==="substances"||!!selSub):
            item.id==="elsa_hub"?elsaViews.includes(view):
            (item.id===view);
          return <button key={item.id} className="nav-btn" onClick={()=>item.id==="more"?setMenuOpen(!menuOpen):nav(item.id)} style={{color:act?C.t[600]:C.n[400]}}>
            {item.icon(act?C.t[600]:C.n[400])}
            <span>{item.label}</span>
          </button>;
        })}
      </div>
    </div>
  </div>;
}

export default App
