// NutriClinicProUltraPastel.jsx — Tema "pastel" (scoped) + UI adaptativa por dimensiones
// Tailwind + daisyUI + lucide-react + recharts
// - El tema solo aplica a este módulo: data-theme="pastel" en el wrapper (sin tocar <html>)
// - Grillas adaptativas con auto-fit/minmax para evitar aplastes (AutoGrid)
// - Mantiene: historial undo/redo, bloqueo de días, optimizador kcal/macros, paginación, exportaciones
// - Mejoras de truncado/títulos, min-w-0 en contenedores, tablas con ancho mínimo responsivo
// - Añadida vista del paciente en un mockup de teléfono al final

import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  UserPlus, Users, ClipboardList, Calendar, FileText, Settings,
  Salad, ShoppingCart, Download, PhoneCall, Mail, Sparkles, Trash2, Edit3,
  ChevronDown, ChevronLeft, ChevronRight, Plus, Droplets,
  Activity as ActivityIcon, HelpCircle, PanelsTopLeft,
  LayoutGrid, Copy, RotateCcw, Rows3, Undo2, Redo2, Lock, Unlock, Bell, Search as SearchIcon
} from "lucide-react";

import {
  LineChart, Line, PieChart, Pie, Cell, Tooltip, XAxis, YAxis,
  ResponsiveContainer, CartesianGrid, Legend
} from "recharts";

/* ========================= Helpers ========================= */
const cn = (...xs) => xs.filter(Boolean).join(" ");
const round = (n, d=0) => { const m=Math.pow(10,d); return Math.round((n+Number.EPSILON)*m)/m; };
const bmiKgCm = (kg, cm) => (!kg||!cm)?0:kg/Math.pow(cm/100,2);
const bmrMifflin = ({sex,kg,cm,age}) => (!kg||!cm||!age)?0:(10*kg+6.25*cm-5*age+(sex==="M"?5:-161));
const tdee = (bmr, af=1.4)=>bmr*af;
const macrosFrom = (kcal, kg=70)=>{const p=kg*2,f=kg*0.9; const pf=p*4+f*9; const c=Math.max(0,(kcal-pf)/4); return {p:round(p),c:round(c),f:round(f)};};
const COLORS = ["#22c55e","#06b6d4","#0ea5e9","#f59e0b","#a78bfa","#ef4444"];
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b);

/* ========================= Demo Data ========================= */
const DEMO_PATIENTS=[
  {id:"p1",name:"Abel López",sex:"M",age:28,heightCm:175,weightKg:86,phone:"+52 228 555 1020",email:"abel@example.com",tags:["Hipertensión","Sodio bajo"],goal:"Bajar grasa corporal",activity:1.5,allergies:["Lácteos"],prefer:["Sin picante","Café descafeinado"],lastCheck:"2025-08-20",notes:"Paciente con objetivo de reducción de grasa y control de presión. Cuidar sodio."},
  {id:"p2",name:"María Rivera",sex:"F",age:34,heightCm:162,weightKg:68,phone:"+52 228 777 9988",email:"maria@example.com",tags:["Vegetariana"],goal:"Recomposición corporal",activity:1.35,allergies:["Nueces"],prefer:["Bajo azúcar"],lastCheck:"2025-08-18",notes:"Preferencia por opciones vegetarianas. Evita ultraprocesados."},
  {id:"p3",name:"Javier Lagunes",sex:"M",age:26,heightCm:181,weightKg:92,phone:"+52 229 321 4490",email:"jlagunes@example.com",tags:["Atleta"],goal:"Rendimiento deportivo",activity:1.7,allergies:[],prefer:["Alta proteína"],lastCheck:"2025-08-26",notes:"Atleta de resistencia. Timing de carbohidratos alrededor de entrenos."},
];

// Library con tags para restricciones
const RECIPE_LIBRARY=[
  {id:"r1",name:"Overnight oats de cacao",kcal:420,macros:{p:24,c:55,f:12},tags:["vegano"]},
  {id:"r2",name:"Bowl pollo + quinoa",kcal:560,macros:{p:42,c:60,f:16},tags:["animal","pollo"]},
  {id:"r3",name:"Tacos de pescado",kcal:480,macros:{p:30,c:50,f:15},tags:["animal","pescado"]},
  {id:"r4",name:"Ensalada power",kcal:400,macros:{p:22,c:38,f:16},tags:["vegano","vegetariano"]},
  {id:"r5",name:"Huevos a la mexicana",kcal:360,macros:{p:22,c:8,f:26},tags:["vegetariano","huevo"]},
  {id:"r6",name:"Tofu salteado con verduras",kcal:430,macros:{p:28,c:35,f:18},tags:["vegano","vegetariano"]},
  {id:"r7",name:"Pasta integral con atún",kcal:520,macros:{p:36,c:64,f:12},tags:["animal","pescado"]},
];
const DAYS=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
const samplePlan=()=> DAYS.map(d=>({day:d,lock:false,breakfast:RECIPE_LIBRARY[0],lunch:RECIPE_LIBRARY[1],dinner:RECIPE_LIBRARY[3]}));
const mockSeries=(startKg=86)=>{const out=[];let kg=startKg;for(let i=9;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i*3);kg+=(Math.random()-0.7)*0.8;out.push({d:d.toLocaleDateString(),weight:round(kg,1),bf:round(18+Math.random()*5,1)});}return out;};
const downloadText=(fn,txt)=>{ const b=new Blob([txt],{type:"text/plain"}); const url=URL.createObjectURL(b); const a=document.createElement("a"); a.href=url;a.download=fn;a.click(); URL.revokeObjectURL(url); };
const shoppingList=(plan)=>{
  const map=new Map();
  for(const day of plan){
    [day.breakfast,day.lunch,day.dinner].forEach(r=>{
      const key=r.name; map.set(key,(map.get(key)||0)+1);
    });
  }
  return Array.from(map.entries()).map(([k,v])=>`• ${k} × ${v}`);
};
const kcalDay = (d)=> (d.breakfast.kcal + d.lunch.kcal + d.dinner.kcal);

/* ========================= Restricciones y Optimización ========================= */
function isVegetarianPatient(patient){ return (patient?.tags||[]).some(t=>/vegetar/i.test(t)); }
function isVeganPatient(patient){ return (patient?.tags||[]).some(t=>/vegan/i.test(t)); }

function recipeAllowed(recipe, patient){
  const alergias = (patient?.allergies||[]).map(a=>a.toLowerCase());
  const t = new Set((recipe.tags||[]).map(x=>x.toLowerCase()));
  if (alergias.includes("lácteos") && t.has("lacteos")) return false;
  if (alergias.includes("nueces") && t.has("nueces")) return false;
  if (isVeganPatient(patient) && (t.has("animal") || t.has("huevo") || t.has("lacteos"))) return false;
  if (isVegetarianPatient(patient) && t.has("animal")) return false;
  return true;
}

function filteredLib(patient, q, maxKcal){
  const s=(q||"").trim().toLowerCase();
  return RECIPE_LIBRARY.filter(r=>{
    if (s && !r.name.toLowerCase().includes(s)) return false;
    if (typeof maxKcal==="number" && r.kcal>maxKcal) return false;
    if (!recipeAllowed(r, patient)) return false;
    return true;
  });
}
const MEAL_RATIOS = { breakfast:0.30, lunch:0.40, dinner:0.30 };
function targetForMeal(patient, metrics, mealKey){
  const kcal = Math.round((metrics?.tdeeKcal||1800) * (MEAL_RATIOS[mealKey]||0.33));
  const m = macrosFrom(metrics?.tdeeKcal||1800, patient?.weightKg||70);
  const p = Math.round(m.p * (kcal / Math.max(1, metrics?.tdeeKcal||1800)));
  const c = Math.round(m.c * (kcal / Math.max(1, metrics?.tdeeKcal||1800)));
  const f = Math.round(m.f * (kcal / Math.max(1, metrics?.tdeeKcal||1800)));
  return {kcal,p,c,f};
}
function scoreRecipe(recipe, targets){
  const dk = Math.abs(recipe.kcal - targets.kcal) / Math.max(1, targets.kcal);
  const dp = Math.abs(recipe.macros.p - targets.p) / Math.max(1, targets.p);
  const dc = Math.abs(recipe.macros.c - targets.c) / Math.max(1, targets.c);
  const df = Math.abs(recipe.macros.f - targets.f) / Math.max(1, targets.f);
  return 0.4*dk + 0.3*dp + 0.2*dc + 0.1*df;
}
function suggestForSlot(patient, metrics, mealKey, q, maxKcal){
  const list = filteredLib(patient, q, maxKcal);
  if (!list.length) return null;
  const tgt = targetForMeal(patient, metrics, mealKey);
  let best=list[0], bestS=Infinity;
  for (const r of list){
    const s = scoreRecipe(r, tgt);
    if (s<bestS){ best=r; bestS=s; }
  }
  return best;
}

/* ========================= UI Atoms ========================= */
const Card=({children,className,bodyClass})=>(
  <div className={cn("card bg-base-100 border border-base-300", className)}>
    <div className={cn("card-body p-4", bodyClass)}>{children}</div>
  </div>
);
const SectionTitle=({icon:Icon,children,right})=>(
  <div className="flex items-center justify-between mb-3">
    <div className="flex items-center gap-2 min-w-0">{Icon && <Icon className="w-5 h-5 text-primary shrink-0"/>}<h3 className="font-semibold truncate">{children}</h3></div>
    <div className="shrink-0">{right}</div>
  </div>
);
// Grid adaptativo por ancho del contenedor (evita aplastes de tarjetas)
const AutoGrid = ({ children, min=340, className }) => (
  <div className={cn("grid gap-3", className)} style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))` }}>
    {children}
  </div>
);

/* ========================= Componente Principal ========================= */
export default function NutriClinicProUltraPastel(){
  // Densidad & sidebar (no tema global)
  const [density,setDensity]=useState(()=>localStorage.getItem("ncu-density")||"cozy"); // cozy | compact | roomy
  useEffect(()=>{ localStorage.setItem("ncu-density", density); },[density]);
  const densityClass = density==="compact" ? "text-[0.94rem]" : density==="roomy" ? "text-[1.02rem]" : "text-[1rem]";

  const [sidebarWidth,setSidebarWidth]=useState(()=>localStorage.getItem("ncu-sidebar")||"md"); // sm md lg
  useEffect(()=>{ localStorage.setItem("ncu-sidebar", sidebarWidth); },[sidebarWidth]);
  const sidebarClass = sidebarWidth==="sm" ? "minmax(220px,260px)" : sidebarWidth==="lg" ? "minmax(300px,360px)" : "minmax(260px,300px)";

  // Animación de entrada (suave)
  const [entered,setEntered]=useState(false);
  useEffect(()=>{ const t=setTimeout(()=>setEntered(true), 40); return ()=>clearTimeout(t); },[]);

  // Estado app
  const [patients,setPatients]=useState(()=>{const raw=localStorage.getItem("ncu-patients"); return raw?JSON.parse(raw):DEMO_PATIENTS;});
  const [activeId,setActiveId]=useState(()=>patients?.[0]?.id||"");
  const [search,setSearch]=useState("");
  const [tab,setTab]=useState("plan");
  const [toast,setToast]=useState("");

  const [plan,setPlan]=useState(()=>samplePlan());
  const [files,setFiles]=useState([]);

  // Historial (deshacer/rehacer)
  const [history,setHistory]=useState([]);
  const [future,setFuture]=useState([]);
  const pushHistory = useCallback((prev)=>{
    setHistory(h=>[...h, prev].slice(-30)); setFuture([]);
  },[]);
  const undo = useCallback(()=>{
    setHistory(h=>{
      if(!h.length) return h;
      const prevPlan = h[h.length-1];
      setFuture(f=>[plan, ...f].slice(0,30));
      setPlan(prevPlan);
      return h.slice(0,-1);
    });
  },[plan]);
  const redo = useCallback(()=>{
    setFuture(f=>{
      if(!f.length) return f;
      const nextPlan = f[0];
      setHistory(h=>[...h, plan].slice(-30));
      setPlan(nextPlan);
      return f.slice(1);
    });
  },[plan]);

  // Submodos de plan
  const [planMode,setPlanMode]=useState("week"); // week | day | table
  const [dayIndex,setDayIndex]=useState(0);
  const [pickerSlot,setPickerSlot]=useState(null);
  const [libOpen,setLibOpen]=useState(false);
  const [libQ,setLibQ]=useState("");
  const [libMaxKcal,setLibMaxKcal]=useState(800);

  // Paginación (mantener 4/día para respiros verticales)
  const [page,setPage]=useState(0);
  const pageSize=4;
  const numPages=Math.ceil(plan.length/pageSize);
  const pageSlice=[page*pageSize, Math.min(plan.length,(page+1)*pageSize)];

  // Persistencia por paciente
  useEffect(()=>{
    const key=`ncu-plan-${activeId}`;
    try { const raw=localStorage.getItem(key); if(raw){ setPlan(JSON.parse(raw)); } } catch {}
    setHistory([]); setFuture([]); setPage(0);
  },[activeId]);
  useEffect(()=>{
    if(!activeId) return;
    const key=`ncu-plan-${activeId}`;
    try { localStorage.setItem(key, JSON.stringify(plan)); } catch {}
  },[plan,activeId]);
  useEffect(()=>{ localStorage.setItem("ncu-patients", JSON.stringify(patients)); },[patients]);

  function notify(s){ setToast(s); setTimeout(()=>setToast(""),1800); }

  const patient=patients.find(p=>p.id===activeId);
  const metrics=useMemo(()=>{
    if(!patient) return {bmi:0,bmr:0,tdeeKcal:0,macros:{p:0,c:0,f:0}};
    const bmi=round(bmiKgCm(patient.weightKg,patient.heightCm),1);
    const bmr=round(bmrMifflin({sex:patient.sex,kg:patient.weightKg,cm:patient.heightCm,age:patient.age}));
    const tdeeKcal=round(tdee(bmr,patient.activity));
    const macros=macrosFrom(tdeeKcal, patient.weightKg);
    return {bmi,bmr,tdeeKcal,macros};
  },[patient]);

  const progress=useMemo(()=>mockSeries(patient?.weightKg||80),[activeId]);
  const filtered=useMemo(()=>{
    const q=search.trim().toLowerCase(); if(!q) return patients;
    return patients.filter(p=>[p.name,p.email,p.phone,...(p.tags||[])].join(" ").toLowerCase().includes(q));
  },[search,patients]);

  // Acciones plan
  function applyPlan(updateFn){
    setPlan(prev=>{
      const prevSnapshot = JSON.parse(JSON.stringify(prev));
      const next = updateFn(prev);
      if (JSON.stringify(prev)!==JSON.stringify(next)) pushHistory(prevSnapshot);
      return next;
    });
  }
  function setRecipe(i, slot, recipe){ applyPlan(xs=> xs.map((d,idx)=> idx===i ? {...d, [slot]:recipe} : d)); }
  function toggleLock(i){ applyPlan(xs=> xs.map((d,idx)=> idx===i ? {...d, lock:!d.lock} : d)); }
  function clearDay(i){ const blank={id:"blank",name:"—",kcal:0,macros:{p:0,c:0,f:0},tags:[]}; applyPlan(xs=> xs.map((d,idx)=> idx===i ? {...d, breakfast:blank, lunch:blank, dinner:blank} : d)); }
  function duplicateDay(srcIdx, dstIdx){
    if (srcIdx===dstIdx) return;
    applyPlan(xs=> xs.map((d,idx)=> idx===dstIdx ? {...d, breakfast:xs[srcIdx].breakfast, lunch:xs[srcIdx].lunch, dinner:xs[srcIdx].dinner} : d));
    notify(`Día copiado a ${plan[dstIdx]?.day||"destino"}`);
  }
  function randomize(){ applyPlan(()=> samplePlan()); notify("Plan variado"); }
  function exportShopping(){ const list = shoppingList(plan); downloadText(`ListaCompras_${patient?.name||"paciente"}.txt`, list.join("\n")); }
  function exportPlanJSON(){ const data = JSON.stringify({patientId:activeId, plan}, null, 2); downloadText(`Plan_${patient?.name||"paciente"}.json`, data); }
  function exportPatientJSON(){ if(!patient) return; const data=JSON.stringify(patient,null,2); downloadText(`Paciente_${patient.name.replaceAll(" ","_")}.json`, data); }

  // Optimización
  function optimizeDay(i){
    const d = plan[i]; if (!d || d.lock) return;
    const slots=["breakfast","lunch","dinner"];
    const nd = {...d};
    for (const s of slots){
      const best = suggestForSlot(patient, metrics, s, libQ, libMaxKcal);
      if (best) nd[s]=best;
    }
    setRecipe(i, "breakfast", nd.breakfast);
    setRecipe(i, "lunch", nd.lunch);
    setRecipe(i, "dinner", nd.dinner);
    notify(`Día optimizado (${d.day})`);
  }
  function optimizeWeek(){
    applyPlan(xs=> xs.map((d)=>{
      if (d.lock) return d;
      const nd={...d};
      ["breakfast","lunch","dinner"].forEach(s=>{
        const best = suggestForSlot(patient, metrics, s, libQ, libMaxKcal);
        if (best) nd[s]=best;
      });
      return nd;
    }));
    notify("Semana optimizada");
  }
  function complianceClass(kcal){
    const t = metrics.tdeeKcal||1800;
    const diff = Math.abs(kcal - t)/t;
    if (diff <= 0.10) return "badge-success";
    if (diff <= 0.20) return "badge-warning";
    return "badge-error";
  }

  // Estado vista previa paciente
  const [previewDayIndex, setPreviewDayIndex] = useState(() => (new Date().getDay() + 6) % 7);

  return (
    <div data-theme="pastel" className={cn("min-h-screen bg-base-200", densityClass, entered?"opacity-100 translate-y-0":"opacity-0 translate-y-2", "transition-all duration-500 ease-out")}>
      {/* Topbar */}
      <div className="navbar sticky top-0 z-40 bg-base-100/80 backdrop-blur border-b border-base-300">
        <div className="flex-1 gap-2 min-w-0">
          <PanelsTopLeft className="w-6 h-6 text-primary shrink-0"/>
          <span className="font-semibold truncate">NutriClinic Pro Ultra (Pastel)</span>
          <div className="hidden md:flex items-center gap-2 ml-4 min-w-0">
            <div className="join" role="search">
              <input value={search} onChange={e=>setSearch(e.target.value)} className="input input-sm input-bordered join-item w-72" placeholder="Buscar pacientes…" aria-label="Buscar"/>
              <button className="btn btn-sm join-item"><SearchIcon className="w-4 h-4"/></button>
            </div>
            <button className="btn btn-sm" onClick={()=>{
              const id=crypto.randomUUID();
              const n={id,name:"Paciente nuevo",sex:"F",age:25,heightCm:165,weightKg:60,phone:"",email:"",tags:[],goal:"",activity:1.4,allergies:[],prefer:[],lastCheck:new Date().toISOString().slice(0,10),notes:""};
              setPatients(xs=>[n,...xs]); setActiveId(id);
            }}><UserPlus className="w-4 h-4"/><span className="hidden xl:inline">Nuevo</span></button>
          </div>
        </div>
        <div className="flex-none gap-2">
          <div className="dropdown dropdown-end">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-sm"><LayoutGrid className="w-4 h-4"/> Layout</div>
            <ul className="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-56">
              <li className="menu-title">Densidad</li>
              {["compact","cozy","roomy"].map(d=>(
                <li key={d}><button onClick={()=>setDensity(d)} className={density===d?"active":""} >{d}</button></li>
              ))}
              <li className="menu-title mt-2">Sidebar</li>
              {[["sm","Estrecha"],["md","Media"],["lg","Ancha"]].map(([k,lab])=>(
                <li key={k}><button onClick={()=>setSidebarWidth(k)} className={sidebarWidth===k?"active":""}>{lab}</button></li>
              ))}
            </ul>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={()=>alert("Notificaciones (simulado)")}><Bell className="w-5 h-5"/></button>
          <div className="avatar placeholder"><div className="bg-neutral text-neutral-content w-8 rounded-full"><span>NL</span></div></div>
        </div>
      </div>

      {/* Contenedor principal dimensionado */}
      <div className="max-w-[1800px] mx-auto w-full">
        <div className="grid grid-cols-1 lg:[grid-template-columns:var(--sb)_1fr] gap-4 p-4" style={{["--sb"]:`${sidebarClass}`}}>
          {/* Sidebar */}
          <aside className="space-y-4">
            <Card>
              <SectionTitle icon={Users}>Pacientes ({filtered.length})</SectionTitle>
              <div className="mt-2 max-h-[52vh] overflow-auto rounded-box border border-base-300">
                <ul className="menu menu-sm">
                  {filtered.map(p=>(
                    <li key={p.id}>
                      <button className={cn(activeId===p.id && "active")} onClick={()=>setActiveId(p.id)}>
                        <div className="flex justify-between w-full">
                          <span className="truncate">{p.name}</span>
                          <span className="text-xs opacity-60">{p.lastCheck}</span>
                        </div>
                        <span className="text-xs opacity-60 truncate max-w-full" title={p.goal||"—"}>{p.goal||"—"}</span>
                      </button>
                    </li>
                  ))}
                  {!filtered.length && <li className="opacity-60">Sin resultados</li>}
                </ul>
              </div>
              <div className="mt-3 flex gap-2">
                <button className="btn btn-sm" onClick={()=>{
                  const id=crypto.randomUUID();
                  const n={id,name:"Paciente nuevo",sex:"F",age:25,heightCm:165,weightKg:60,phone:"",email:"",tags:[],goal:"",activity:1.4,allergies:[],prefer:[],lastCheck:new Date().toISOString().slice(0,10),notes:""};
                  setPatients(xs=>[n,...xs]); setActiveId(id);
                }}><UserPlus className="w-4 h-4"/>Nuevo</button>
                {patient && <button className="btn btn-sm btn-outline" onClick={()=>{
                  const name=prompt("Nombre", patient.name) ?? patient.name;
                  const age=parseInt(prompt("Edad", String(patient.age))||String(patient.age),10);
                  const height=parseFloat(prompt("Estatura (cm)", String(patient.heightCm))||String(patient.heightCm));
                  const weight=parseFloat(prompt("Peso (kg)", String(patient.weightKg))||String(patient.weightKg));
                  const goal=prompt("Objetivo", patient.goal||"") ?? (patient.goal||"");
                  const notes=prompt("Notas (resumen)", patient.notes||"") ?? (patient.notes||"");
                  setPatients(xs=>xs.map(x=>x.id===patient.id?{...x,name,age,heightCm:height,weightKg:weight,goal,notes}:x));
                }}><Edit3 className="w-4 h-4"/>Editar</button>}
              </div>
            </Card>

            <Card>
              <SectionTitle icon={FileText} right={<span className="badge badge-ghost">JSON</span>}>Exportaciones</SectionTitle>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-xs" onClick={exportPatientJSON}><Download className="w-4 h-4"/> Paciente</button>
                <button className="btn btn-xs" onClick={exportPlanJSON}><Download className="w-4 h-4"/> Plan</button>
                <button className="btn btn-xs" onClick={exportShopping}><ShoppingCart className="w-4 h-4"/> Compras</button>
              </div>
            </Card>
          </aside>

          {/* Main */}
          <main className="space-y-4 min-w-0">
            {!patient ? (
              <div className="hero min-h-[60vh] bg-base-100 border border-dashed border-base-300 rounded-box">
                <div className="hero-content text-center">
                  <div className="max-w-md">
                    <Salad className="w-10 h-10 mx-auto text-primary"/>
                    <h1 className="text-2xl font-bold mt-2">Crea tu primer paciente</h1>
                    <p className="py-2 opacity-80">Planes, progreso, archivos y citas en un mismo lugar.</p>
                    <button className="btn btn-primary" onClick={()=>{
                      const id=crypto.randomUUID();
                      const n={id,name:"Paciente nuevo",sex:"F",age:25,heightCm:165,weightKg:60,phone:"",email:"",tags:[],goal:"",activity:1.4,allergies:[],prefer:[],lastCheck:new Date().toISOString().slice(0,10),notes:""};
                      setPatients(xs=>[n,...xs]); setActiveId(id);
                    }}><UserPlus className="w-4 h-4"/> Añadir paciente</button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Encabezado */}
                <Card>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="avatar placeholder shrink-0">
                        <div className="bg-primary/10 text-primary w-12 rounded-full"><span>{patient.name.split(" ")[0][0]}</span></div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-lg font-semibold truncate" title={patient.name}>{patient.name}</div>
                        <div className="text-sm opacity-70 truncate">{patient.age} años · {patient.heightCm} cm · {patient.weightKg} kg · {patient.goal||"—"}</div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {patient.tags?.map(t=><span key={t} className="badge badge-ghost">{t}</span>)}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a className="btn btn-sm" href={`tel:${patient.phone}`}><PhoneCall className="w-4 h-4"/> Llamar</a>
                      <a className="btn btn-sm" href={`mailto:${patient.email}`}><Mail className="w-4 h-4"/> Email</a>
                      <button className="btn btn-sm btn-outline" onClick={exportPatientJSON}><Download className="w-4 h-4"/> Exportar</button>
                      <button className="btn btn-sm btn-error" onClick={()=>{
                        if(!confirm("¿Eliminar paciente?")) return;
                        setPatients(xs=>xs.filter(p=>p.id!==patient.id));
                        setActiveId(patients.find(p=>p.id!==patient.id)?.id||"");
                      }}><Trash2 className="w-4 h-4"/> Eliminar</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                    <div className="stat bg-base-200 rounded-box border border-base-300">
                      <div className="stat-title">IMC</div><div className="stat-value">{round(bmiKgCm(patient.weightKg,patient.heightCm),1)}</div><div className="stat-desc">kg/m²</div>
                    </div>
                    <div className="stat bg-base-200 rounded-box border border-base-300">
                      <div className="stat-title">BMR</div><div className="stat-value">{(bmrMifflin({sex:patient.sex,kg:patient.weightKg,cm:patient.heightCm,age:patient.age})|0)} kcal</div><div className="stat-desc">Mifflin</div>
                    </div>
                    <div className="stat bg-base-200 rounded-box border border-base-300">
                      <div className="stat-title">TDEE</div><div className="stat-value">{metrics.tdeeKcal} kcal</div><div className="stat-desc">Actividad</div>
                    </div>
                  </div>
                </Card>

                {/* Tabs */}
                <Card>
                  <div className="tabs tabs-lifted overflow-x-auto no-scrollbar">
                    {[
                      ["plan","Plan", ClipboardList],
                      ["progreso","Progreso", ActivityIcon],
                      ["archivos","Archivos", FileText],
                      ["citas","Citas", Calendar],
                    ].map(([k, label, Icon])=>(
                      <button key={k} className={cn("tab whitespace-nowrap", tab===k && "tab-active")} onClick={()=>setTab(k)}>
                        <Icon className="w-4 h-4 mr-1"/>{label}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 space-y-4">
                    {/* PLAN */}
                    {tab==="plan" && (
                      <Card>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="tabs tabs-boxed">
                            {[["week","Semana", Rows3],["day","Día", Calendar],["table","Tabla", ClipboardList]].map(([m,label,Icon])=>(
                              <button key={m} className={cn("tab", planMode===m && "tab-active")} onClick={()=>setPlanMode(m)}>
                                <Icon className="w-4 h-4 mr-1"/>{label}
                              </button>
                            ))}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button className="btn btn-sm btn-ghost" onClick={undo} disabled={!history.length}><Undo2 className="w-4 h-4"/> Deshacer</button>
                            <button className="btn btn-sm btn-ghost" onClick={redo} disabled={!future.length}><Redo2 className="w-4 h-4"/> Rehacer</button>
                            <button className="btn btn-sm" onClick={optimizeWeek}><Sparkles className="w-4 h-4"/> Optimizar semana</button>
                            <button className="btn btn-sm" onClick={randomize}><Sparkles className="w-4 h-4"/> Aleatorio</button>
                            <button className="btn btn-sm" onClick={exportShopping}><ShoppingCart className="w-4 h-4"/> Compras</button>
                            <button className="btn btn-sm" onClick={exportPlanJSON}><Download className="w-4 h-4"/> Exportar JSON</button>
                          </div>
                        </div>

                        {/* WEEK GRID: auto-fit + paginación (4 por página) */}
                        {planMode==="week" && (
                          <div className="mt-3">
                            <div className="flex items-center justify-between">
                              <div className="join">
                                <button className="btn btn-xs join-item" onClick={()=>setPage(p=> (p-1+numPages)%numPages)}><ChevronLeft className="w-4 h-4"/></button>
                                <span className="join-item px-3 text-sm">Página {page+1} / {numPages}</span>
                                <button className="btn btn-xs join-item" onClick={()=>setPage(p=> (p+1)%numPages)}><ChevronRight className="w-4 h-4"/></button>
                              </div>
                              <div className="text-xs opacity-70">Objetivo: {metrics.tdeeKcal} kcal</div>
                            </div>

                            <AutoGrid min={360} className="mt-3">
                              {plan.slice(pageSlice[0], pageSlice[1]).map((d, idxOnPage)=>{
                                const i = page*pageSize + idxOnPage;
                                const kcal=kcalDay(d);
                                return (
                                  <div key={d.day} className="p-3 rounded-box bg-base-200 border border-base-300 flex flex-col min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <span className="badge badge-ghost shrink-0">{d.day}</span>
                                        <span className={cn("badge shrink-0", complianceClass(kcal))}>{kcal} kcal</span>
                                      </div>
                                      <div className="join shrink-0">
                                        <button className="btn btn-xs join-item" onClick={()=>{setDayIndex(i); setPlanMode("day");}}><Edit3 className="w-4 h-4"/> Editar</button>
                                        <div className="dropdown dropdown-end join-item">
                                          <div tabIndex={0} role="button" className="btn btn-xs">Copiar a…</div>
                                          <ul className="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-40 max-h-64 overflow-auto">
                                            {plan.map((x,di)=>(<li key={x.day}><button onClick={()=>duplicateDay(i, di)} disabled={di===i}>{x.day}</button></li>))}
                                          </ul>
                                        </div>
                                        <button className="btn btn-xs join-item" onClick={()=>optimizeDay(i)}><Sparkles className="w-4 h-4"/></button>
                                        <button className={cn("btn btn-xs join-item", d.lock?"btn-warning":"btn-ghost")} onClick={()=>toggleLock(i)} title={d.lock?"Desbloquear":"Bloquear"}>{d.lock?<Unlock className="w-4 h-4"/>:<Lock className="w-4 h-4"/>}</button>
                                        <button className="btn btn-xs join-item btn-ghost" onClick={()=>clearDay(i)} title="Limpiar día"><RotateCcw className="w-4 h-4"/></button>
                                      </div>
                                    </div>
                                    <div className="mt-2 space-y-2 min-w-0">
                                      {["breakfast","lunch","dinner"].map(slot=>(
                                        <div key={slot} className="p-2 rounded-md bg-base-100 border border-base-300">
                                          <div className="flex items-center justify-between gap-2 min-w-0">
                                            <div className="truncate min-w-0">
                                              <div className="text-[11px] uppercase opacity-60">{slot==="breakfast"?"Desayuno":slot==="lunch"?"Comida":"Cena"}</div>
                                              <div className="font-medium truncate" title={d[slot].name}>{d[slot].name}</div>
                                              <div className="text-xs opacity-70">{d[slot].kcal} kcal · P{d[slot].macros.p} C{d[slot].macros.c} F{d[slot].macros.f}</div>
                                            </div>
                                            <button className="btn btn-xs shrink-0" onClick={()=>{setPickerSlot(slot); setDayIndex(i); setLibOpen(true);}}><ChevronDown className="w-4 h-4"/> Elegir</button>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                            </AutoGrid>
                          </div>
                        )}

                        {/* DAY EDITOR */}
                        {planMode==="day" && (
                          <div className="mt-4">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <div className="flex items-center gap-2">
                                <button className="btn btn-sm btn-ghost" onClick={()=>setDayIndex((i)=> (i-1+plan.length)%plan.length)}><ChevronLeft className="w-4 h-4"/></button>
                                <h4 className="font-semibold">{plan[dayIndex].day}</h4>
                                <button className="btn btn-sm btn-ghost" onClick={()=>setDayIndex((i)=> (i+1)%plan.length)}><ChevronRight className="w-4 h-4"/></button>
                                <span className={cn("badge", complianceClass(kcalDay(plan[dayIndex])))}>{kcalDay(plan[dayIndex])} kcal</span>
                                <button className={cn("btn btn-xs", plan[dayIndex].lock?"btn-warning":"btn-ghost")} onClick={()=>toggleLock(dayIndex)}>{plan[dayIndex].lock?<Unlock className="w-4 h-4 mr-1"/>:<Lock className="w-4 h-4 mr-1"/>}{plan[dayIndex].lock?"Desbloquear":"Bloquear"}</button>
                              </div>
                              <div className="flex gap-2">
                                <button className="btn btn-sm" onClick={()=>optimizeDay(dayIndex)}><Sparkles className="w-4 h-4"/> Optimizar día</button>
                                <div className="dropdown">
                                  <div tabIndex={0} role="button" className="btn btn-sm">Copiar a…</div>
                                  <ul className="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-40 max-h-64 overflow-auto">
                                    {plan.map((x,di)=>(<li key={x.day}><button onClick={()=>duplicateDay(dayIndex, di)} disabled={di===dayIndex}>{x.day}</button></li>))}
                                  </ul>
                                </div>
                                <button className="btn btn-sm btn-ghost" onClick={()=>clearDay(dayIndex)}><RotateCcw className="w-4 h-4"/> Limpiar</button>
                              </div>
                            </div>

                            {/* Barras macro */}
                            <AutoGrid min={260} className="mt-3">
                              {(() => {
                                const tgt=metrics.macros;
                                const sum=(k)=> plan[dayIndex].breakfast.macros[k] + plan[dayIndex].lunch.macros[k] + plan[dayIndex].dinner.macros[k];
                                const P=sum("p"), C=sum("c"), F=sum("f");
                                const Bar=({label,val,max})=>{
                                  const pct=clamp(Math.round((val/(max||1))*100),0,200);
                                  const cls = pct<=110 ? "progress-success" : pct<=130 ? "progress-warning" : "progress-error";
                                  return (<div><div className="text-xs opacity-70">{label}</div><progress className={cn("progress w-full", cls)} value={Math.min(pct,100)} max="100"/><div className="text-xs mt-1 tabular-nums">{val} / {max} g ({pct}%)</div></div>);
                                };
                                return (<>
                                  <Bar label="Proteína" val={P} max={tgt.p}/>
                                  <Bar label="Carbohidratos" val={C} max={tgt.c}/>
                                  <Bar label="Grasas" val={F} max={tgt.f}/>
                                </>);
                              })()}
                            </AutoGrid>

                            {/* Slots */}
                            <AutoGrid min={320} className="mt-3">
                              {["breakfast","lunch","dinner"].map(slot=>{
                                const rec=plan[dayIndex][slot];
                                const tgt=targetForMeal(patient, metrics, slot);
                                const diffK = rec.kcal - tgt.kcal;
                                return (
                                  <div key={slot} className="p-3 rounded-box bg-base-200 border border-base-300">
                                    <div className="flex items-center justify-between">
                                      <div className="text-sm font-medium">{slot==="breakfast"?"Desayuno":slot==="lunch"?"Comida":"Cena"}</div>
                                      <button className="btn btn-xs" onClick={()=>{setPickerSlot(slot); setLibOpen(true);}}><ChevronDown className="w-4 h-4"/> Elegir</button>
                                    </div>
                                    <div className="mt-2 min-w-0">
                                      <div className="font-semibold truncate" title={rec.name}>{rec.name}</div>
                                      <div className="text-xs opacity-70">{rec.kcal} kcal · P{rec.macros.p} C{rec.macros.c} F{rec.macros.f}</div>
                                      <div className={cn("text-[11px] mt-1", Math.abs(diffK)<=Math.max(30,0.1*tgt.kcal)?"text-success":"text-warning")}>
                                        Δ kcal vs objetivo: {diffK>0?"+":""}{diffK}
                                      </div>
                                    </div>
                                    <div className="mt-2 flex gap-2">
                                      <button className="btn btn-xs" onClick={()=>{ const best=suggestForSlot(patient,metrics,slot,libQ,libMaxKcal); if(best) setRecipe(dayIndex,slot,best); }}><Sparkles className="w-4 h-4"/> Sugerir</button>
                                    </div>
                                  </div>
                                );
                              })}
                            </AutoGrid>
                          </div>
                        )}

                        {/* TABLE */}
                        {planMode==="table" && (
                          <div className="mt-4 overflow-x-auto">
                            <table className="table table-sm min-w-[760px]">
                              <thead className="sticky top-0 bg-base-100">
                                <tr><th>Día</th><th>Desayuno</th><th>Comida</th><th>Cena</th><th>Kcal totales</th><th>Lock</th></tr>
                              </thead>
                              <tbody>
                                {plan.map((d,i)=>(
                                  <tr key={d.day}>
                                    <td className="font-semibold whitespace-nowrap">{d.day}</td>
                                    <td className="truncate max-w-[220px] md:max-w-[300px] xl:max-w-[420px]" title={d.breakfast.name}>{d.breakfast.name}</td>
                                    <td className="truncate max-w-[220px] md:max-w-[300px] xl:max-w-[420px]" title={d.lunch.name}>{d.lunch.name}</td>
                                    <td className="truncate max-w-[220px] md:max-w-[300px] xl:max-w-[420px]" title={d.dinner.name}>{d.dinner.name}</td>
                                    <td><span className={cn("badge", complianceClass(kcalDay(d)))}>{kcalDay(d)}</span></td>
                                    <td><input type="checkbox" className="toggle toggle-xs" checked={d.lock} onChange={()=>toggleLock(i)} /></td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </Card>
                    )}

                    {/* PROGRESO */}
                    {tab==="progreso" && (
                      <Card>
                        <SectionTitle icon={ActivityIcon}>Progreso</SectionTitle>
                        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4">
                          <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={progress} margin={{ left: 12, right: 12, top: 8, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="d" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="weight" name="Peso (kg)" stroke="#22c55e" dot={false} strokeWidth={2} />
                                <Line type="monotone" dataKey="bf" name="Grasa %" stroke="#06b6d4" dot={false} strokeWidth={2} yAxisId={1} />
                                <YAxis orientation="right" yAxisId={1} domain={[0,40]} />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="space-y-3">
                            <label className="form-control">
                              <div className="label"><span className="label-text">Registrar peso (kg)</span></div>
                              <div className="join">
                                <input className="input input-bordered join-item w-28" placeholder="86.4"/>
                                <button className="btn join-item">Guardar</button>
                              </div>
                            </label>
                            <div className="alert alert-info"><HelpCircle className="w-5 h-5"/><span>Pide mediciones de cintura/cadera cada 2 semanas.</span></div>
                          </div>
                        </div>
                      </Card>
                    )}

                    {/* ARCHIVOS */}
                    {tab==="archivos" && (
                      <Card>
                        <SectionTitle icon={FileText}>Archivos y adjuntos</SectionTitle>
                        <input type="file" className="file-input file-input-bordered w-full max-w-xs" onChange={(e)=>{
                          const f=e.target.files?.[0]; if(!f) return;
                          const item={id:crypto.randomUUID(),name:f.name,size:f.size,ts:new Date().toISOString()};
                          setFiles(xs=>[item,...xs]); notify("Archivo adjuntado");
                        }}/>
                        <div className="mt-3 overflow-x-auto">
                          <table className="table table-sm">
                            <thead><tr><th>Nombre</th><th>Tamaño</th><th>Fecha</th><th></th></tr></thead>
                            <tbody>
                              {files.map(f=>(
                                <tr key={f.id}>
                                  <td className="truncate max-w-[240px]" title={f.name}>{f.name}</td><td>{(f.size/1024).toFixed(1)} KB</td><td>{new Date(f.ts).toLocaleString()}</td>
                                  <td className="text-right"><button className="btn btn-xs btn-ghost" onClick={()=>setFiles(xs=>xs.filter(x=>x.id!==f.id))}><Trash2 className="w-4 h-4"/></button></td>
                                </tr>
                              ))}
                              {!files.length && <tr><td colSpan={4} className="opacity-60">Sin archivos</td></tr>}
                            </tbody>
                          </table>
                        </div>
                      </Card>
                    )}

                    {/* CITAS */}
                    {tab==="citas" && (
                      <Card>
                        <SectionTitle icon={Calendar}>Citas</SectionTitle>
                        <div className="grid grid-cols-2 gap-3 max-w-lg">
                          <label className="form-control"><div className="label"><span className="label-text">Fecha</span></div><input type="date" className="input input-bordered"/></label>
                          <label className="form-control"><div className="label"><span className="label-text">Hora</span></div><input type="time" className="input input-bordered"/></label>
                        </div>
                        <button className="btn btn-primary mt-2" onClick={()=>notify("Cita agendada (simulado)")}>Agendar</button>
                        <div className="mt-3 text-sm opacity-70">(Simulado) Integra Google Calendar en producción.</div>
                      </Card>
                    )}
                  </div>
                </Card>
              </>
            )}
          </main>
        </div>
        {patient && (
          <div className="p-4 flex flex-col items-center">
            <h3 className="font-semibold mb-2">Vista del paciente</h3>
            <div className="mockup-phone border-primary">
              <div className="mockup-phone-camera"></div>
              <div className="mockup-phone-display bg-base-200">
                <div className="h-[560px] w-[320px] overflow-y-auto p-4">
                  <div className="text-center font-semibold mb-2">Plan semanal</div>
                  <div className="flex justify-between items-center mb-3">
                    <button className="btn btn-xs btn-ghost btn-circle" onClick={()=>setPreviewDayIndex(i=> Math.max(0, i-1))} disabled={previewDayIndex===0}>
                      <ChevronLeft className="w-4 h-4"/>
                    </button>
                    <span className="font-medium">{plan[previewDayIndex].day}</span>
                    <button className="btn btn-xs btn-ghost btn-circle" onClick={()=>setPreviewDayIndex(i=> Math.min(plan.length-1, i+1))} disabled={previewDayIndex===plan.length-1}>
                      <ChevronRight className="w-4 h-4"/>
                    </button>
                  </div>
                  {["breakfast","lunch","dinner"].map(slot => {
                    const meal = plan[previewDayIndex][slot];
                    return (
                      <div key={slot} className="bg-base-100 rounded-box border border-base-300 p-2 mb-2">
                        <div className="text-[11px] uppercase opacity-60">{slot==="breakfast"?"Desayuno":slot==="lunch"?"Comida":"Cena"}</div>
                        <div className="font-medium truncate" title={meal.name}>{meal.name}</div>
                        <div className="text-xs opacity-70">{meal.kcal} kcal</div>
                      </div>
                    );
                  })}
                  <div className="text-sm font-medium mt-2 text-center">{kcalDay(plan[previewDayIndex])} kcal en total</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Drawer Biblioteca (scoped pastel) */}
      <div className={cn("drawer drawer-end", libOpen ? "drawer-open" : "")}>
        <input id="lib-drawer" type="checkbox" className="drawer-toggle" readOnly checked={libOpen} />
        <div className="drawer-side z-50">
          <label htmlFor="lib-drawer" aria-label="close sidebar" className="drawer-overlay" onClick={()=>setLibOpen(false)}></label>
          <div className="menu p-4 w-80 min-h-full bg-base-100 border-l border-base-300">
            <div className="font-semibold mb-2">Biblioteca de recetas</div>
            <div className="join w-full mb-2">
              <input className="input input-sm input-bordered join-item w-full" value={libQ} onChange={e=>setLibQ(e.target.value)} placeholder="Buscar…"/>
              <button className="btn btn-sm join-item"><SearchIcon className="w-4 h-4"/></button>
            </div>
            <label className="label p-0"><span className="label-text text-xs">Máx kcal: {libMaxKcal}</span></label>
            <input type="range" min={250} max={900} step={10} value={libMaxKcal} onChange={e=>setLibMaxKcal(+e.target.value)} className="range range-xs" />
            <div className="divider my-2"></div>
            <ul className="menu menu-sm max-h-[70vh] overflow-auto">
              {filteredLib(patient, libQ, libMaxKcal).map(r=>(
                <li key={r.id}>
                  <button onClick={()=>{ if(pickerSlot!=null){ setRecipe(dayIndex, pickerSlot, r); } setLibOpen(false); }}>
                    <div className="flex flex-col">
                      <span className="truncate font-medium">{r.name}</span>
                      <span className="text-xs opacity-70">{r.kcal} kcal · P{r.macros.p} C{r.macros.c} F{r.macros.f}</span>
                    </div>
                  </button>
                </li>
              ))}
              {!filteredLib(patient, libQ, libMaxKcal).length && <li className="opacity-60">Sin resultados o restringido por preferencias</li>}
            </ul>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="toast toast-end z-[60]"><div className="alert alert-success"><span>{toast}</span></div></div>
      )}
    </div>
  );
}
