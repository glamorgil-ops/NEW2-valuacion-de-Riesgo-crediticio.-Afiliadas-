import { useState, useEffect, useCallback, useMemo, useRef } from "react";

/* ═══════════════════════════════════════════
   Evaluación de Riesgo Crediticio
   Motor Integral — Fusión completa
   ═══════════════════════════════════════════ */

const BRAND = {
  navy: "#1B2A4A", navyLight: "#243656", navyDark: "#0F1B33",
  gold: "#E8B800", goldLight: "#F5D44A", goldBg: "#FFF8DC",
  teal: "#0f766e", tealLight: "#14b8a6",
  bg: "#f4f7fb", card: "#ffffff",
};

const ESTADOS = ["Tabasco","Veracruz","Campeche","Yucatán","Chiapas","Quintana Roo","Oaxaca","Puebla","CDMX","Estado de México","Otro"];

const CATALOGO_GIROS = {
  "Comercio esencial": {
    riesgoBase: 1,
    subcuentas: [
      ["Abarrotes / tienda de esquina",18],["Frutas y verduras",17],["Carnicería",16],["Pollería",16],
      ["Tortillería",18],["Panadería",16],["Farmacia",18],["Productos de limpieza",15],
      ["Agua purificada / garrafones",16],["Huevo y lácteos",16],["Minisúper",17]
    ]
  },
  "Alimentos y Bebidas": {
    riesgoBase: 1,
    subcuentas: [
      ["Cocina económica",17],["Tacos / antojitos",16],["Puesto de comida semifijo",14],
      ["Restaurante pequeño",15],["Jugos / licuados",14],["Postres / repostería",13],
      ["Marisquería",12],["Cafetería",13],["Venta de hielo",14],["Tamales / desayunos",15],
      ["Pizzerías / Hamburguesas",14],["Bebidas y jugos",14]
    ]
  },
  "Servicios Personales": {
    riesgoBase: 2,
    subcuentas: [
      ["Estética / salón de belleza",15],["Barbería",15],["Lavandería",16],
      ["Costura / modista",14],["Uñas / Pestañas",14],["Gimnasios",12],
      ["Servicios funerarios",11]
    ]
  },
  "Salud y Educación": {
    riesgoBase: 2,
    subcuentas: [
      ["Consultorio médico",15],["Consultorio dental",14],["Óptica",13],
      ["Enfermería",13],["Psicología / Terapias",12],["Productos nutricionales",11],
      ["Clases particulares",11],["Guardería pequeña",12],["Escuelas privadas",13],
      ["Cursos y talleres",11],["Academias",12]
    ]
  },
  "Hogar y Materiales": {
    riesgoBase: 2,
    subcuentas: [
      ["Ferretería",16],["Materiales para construcción",14],["Pinturas y acabados",13],
      ["Carpintería",14],["Aluminio y vidrio",13],["Cerrajería",14],
      ["Papelería / copias",16],["Regalos / Novedades",12],["Dulcerías",13],
      ["Venta de muebles",12],["Decoración",11],["Reparación de electrodomésticos",13]
    ]
  },
  "Automotriz y Oficios": {
    riesgoBase: 2,
    subcuentas: [
      ["Taller mecánico",16],["Refacciones automotrices",16],["Llantera",15],
      ["Lavado de autos",13],["Soldadura",14],["Electricista",13],
      ["Plomería",13],["Reparación de motos",14],["Herrería",13]
    ]
  },
  "Construcción y Oficios": {
    riesgoBase: 3,
    subcuentas: [
      ["Albañilería",12],["Plomería independiente",12],["Electricidad independiente",12],
      ["Carpintería independiente",13],["Herrería independiente",13]
    ]
  },
  "Moda y Artículos Varios": {
    riesgoBase: 3,
    subcuentas: [
      ["Ropa nueva",12],["Ropa usada / paca",9],["Zapatería",12],
      ["Accesorios y bisutería",10],["Perfumería / cosméticos",11],["Mercería",13],
      ["Electrónica",10]
    ]
  },
  "Turismo y Entretenimiento": {
    riesgoBase: 3,
    subcuentas: [
      ["Hoteles / Hospedaje",12],["Agencias de viaje",10],["Eventos y banquetes",9],
      ["Bares y centros nocturnos",8],["Renta de sillas y mesas",10],
      ["Eventos / decoración",9],["Fotografía",10]
    ]
  },
  "Agropecuario y Primario": {
    riesgoBase: 3,
    subcuentas: [
      ["Producción agrícola",10],["Insumos agrícolas",13],["Ganadería pequeña",10],
      ["Avicultura",11],["Pesca artesanal",9],["Vivero",12]
    ]
  },
  "Tecnología y Servicios Digitales": {
    riesgoBase: 4,
    subcuentas: [
      ["Accesorios para celular",11],["Reparación de celulares",13],
      ["Venta de celulares",9],["Computadoras y accesorios",10],
      ["Recargas y chips",12],["Ciber / impresiones",12],["Servicios de software",8]
    ]
  },
  "Logística y Transporte": {
    riesgoBase: 3,
    subcuentas: [
      ["Motoenvíos",10],["Flete local",11],["Transporte escolar / personal",10],
      ["Paquetería local",11],["Taxi / mototaxi",10],["Transporte turístico",10]
    ]
  },
  "Comercio Informal y Ambulante": {
    riesgoBase: 4,
    subcuentas: [
      ["Venta ambulante de comida",9],["Venta ambulante de accesorios",7],
      ["Tianguis / sobre ruedas",8],["Reventa sin local fijo",6],
      ["Venta por catálogo",9]
    ]
  },
  "Industria y Producción": {
    riesgoBase: 4,
    subcuentas: [
      ["Manufactura",10],["Talleres de producción",11],["Distribución y empaques",10],
      ["Imprenta pequeña",12],["Serigrafía",11],["Reciclaje / chatarra",9]
    ]
  }
};

const NIVELES = {
  1: { nombre:"Bajo",       color:"#22c55e", bg:"#f0fdf4", border:"#86efac", emoji:"✅", label:"Cliente Ideal" },
  2: { nombre:"Medio",      color:"#eab308", bg:"#fefce8", border:"#fde047", emoji:"⚠️",  label:"Aceptable con Control" },
  3: { nombre:"Alto",       color:"#f97316", bg:"#fff7ed", border:"#fdba74", emoji:"🚨", label:"Riesgoso" },
  4: { nombre:"Muy Alto",   color:"#ef4444", bg:"#fef2f2", border:"#fca5a5", emoji:"⛔", label:"No Recomendable" }
};

// ── Escalera Dinámica ──
// Genera escalera basada en los parámetros reales del préstamo
// Ejemplo: $1,000 al 20% a 24 pagos diarios = $50/pago
//          $1,000 al 20% a 20 pagos diarios = $60/pago (mismo 20%)
const ESCALERA_INCREMENTOS = [null, 0.30, 0.25, 0.20, 0.15, 0.10];

function generarEscalera(capitalBase, pctIntServ, numCuotas, frecuencia) {
  const cap = Number(capitalBase) || 0;
  const pct = Number(pctIntServ) || 0;
  const cuotas = Number(numCuotas) || 1;
  if (cap <= 0 || cuotas <= 0) return [];
  const tasa = pct / 100;
  const escalera = [];
  let capitalActual = cap;
  for (let i = 0; i < 6; i++) {
    const inc = ESCALERA_INCREMENTOS[i];
    if (i > 0 && inc !== null) capitalActual = Math.round(capitalActual * (1 + inc));
    const totalPagar = Math.round(capitalActual * (1 + tasa));
    const cargoIntServ = totalPagar - capitalActual;
    const pagoPorCuota = +(totalPagar / cuotas).toFixed(2);
    const pagoDiarioEquiv = frecuencia === "semanal" ? +(pagoPorCuota / 7).toFixed(2) : pagoPorCuota;
    escalera.push({ ciclo:i+1, capital:capitalActual, inc, tasa, pctIntServ:pct, totalPagar,
      cargoIntServ, numCuotas:cuotas, frecuencia, pagoPorCuota, pagoDiarioEquiv });
  }
  return escalera;
}

// Default preview escalera
const ESCALERA_DEFAULT = generarEscalera(5000, 20, 24, "diario");

// ── Helpers ──
const genId = () => Date.now().toString(36)+Math.random().toString(36).substr(2,5);
const fmtFecha = ts => new Date(ts).toLocaleDateString("es-MX",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
const fmtMoney = n => "$"+Number(n||0).toLocaleString("es-MX",{maximumFractionDigits:0});
const bColor = (v,max) => { const p=v/max; return p>=0.75?"#22c55e":p>=0.5?"#eab308":p>=0.25?"#f97316":"#ef4444"; };
const todayISO = () => new Date().toISOString().slice(0,10);

// ── Scoring Functions (mejorada system, 100pts) ──
function giroScore(giroObj) {
  if (!giroObj) return [0, "Sin giro"];
  return [giroObj.score, giroObj.nombre + " (" + giroObj.sector + ")"];
}
function antigScore(y) {
  if (y>=5) return [12,"Negocio muy estable (5+ años)"];
  if (y>=3) return [10,"Antigüedad sólida (3-5 años)"];
  if (y>=1) return [7,"En consolidación (1-3 años)"];
  if (y>=0.5) return [4,"Antigüedad baja (6-12 meses)"];
  return [1,"Muy reciente (<6 meses)"];
}
function flujoNetoScore(n) {
  if (n>=2500) return [18,"Flujo neto fuerte"];
  if (n>=1500) return [14,"Flujo neto sano"];
  if (n>=900) return [10,"Flujo neto aceptable"];
  if (n>=500) return [6,"Flujo neto ajustado"];
  if (n>0) return [2,"Flujo neto frágil"];
  return [0,"Insuficiente"];
}
function coberturaScore(c) {
  if (c>=3) return [14,"Cobertura holgada"];
  if (c>=2) return [11,"Cobertura sana"];
  if (c>=1.5) return [7,"Cobertura débil"];
  if (c>0) return [2,"Cobertura crítica"];
  return [0,"Sin cobertura"];
}
function refScore(r, ver) {
  if (ver==="incorrecta") return [0,"No confiables"];
  if (ver==="parcial") {
    if (r>=3) return [6,"Parciales"]; if (r>=2) return [5,"Parciales"];
    if (r>=1) return [3,"Débiles"]; return [0,"Sin referencias"];
  }
  if (r>=3) return [10,"Correctas y completas"];
  if (r===2) return [7,"Correctas"];
  if (r===1) return [4,"Mínimas"];
  return [0,"Sin referencias"];
}
function tamScore(t) {
  if (t==="grande") return [8,"Negocio grande"];
  if (t==="mediano") return [6,"Negocio mediano"];
  if (t==="pequeno") return [3,"Negocio pequeño"];
  return [0,"Sin clasificar"];
}
function histScore(h) {
  if (h==="bueno") return [8,"Buen historial"];
  if (h==="regular") return [4,"Historial regular"];
  if (h==="nuevo") return [5,"Cliente nuevo"];
  if (h==="malo") return [0,"Historial negativo"];
  return [0,"Sin historial"];
}
function zonaScore(z) {
  if (z==="comercial") return [5,"Zona comercial"];
  if (z==="mixta") return [4,"Zona mixta"];
  if (z==="residencial") return [3,"Zona residencial"];
  if (z==="rural") return [2,"Zona rural"];
  if (z==="alta-precaucion") return [0,"Alta precaución"];
  return [0,"Sin zona"];
}
function formalidadScore(f) {
  if (f==="alta") return [4,"Formalidad alta"];
  if (f==="media") return [2,"Formalidad media"];
  if (f==="baja") return [0,"Formalidad baja"];
  return [0,"Sin dato"];
}
function visitaScore(v) {
  if (v==="si") return [3,"Visita realizada"];
  return [0,"Sin visita"];
}
function docScore(d) {
  if (d==="completa") return [3,"Documentación completa"];
  if (d==="media") return [2,"Documentación parcial"];
  if (d==="baja") return [1,"Documentación limitada"];
  return [0,"Sin documentación"];
}

function calcNivel(score) {
  if (score>=75) return 1;
  if (score>=60) return 2;
  if (score>=45) return 3;
  return 4;
}

function getDecision(niv) {
  return {
    1:{t:"APROBADO",d:"Aprobación normal. Monto estándar, crecer en escalera.",c:"#22c55e"},
    2:{t:"APROBADO CON CONDICIONES",d:"Monto moderado. Requiere seguimiento cercano.",c:"#eab308"},
    3:{t:"APROBADO — MONTO REDUCIDO",d:"Monto bajo + supervisión del gerente. No aumentar rápido.",c:"#f97316",reqJust:true},
    4:{t:"RECHAZADO",d:"No colocar crédito o enviar a comité especial.",c:"#ef4444",reqJust:true}
  }[niv] || {t:"—",d:"",c:"#6b7280"};
}

function getMontoFactor(niv, cobertura) {
  let f = 1;
  if (cobertura>=3) f=1; else if (cobertura>=2) f=0.8; else if (cobertura>=1.5) f=0.5; else f=0.25;
  if (niv===4) f = Math.min(f, 0.2);
  else if (niv===3) f = Math.min(f, 0.5);
  else if (niv===2) f = Math.min(f, 0.85);
  return f;
}

// ── Full Evaluation Engine ──
function runEvaluation(data) {
  const g = giroScore(data.giroObj);
  const a = antigScore(data.antiguedad);
  const fn = flujoNetoScore(data.flujoNeto);
  const cb = coberturaScore(data.cobertura);
  const r = refScore(data.referencias, data.verificacion);
  const tm = tamScore(data.tamano);
  const h = histScore(data.historial);
  const z = zonaScore(data.zona);
  const fo = formalidadScore(data.formalidad);
  const vi = visitaScore(data.visita);
  const dc = docScore(data.documentacion);

  let score = g[0]+a[0]+fn[0]+cb[0]+r[0]+tm[0]+h[0]+z[0]+fo[0]+vi[0]+dc[0];
  // Max possible: 18+12+18+14+10+8+8+5+4+3+3 = 103 → normalize to 100
  const maxPossible = 103;
  const scorePct = Math.min(Math.round((score/maxPossible)*100), 100);

  let nivel = calcNivel(scorePct);
  const fortalezas = [];
  const alertas = [];
  const reglas = [];

  // Fortalezas
  if (g[0]>=16) fortalezas.push("Giro con rotación y demanda frecuente.");
  if (data.antiguedad>=3) fortalezas.push("Antigüedad suficiente para mostrar permanencia.");
  if (data.flujoNeto>=1500) fortalezas.push("Flujo neto diario saludable.");
  if (data.cobertura>=2) fortalezas.push("Capacidad de sostener cuota diaria.");
  if (data.verificacion==="correcta" && data.referencias>=2) fortalezas.push("Referencias verificadas correctamente.");
  if (data.historial==="bueno" || data.tipoCliente==="renovacion" || data.tipoCliente==="recurrente") fortalezas.push("Relación previa favorable o continuidad.");
  if (data.formalidad==="alta") fortalezas.push("Negocio con formalidad operativa.");
  if (data.evidencias?.every(Boolean)) fortalezas.push("Evidencia de campo completa.");
  if (data.cobertura>=3) fortalezas.push("Cobertura de pago holgada (3x+).");

  // Alertas
  if (g[0]<=9) alertas.push("Giro con mayor variabilidad o temporada.");
  if (data.antiguedad<1) alertas.push("Negocio con poca antigüedad.");
  if (data.flujoNeto<500) alertas.push("Flujo neto diario limitado.");
  if (data.cobertura<1.5 && data.cobertura>0) alertas.push("Cobertura de pago débil.");
  if (data.verificacion!=="correcta") alertas.push("Referencias incompletas o no confiables.");
  if (data.historial==="malo") alertas.push("Historial interno negativo o con mora.");
  if (data.zona==="alta-precaucion") alertas.push("Zona de alta precaución.");
  if (data.formalidad==="baja") alertas.push("Baja formalidad operativa.");
  if (data.visita!=="si") alertas.push("No se realizó visita al negocio.");
  if (data.tamano==="pequeno") alertas.push("Negocio pequeño: menor capacidad de absorción.");

  // Reglas duras
  if (data.verificacion==="incorrecta") {
    nivel=4; reglas.push("Regla dura: referencias incorrectas o no localizables.");
  }
  if (data.referencias===0 && nivel<3) {
    nivel=3; reglas.push("Regla dura: sin referencias verificadas.");
  }
  if (data.cobertura>0 && data.cobertura<1.2) {
    nivel=4; reglas.push("Regla dura: cobertura menor a 1.2x.");
  } else if (data.cobertura>0 && data.cobertura<1.5 && nivel<3) {
    nivel=3; reglas.push("Regla dura: cobertura menor a 1.5x limita aprobación.");
  }
  if (data.antiguedad<0.5 && data.tamano==="pequeno" && nivel<3) {
    nivel=3; reglas.push("Regla dura: negocio muy reciente y pequeño.");
  }
  if (data.historial==="malo" && nivel<3) {
    nivel=3; reglas.push("Regla dura: historial interno negativo.");
  }
  if (data.tipoLocal==="ambulante" && data.giroObj?.sector==="Comercio Informal y Ambulante" && nivel<3) {
    nivel=3; reglas.push("Regla dura: operación ambulante con alta variabilidad.");
  }
  if (data.destino==="consumo" && nivel<2) {
    nivel=2; reglas.push("Regla dura: destino no productivo.");
  }
  if (data.visita!=="si" && nivel<2) {
    nivel=2; reglas.push("Regla dura: falta de visita física.");
  }
  // Inconsistency detection
  if (data.flujoDiario>=3000 && data.tamano==="pequeno" && data.referencias<2) {
    if (nivel<3) nivel=3;
    reglas.push("Inconsistencia: flujo muy alto con tamaño pequeño y referencias débiles.");
  }

  if (!fortalezas.length) fortalezas.push("No se detectaron fortalezas suficientes.");
  if (!alertas.length) alertas.push("No se detectaron alertas críticas.");

  const factor = getMontoFactor(nivel, data.cobertura);
  const montoRec = Math.round((data.montoSolicitado||0) * factor);
  const dec = getDecision(nivel);
  const info = NIVELES[nivel];

  return {
    scorePct, scoreRaw: score, maxPossible, nivel, info, dec,
    montoRec, factor,
    desglose: [
      {label:"Giro / Subgiro", pts:g[0], max:18, desc:g[1]},
      {label:"Antigüedad", pts:a[0], max:12, desc:a[1]},
      {label:"Flujo Neto", pts:fn[0], max:18, desc:fn[1]},
      {label:"Cobertura", pts:cb[0], max:14, desc:cb[1]},
      {label:"Referencias", pts:r[0], max:10, desc:r[1]},
      {label:"Tamaño", pts:tm[0], max:8, desc:tm[1]},
      {label:"Historial", pts:h[0], max:8, desc:h[1]},
      {label:"Zona", pts:z[0], max:5, desc:z[1]},
      {label:"Formalidad", pts:fo[0], max:4, desc:fo[1]},
      {label:"Visita", pts:vi[0], max:3, desc:vi[1]},
      {label:"Documentación", pts:dc[0], max:3, desc:dc[1]},
    ],
    fortalezas, alertas, reglas
  };
}

// ── Sub Components ──
function RiskGauge({score, nivel}) {
  const info = NIVELES[nivel];
  const pct = Math.min(score, 100);
  const C = 2*Math.PI*54;
  const O = C - (pct/100)*C*0.75;
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8}}>
      <svg width="160" height="130" viewBox="0 0 140 120">
        <path d="M 16 104 A 54 54 0 1 1 124 104" fill="none" stroke="#e5e7eb" strokeWidth="10" strokeLinecap="round"/>
        <path d="M 16 104 A 54 54 0 1 1 124 104" fill="none" stroke={info.color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${C*0.75} ${C}`} strokeDashoffset={O} style={{transition:"all 0.8s ease"}}/>
        <text x="70" y="65" textAnchor="middle" style={{fontSize:34,fontWeight:800,fill:info.color}}>{score}</text>
        <text x="70" y="84" textAnchor="middle" style={{fontSize:11,fill:"#9ca3af"}}>de 100 pts</text>
      </svg>
      <div style={{padding:"6px 16px",borderRadius:20,background:info.bg,border:`1.5px solid ${info.border}`,color:info.color,fontSize:13,fontWeight:700}}>
        {info.emoji} RIESGO {info.nombre.toUpperCase()}
      </div>
    </div>
  );
}

function ScoreBar({label, pts, max}) {
  const p = (pts/max)*100;
  const c = bColor(pts, max);
  return (
    <div style={{marginBottom:10}}>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:3,color:"#64748b"}}>
        <span>{label}</span>
        <span style={{fontWeight:700,color:c}}>{pts}/{max}</span>
      </div>
      <div style={{height:7,background:"#f1f5f9",borderRadius:4,overflow:"hidden"}}>
        <div style={{height:"100%",width:`${p}%`,background:c,borderRadius:4,transition:"width 0.5s"}}/>
      </div>
    </div>
  );
}

function Select({label, value, onChange, options, required, style:st}) {
  return (
    <div style={st}>
      <label style={LS}>{label}{required && <span style={{color:"#ef4444"}}> *</span>}</label>
      <select style={IS} value={value} onChange={e=>onChange(e.target.value)}>
        <option value="">Seleccionar...</option>
        {options.map(o => <option key={typeof o==="string"?o:o.value} value={typeof o==="string"?o:o.value}>
          {typeof o==="string"?o:o.label}
        </option>)}
      </select>
    </div>
  );
}

function Input({label, value, onChange, type="text", placeholder="", required, style:st, min, step}) {
  return (
    <div style={st}>
      <label style={LS}>{label}{required && <span style={{color:"#ef4444"}}> *</span>}</label>
      <input style={IS} type={type} value={value} onChange={e=>onChange(e.target.value)}
        placeholder={placeholder} min={min} step={step}/>
    </div>
  );
}

function Checkbox({label, checked, onChange}) {
  return (
    <label style={{display:"flex",alignItems:"center",gap:8,padding:"8px 12px",borderRadius:8,
      border:`1px solid ${checked?BRAND.gold:"#e2e8f0"}`,background:checked?BRAND.goldBg:"#fff",
      cursor:"pointer",fontSize:12,transition:"all 0.2s"}}>
      <input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)}
        style={{accentColor:BRAND.navy,width:16,height:16}}/>
      {label}
    </label>
  );
}

function SectionTitle({children, num}) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14,paddingBottom:8,borderBottom:`2px solid ${BRAND.gold}`}}>
      {num && <span style={{width:28,height:28,borderRadius:"50%",background:BRAND.navy,color:BRAND.gold,
        display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700}}>{num}</span>}
      <h3 style={{margin:0,fontSize:15,fontWeight:700,color:BRAND.navy}}>{children}</h3>
    </div>
  );
}

const IS = {width:"100%",padding:"10px 12px",border:"1.5px solid #e2e8f0",borderRadius:8,fontSize:13,color:"#1e293b",background:"#fff",outline:"none",fontFamily:"inherit"};
const LS = {fontSize:11,fontWeight:600,color:"#64748b",textTransform:"uppercase",letterSpacing:0.5,marginBottom:5,display:"block"};

// ── PDF Generator ──
function generarReportePDF(ev, result) {
  const info = result.info;
  const dec = result.dec;
  const esc = ev.escaleraData || generarEscalera(Number(ev.montoSolicitado||0), Number(ev.pctIntServ||20), Number(ev.numCuotas||24), ev.frecuenciaPago||"diario");
  const freq = ev.frecuenciaPago || "diario";
  const escaleraHTML = esc.map(e =>
    `<tr><td>Ciclo ${e.ciclo}</td><td style="font-weight:700">${fmtMoney(e.capital)}</td><td>${e.inc?'+'+Math.round(e.inc*100)+'%':'Base'}</td>
    <td style="color:#b45309">${fmtMoney(e.cargoIntServ)} (${e.pctIntServ}%)</td><td style="font-weight:600">${fmtMoney(e.totalPagar)}</td>
    <td>${e.numCuotas} ${freq==="semanal"?"sem":"días"}</td><td style="font-weight:700;color:#22c55e">${fmtMoney(e.pagoPorCuota)}</td>
    ${freq==="semanal"?`<td>${fmtMoney(e.pagoDiarioEquiv)}/día</td>`:''}</tr>`
  ).join('');

  const desgloseHTML = result.desglose.map(d => {
    const p = (d.pts/d.max)*100;
    const c = bColor(d.pts, d.max);
    return `<tr><td style="font-weight:600">${d.label}</td><td style="font-weight:700;color:${c}">${d.pts}/${d.max}</td><td>${d.desc}</td>
    <td><div style="height:7px;background:#f1f5f9;border-radius:4px;overflow:hidden"><div style="height:100%;width:${p}%;background:${c};border-radius:4px"></div></div></td></tr>`;
  }).join('');

  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
<title>Evaluación — ${ev.cliente||'Cliente'}</title>
<style>@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800&display=swap');
*{margin:0;padding:0;box-sizing:border-box}body{font-family:'DM Sans',sans-serif;color:#1e293b;padding:32px;max-width:860px;margin:0 auto}
table{width:100%;border-collapse:collapse;font-size:12px}th{text-align:left;padding:8px;background:#f8fafc;border-bottom:2px solid #e2e8f0;font-weight:600;color:#64748b;font-size:10px;text-transform:uppercase}td{padding:8px;border-bottom:1px solid #e2e8f0}
h2{font-size:14px;color:${BRAND.navy};margin:20px 0 10px;border-bottom:2px solid ${BRAND.gold};padding-bottom:4px}
.badge{display:inline-block;padding:6px 14px;border-radius:14px;font-weight:700;font-size:12px;background:${info.bg};color:${info.color};border:1.5px solid ${info.border}}
@media print{body{padding:16px}}</style></head><body>
<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid ${BRAND.gold};padding-bottom:12px;margin-bottom:16px">
<div style="display:flex;align-items:center;gap:12px"><svg width="44" height="44" viewBox="0 0 38 38" fill="none"><rect width="38" height="38" rx="8" fill="${BRAND.gold}"/><path d="M19 6L28 10.5V17.5C28 23.3 24.1 28.6 19 30C13.9 28.6 10 23.3 10 17.5V10.5L19 6Z" fill="${BRAND.navy}" opacity="0.9"/><path d="M15 18.5L17.5 21L23 15.5" stroke="${BRAND.gold}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div><div style="font-size:9px;text-transform:uppercase;letter-spacing:2px;color:${BRAND.gold};font-weight:700">Evaluación de Riesgo Crediticio</div>
<div style="font-size:20px;font-weight:800;color:${BRAND.navy}">${ev.cliente||'Sin Nombre'}</div>
<div style="font-size:11px;color:#64748b">${ev.negocio||''} · ${ev.giro} · ${fmtFecha(ev.timestamp)}</div></div></div>
<div style="text-align:center"><div style="font-size:36px;font-weight:800;color:${info.color}">${result.scorePct}</div>
<div style="font-size:10px;color:#94a3b8">de 100 pts</div>
<div class="badge">${info.emoji} ${info.nombre}</div></div></div>

<div style="padding:12px 16px;border-radius:8px;background:${dec.c}11;border-left:4px solid ${dec.c};margin-bottom:14px">
<div style="font-size:15px;font-weight:800;color:${dec.c}">${dec.t}</div>
<div style="font-size:12px;color:#64748b;margin-top:3px">${dec.d}</div>
<div style="margin-top:6px;font-size:12px"><strong>Monto solicitado:</strong> ${fmtMoney(ev.montoSolicitado)} · <strong>Monto recomendado:</strong> ${fmtMoney(result.montoRec)}</div>
<div style="font-size:12px;margin-top:2px"><strong>Flujo neto:</strong> ${fmtMoney(ev.flujoNeto)}/día · <strong>Cobertura:</strong> ${ev.cobertura?.toFixed(2)||0}x</div></div>

<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;font-size:12px">
<div style="padding:10px;background:#f8fafc;border-radius:8px"><strong>Promotor:</strong> ${ev.promotor||'—'}</div>
<div style="padding:10px;background:#f8fafc;border-radius:8px"><strong>Estado:</strong> ${ev.estado||'—'} · ${ev.ubicacion||''}</div>
<div style="padding:10px;background:#f8fafc;border-radius:8px"><strong>Tipo cliente:</strong> ${ev.tipoCliente||'—'} · <strong>Destino:</strong> ${ev.destino||'—'}</div>
<div style="padding:10px;background:#f8fafc;border-radius:8px"><strong>Capital:</strong> ${fmtMoney(ev.montoSolicitado)} · <strong>Int+Serv:</strong> ${ev.pctIntServ||20}% · <strong>Total:</strong> ${fmtMoney(ev.totalPagar||0)}</div>
<div style="padding:10px;background:#f8fafc;border-radius:8px"><strong>Cuota:</strong> ${fmtMoney(ev.cuotaCalculada||0)}/${freq==="semanal"?"sem":"día"} × ${ev.numCuotas||24} cuotas</div>
<div style="padding:10px;background:#f8fafc;border-radius:8px"><strong>Cobertura:</strong> ${ev.cobertura?.toFixed(2)||0}x · <strong>Cuota diaria equiv:</strong> ${fmtMoney(ev.cuotaDiaria||0)}</div>
</div>

<h2>Desglose de Puntuación (${result.scoreRaw}/${result.maxPossible} → ${result.scorePct}/100)</h2>
<table><thead><tr><th>Variable</th><th>Pts</th><th>Detalle</th><th style="width:30%">Indicador</th></tr></thead><tbody>${desgloseHTML}</tbody></table>

${result.reglas.length?`<h2>Reglas Duras Activadas</h2><ul style="font-size:12px;padding-left:18px;color:#ef4444">${result.reglas.map(r=>`<li>${r}</li>`).join('')}</ul>`:''}

<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px">
<div><h2>Fortalezas</h2><ul style="font-size:12px;padding-left:18px;color:#22c55e">${result.fortalezas.map(f=>`<li>${f}</li>`).join('')}</ul></div>
<div><h2>Alertas</h2><ul style="font-size:12px;padding-left:18px;color:#f97316">${result.alertas.map(a=>`<li>${a}</li>`).join('')}</ul></div>
</div>

${ev.notas?`<h2>Observaciones</h2><p style="font-size:12px;padding:10px;background:#fffbeb;border-radius:6px;border:1px solid #fde68a;color:#92400e">${ev.notas}</p>`:''}
${ev.justificacion?`<h2>Justificación de Autorización</h2><div style="padding:12px;border:2px solid ${info.color};border-radius:8px;background:${info.bg}"><p style="font-size:12px">${ev.justificacion}</p>${ev.responsableAutoriza?`<p style="font-size:12px;font-weight:600;color:${info.color};margin-top:6px">Autoriza: ${ev.responsableAutoriza}</p>`:''}</div>`:''}

${result.nivel <= 2 ? `<h2>Escalera de Crecimiento Recomendada</h2>
<p style="font-size:11px;color:#64748b;margin-bottom:8px">Cada ciclo = 3 créditos pagados puntualmente · Int+Serv: ${esc[0]?.pctIntServ||20}% · ${esc[0]?.numCuotas||24} cuotas ${freq==="semanal"?"semanales":"diarias"}</p>
<table><thead><tr><th>Ciclo</th><th>Capital</th><th>Inc.</th><th>Int+Serv</th><th>Total</th><th>Cuotas</th><th>Pago/${freq==="semanal"?"sem":"día"}</th>${freq==="semanal"?'<th>Equiv/día</th>':''}</tr></thead><tbody>${escaleraHTML}</tbody></table>`
: `<div style="padding:14px;border-radius:8px;background:${info.bg};border:1.5px solid ${info.border};text-align:center;margin:16px 0">
<div style="font-size:13px;font-weight:700;color:${info.color}">${info.emoji} Crédito de riesgo ${info.nombre.toLowerCase()} — No aplica escalera de crecimiento</div>
<div style="font-size:11px;color:#64748b;margin-top:4px">El cliente debe mejorar su perfil de riesgo antes de acceder a un plan de crecimiento crediticio.</div></div>`}

<h2>Firmas y Responsables</h2>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:10px">
${[["Verificador en Oficina",ev.verificadorOficina],["Verificador en Campo",ev.verificadorCampo]].map(([l,v])=>
`<div style="border:1px solid #e2e8f0;border-radius:8px;padding:12px"><div style="font-size:10px;color:#94a3b8;text-transform:uppercase">${l}</div><div style="font-size:12px;font-weight:600;min-height:16px">${v||''}</div><div style="border-bottom:1px solid #333;margin-top:40px;margin-bottom:4px"></div><div style="font-size:10px;color:#94a3b8;text-align:center">Nombre y Firma</div></div>`).join('')}
</div>
${result.nivel>=3?`<div style="border:1px solid ${info.color};border-radius:8px;padding:12px;margin-top:12px;background:${info.bg}"><div style="font-size:10px;color:${info.color};text-transform:uppercase;font-weight:700">Responsable que Autoriza</div><div style="font-size:12px;font-weight:600">${ev.responsableAutoriza||''}</div><div style="border-bottom:2px solid ${info.color};margin-top:40px;margin-bottom:4px"></div><div style="font-size:10px;color:${info.color};text-align:center;font-weight:600">Nombre, Firma y Puesto</div></div>`:''}

<div style="margin-top:20px;padding-top:8px;border-top:1px solid #e2e8f0;font-size:9px;color:#94a3b8;text-align:center">Evaluación de Riesgo Crediticio · ID: ${ev.id}</div></body></html>`;

  const blob = new Blob([html],{type:'text/html'});
  const url = URL.createObjectURL(blob);
  const win = window.open(url,'_blank');
  if (win) { win.onload=()=>setTimeout(()=>win.print(),500); }
  else { const a=document.createElement('a'); a.href=url; a.download=`Eval_${(ev.cliente||'cliente').replace(/\s+/g,'_')}.html`; document.body.appendChild(a); a.click(); document.body.removeChild(a); }
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}

// ═══════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════
export default function App() {
  const [tab, setTab] = useState("evaluar");
  const [evals, setEvals] = useState([]);
  const [selEv, setSelEv] = useState(null);
  const [toast, setToast] = useState(null);
  const [result, setResult] = useState(null);
  const [searchGiro, setSearchGiro] = useState("");
  const [giroDropOpen, setGiroDropOpen] = useState(false);

  // Close giro dropdown on outside click
  useEffect(() => {
    if (!giroDropOpen) return;
    const handler = (e) => {
      if (!e.target.closest('[data-giro-search]')) setGiroDropOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [giroDropOpen]);

  // Form state
  const [f, setF] = useState({
    cliente:"", negocio:"", promotor:"", fecha:todayISO(), estado:"", ubicacion:"",
    tipoCliente:"", sector:"", giro:"", giroKey:"", giroLibre:"",
    tamano:"", antiguedad:"", empleados:"", tipoLocal:"", inventario:"", zona:"",
    historial:"", formalidad:"", estabilidad:"",
    flujoDiario:"", gastoDiario:"", montoSolicitado:"", cuotaDiaria:"", plazoDias:"",
    frecuenciaPago:"diario", numCuotas:"24", pctIntServ:"20",
    destino:"", referencias:"", verificacion:"", documentacion:"", visita:"",
    notas:"", justificacion:"", verificadorOficina:"", verificadorCampo:"", responsableAutoriza:"",
    montoSolicitadoTexto:"",
    // Evidence checkboxes
    fotoNegocio:false, domicilioOk:false, identidadOk:false, visitaCompleta:false,
  });

  const [docs, setDocs] = useState([]);

  const set = (key, val) => setF(prev => ({...prev, [key]:val}));

  // Auto suggest tamaño
  useEffect(() => {
    if (f.tamano) return;
    const fl = Number(f.flujoDiario||0), emp = Number(f.empleados||0);
    if ((fl>=3500||emp>=4) && f.tipoLocal==="local-establecido" && ["medio","alto"].includes(f.inventario)) set("tamano","grande");
    else if ((fl>=1500||emp>=2) && ["local-pequeno","local-establecido","puesto"].includes(f.tipoLocal)) set("tamano","mediano");
  }, [f.flujoDiario, f.empleados, f.tipoLocal, f.inventario]);

  // Filter giros
  const filteredGiros = useMemo(() => {
    const term = searchGiro.toLowerCase().trim();
    const results = [];
    Object.entries(CATALOGO_GIROS).forEach(([sector, data]) => {
      if (f.sector && f.sector !== sector) return;
      data.subcuentas.forEach(([nombre, score]) => {
        if (!term || (sector+" "+nombre).toLowerCase().includes(term)) {
          results.push({sector, nombre, score, key: sector+"||"+nombre+"||"+score});
        }
      });
    });
    return results;
  }, [searchGiro, f.sector]);

  const selectedGiro = useMemo(() => {
    if (f.giroLibre) return {sector:f.sector||"Personalizado", nombre:f.giroLibre, score:10};
    if (!f.giroKey) return null;
    const p = f.giroKey.split("||");
    return {sector:p[0], nombre:p[1], score:Number(p[2])};
  }, [f.giroKey, f.giroLibre, f.sector]);

  // Computed values
  const flujoNeto = Math.max(Number(f.flujoDiario||0) - Number(f.gastoDiario||0), 0);

  // Auto-calculate cuota from loan parameters
  const montoNum = Number(f.montoSolicitado||0);
  const pctNum = Number(f.pctIntServ||0);
  const cuotasNum = Number(f.numCuotas||1);
  const totalPagar = montoNum > 0 ? Math.round(montoNum * (1 + pctNum/100)) : 0;
  const cargoIntServ = totalPagar - montoNum;
  const cuotaCalculada = (totalPagar > 0 && cuotasNum > 0) ? +(totalPagar / cuotasNum).toFixed(2) : 0;
  const cuotaDiariaEquiv = f.frecuenciaPago === "semanal" ? +(cuotaCalculada / 7).toFixed(2) : cuotaCalculada;

  // Use calculated cuota for cobertura (daily equivalent)
  const cobertura = cuotaDiariaEquiv > 0 ? flujoNeto / cuotaDiariaEquiv : 0;

  // Dynamic escalera
  const escalera = useMemo(() =>
    generarEscalera(montoNum, pctNum, cuotasNum, f.frecuenciaPago),
    [montoNum, pctNum, cuotasNum, f.frecuenciaPago]
  );

  // Live preview
  const liveResult = useMemo(() => {
    return runEvaluation({
      giroObj: selectedGiro, antiguedad: Number(f.antiguedad||0),
      flujoDiario: Number(f.flujoDiario||0), flujoNeto, cobertura,
      referencias: Number(f.referencias||0), verificacion: f.verificacion,
      tamano: f.tamano, historial: f.historial, zona: f.zona,
      formalidad: f.formalidad, visita: f.visita, documentacion: f.documentacion,
      tipoCliente: f.tipoCliente, tipoLocal: f.tipoLocal, destino: f.destino,
      montoSolicitado: Number(f.montoSolicitado||0),
      evidencias: [f.fotoNegocio, f.domicilioOk, f.identidadOk, f.visitaCompleta],
    });
  }, [f, selectedGiro, flujoNeto, cobertura]);

  const needJust = liveResult.nivel >= 3;
  const canEval = selectedGiro && f.flujoDiario && montoNum > 0 && cuotasNum > 0 && f.referencias!=="" && f.verificacion && (!needJust || (f.justificacion && f.responsableAutoriza));

  // localStorage
  useEffect(() => { try { const d=localStorage.getItem("tandaya-integral-v3"); if(d) setEvals(JSON.parse(d)); } catch(e){} }, []);
  const save = useCallback(d => { try { localStorage.setItem("tandaya-integral-v3",JSON.stringify(d)); setToast("ok"); setTimeout(()=>setToast(null),2000); } catch(e){ setToast("err"); } }, []);

  const doEval = () => {
    const evData = {
      id: genId(), timestamp: Date.now(),
      ...f, giro: selectedGiro?.nombre||"", sector: selectedGiro?.sector||"",
      flujoNeto, cobertura,
      cuotaDiaria: cuotaDiariaEquiv, cuotaCalculada, totalPagar, cargoIntServ,
      giroObj: selectedGiro,
      escaleraData: escalera,
    };
    const res = runEvaluation({
      ...evData,
      antiguedad: Number(f.antiguedad||0), flujoDiario: Number(f.flujoDiario||0),
      referencias: Number(f.referencias||0), montoSolicitado: montoNum,
      evidencias: [f.fotoNegocio, f.domicilioOk, f.identidadOk, f.visitaCompleta],
    });
    setResult({ev: evData, res});
  };

  const doSave = () => {
    if (!result) return;
    const saveData = {...result.ev, scorePct: result.res.scorePct, nivel: result.res.nivel, montoRec: result.res.montoRec};
    const n = [saveData, ...evals];
    setEvals(n); save(n);
    setResult(null); setTab("historial");
    resetForm();
  };

  const resetForm = () => {
    setF({cliente:"",negocio:"",promotor:"",fecha:todayISO(),estado:"",ubicacion:"",tipoCliente:"",sector:"",giro:"",giroKey:"",giroLibre:"",tamano:"",antiguedad:"",empleados:"",tipoLocal:"",inventario:"",zona:"",historial:"",formalidad:"",estabilidad:"",flujoDiario:"",gastoDiario:"",montoSolicitado:"",cuotaDiaria:"",plazoDias:"",frecuenciaPago:"diario",numCuotas:"24",pctIntServ:"20",destino:"",referencias:"",verificacion:"",documentacion:"",visita:"",notas:"",justificacion:"",verificadorOficina:"",verificadorCampo:"",responsableAutoriza:"",montoSolicitadoTexto:"",fotoNegocio:false,domicilioOk:false,identidadOk:false,visitaCompleta:false});
    setDocs([]); setSearchGiro(""); setResult(null); setGiroDropOpen(false);
  };

  const doDelete = id => { const n=evals.filter(e=>e.id!==id); setEvals(n); save(n); setSelEv(null); };
  const doExportJSON = () => {
    const blob=new Blob([JSON.stringify(evals,null,2)],{type:'application/json'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='historial-tandaya.json'; a.click();
  };

  // ── Reporte View ──
  function ReporteView({ev, res, onBack, isNew}) {
    const info = res.info; const dec = res.dec;
    return (
      <div style={{animation:"fadeIn 0.4s"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16,flexWrap:"wrap",gap:8}}>
          <button onClick={onBack} style={{background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:13}}>← Volver</button>
          <button onClick={()=>generarReportePDF(ev,res)} style={{padding:"8px 16px",border:`1.5px solid ${BRAND.navy}`,borderRadius:8,background:BRAND.navy+"11",color:BRAND.navy,fontSize:12,fontWeight:600,cursor:"pointer"}}>📄 Descargar PDF</button>
        </div>

        {/* Header */}
        <div style={{background:`linear-gradient(135deg,${BRAND.navy},${BRAND.navyLight})`,borderRadius:16,padding:24,marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:20}}>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <svg width="44" height="44" viewBox="0 0 38 38" fill="none" style={{flexShrink:0}}>
              <rect width="38" height="38" rx="8" fill={BRAND.gold}/>
              <path d="M19 6L28 10.5V17.5C28 23.3 24.1 28.6 19 30C13.9 28.6 10 23.3 10 17.5V10.5L19 6Z" fill={BRAND.navy} opacity="0.9"/>
              <path d="M15 18.5L17.5 21L23 15.5" stroke={BRAND.gold} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div>
              <div style={{fontSize:10,color:BRAND.gold,textTransform:"uppercase",letterSpacing:1.5,fontWeight:700}}>Evaluación de Riesgo Crediticio</div>
              <div style={{fontSize:22,fontWeight:800,color:"#fff",marginTop:4}}>{ev.cliente||"Sin Nombre"}</div>
              <div style={{fontSize:12,color:"#94a3b8",marginTop:2}}>{ev.negocio&&<>{ev.negocio} · </>}{ev.giro} ({ev.sector})</div>
              <div style={{fontSize:11,color:"#64748b",marginTop:2}}>{fmtFecha(ev.timestamp)} · {ev.estado} {ev.ubicacion}</div>
            </div>
          </div>
          <RiskGauge score={res.scorePct} nivel={res.nivel}/>
        </div>

        {/* Decision */}
        <div style={{padding:16,borderRadius:12,marginBottom:16,background:dec.c+"11",borderLeft:`4px solid ${dec.c}`}}>
          <div style={{fontSize:17,fontWeight:800,color:dec.c}}>{dec.t}</div>
          <div style={{fontSize:13,color:"#64748b",marginTop:4}}>{dec.d}</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginTop:8,fontSize:12}}>
            <div><strong>Capital solicitado:</strong> {fmtMoney(ev.montoSolicitado)}</div>
            <div><strong style={{color:BRAND.navy}}>Monto rec: {fmtMoney(res.montoRec)}</strong></div>
            <div><strong>Int+Serv:</strong> {ev.pctIntServ||20}% → Total: {fmtMoney(ev.totalPagar||0)}</div>
            <div><strong>Cuota:</strong> {fmtMoney(ev.cuotaCalculada||0)}/{(ev.frecuenciaPago||"diario")==="semanal"?"sem":"día"} × {ev.numCuotas||24}</div>
            <div><strong>Flujo neto/día:</strong> {fmtMoney(ev.flujoNeto)}</div>
            <div><strong>Cobertura:</strong> {ev.cobertura?.toFixed(2)||0}x</div>
          </div>
        </div>

        {/* Reglas duras */}
        {res.reglas.length>0 && (
          <div style={{padding:14,borderRadius:10,marginBottom:16,background:"#fef2f2",border:"1.5px solid #fca5a5"}}>
            <div style={{fontSize:12,fontWeight:700,color:"#ef4444",marginBottom:6}}>⚡ REGLAS DURAS ACTIVADAS</div>
            {res.reglas.map((r,i) => <div key={i} style={{fontSize:12,color:"#991b1b",marginBottom:3}}>• {r}</div>)}
          </div>
        )}

        {/* Justificación */}
        {res.nivel>=3 && ev.justificacion && (
          <div style={{padding:14,borderRadius:10,marginBottom:16,background:info.bg,border:`2px solid ${info.border}`}}>
            <div style={{fontSize:11,fontWeight:700,color:info.color,textTransform:"uppercase",marginBottom:6}}>{info.emoji} Justificación de Autorización</div>
            <div style={{fontSize:13,color:"#334155",whiteSpace:"pre-wrap"}}>{ev.justificacion}</div>
            {ev.responsableAutoriza && <div style={{fontSize:12,color:info.color,marginTop:6,fontWeight:600}}>Autoriza: {ev.responsableAutoriza}</div>}
          </div>
        )}

        {/* Grid: Desglose + Info */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
          <div style={{background:"#f8fafc",borderRadius:12,padding:16}}>
            <h4 style={{fontSize:13,fontWeight:700,color:BRAND.navy,marginBottom:12}}>Desglose ({res.scoreRaw}/{res.maxPossible} → {res.scorePct}/100)</h4>
            {res.desglose.map((d,i) => <ScoreBar key={i} label={d.label} pts={d.pts} max={d.max}/>)}
          </div>
          <div>
            <div style={{background:"#f0fdf4",borderRadius:12,padding:14,marginBottom:10}}>
              <h4 style={{fontSize:12,fontWeight:700,color:"#22c55e",marginBottom:8}}>✅ Fortalezas</h4>
              {res.fortalezas.map((f,i)=><div key={i} style={{fontSize:12,color:"#166534",marginBottom:3}}>• {f}</div>)}
            </div>
            <div style={{background:"#fff7ed",borderRadius:12,padding:14}}>
              <h4 style={{fontSize:12,fontWeight:700,color:"#f97316",marginBottom:8}}>⚠️ Alertas</h4>
              {res.alertas.map((a,i)=><div key={i} style={{fontSize:12,color:"#9a3412",marginBottom:3}}>• {a}</div>)}
            </div>
          </div>
        </div>

        {/* Escalera - Solo para créditos aprobados (nivel 1-2) */}
        {res.nivel <= 2 ? (()=>{
          const esc = ev.escaleraData || generarEscalera(Number(ev.montoSolicitado||0), Number(ev.pctIntServ||20), Number(ev.numCuotas||24), ev.frecuenciaPago||"diario");
          const freq = ev.frecuenciaPago || "diario";
          return esc.length > 0 ? (
          <div style={{background:"#f8fafc",borderRadius:12,padding:16,marginBottom:16}}>
            <h4 style={{fontSize:13,fontWeight:700,color:BRAND.navy,marginBottom:4}}>📈 Escalera de Crecimiento Recomendada</h4>
            <p style={{fontSize:11,color:"#64748b",marginBottom:10}}>Cada ciclo = 3 créditos pagados puntualmente · Int+Serv: {esc[0]?.pctIntServ||20}% · {esc[0]?.numCuotas||24} cuotas {freq==="semanal"?"semanales":"diarias"}</p>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                <thead><tr style={{borderBottom:"2px solid #e2e8f0"}}>
                  {["Ciclo","Capital","Inc.","Int+Serv","Total",`Pago/${freq==="semanal"?"sem":"día"}`,...(freq==="semanal"?["Equiv/día"]:[])].map(h=>
                    <th key={h} style={{padding:"6px 8px",textAlign:"left",color:"#64748b",fontSize:10,textTransform:"uppercase"}}>{h}</th>)}
                </tr></thead>
                <tbody>{esc.map((e,i)=><tr key={e.ciclo} style={{borderBottom:"1px solid #f1f5f9",background:i===0?BRAND.gold+"11":"transparent"}}>
                  <td style={{padding:"6px 8px",fontWeight:600}}>Ciclo {e.ciclo}</td>
                  <td style={{padding:"6px 8px",fontWeight:700,color:BRAND.navy}}>{fmtMoney(e.capital)}</td>
                  <td style={{padding:"6px 8px",color:e.inc?"#22c55e":"#94a3b8"}}>{e.inc?"+"+Math.round(e.inc*100)+"%":"Base"}</td>
                  <td style={{padding:"6px 8px",color:"#b45309"}}>{fmtMoney(e.cargoIntServ)}</td>
                  <td style={{padding:"6px 8px",fontWeight:600}}>{fmtMoney(e.totalPagar)}</td>
                  <td style={{padding:"6px 8px",fontWeight:700,color:"#22c55e"}}>{fmtMoney(e.pagoPorCuota)}</td>
                  {freq==="semanal" && <td style={{padding:"6px 8px",color:"#64748b"}}>{fmtMoney(e.pagoDiarioEquiv)}/día</td>}
                </tr>)}</tbody>
              </table>
            </div>
          </div>) : null;
        })() : (
          <div style={{padding:14,borderRadius:12,marginBottom:16,background:res.info.bg,border:`1.5px solid ${res.info.border}`,textAlign:"center"}}>
            <div style={{fontSize:13,fontWeight:700,color:res.info.color}}>{res.info.emoji} Crédito de riesgo {res.info.nombre.toLowerCase()} — No aplica escalera de crecimiento</div>
            <div style={{fontSize:11,color:"#64748b",marginTop:4}}>El cliente debe mejorar su perfil de riesgo antes de acceder a un plan de crecimiento crediticio.</div>
          </div>
        )}

        {/* Firmas */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
          {[["Verificador Oficina",ev.verificadorOficina],["Verificador Campo",ev.verificadorCampo]].map(([l,v],i)=>
            <div key={i} style={{padding:12,border:"1px solid #e2e8f0",borderRadius:8}}>
              <div style={{fontSize:10,color:"#94a3b8",textTransform:"uppercase"}}>{l}</div>
              <div style={{fontSize:13,fontWeight:600,color:BRAND.navy}}>{v||"—"}</div>
            </div>
          )}
        </div>

        {ev.notas && <div style={{padding:12,background:"#fffbeb",borderRadius:8,border:"1px solid #fde68a",fontSize:12,color:"#92400e",marginBottom:16}}><strong>Notas:</strong> {ev.notas}</div>}

        {isNew && (
          <div style={{display:"flex",gap:12,marginTop:16}}>
            <button onClick={doSave} style={{flex:1,padding:14,border:"none",borderRadius:10,background:`linear-gradient(135deg,${BRAND.navy},${BRAND.navyLight})`,color:BRAND.gold,fontSize:14,fontWeight:700,cursor:"pointer"}}>💾 Guardar en Historial</button>
            <button onClick={()=>generarReportePDF(ev,res)} style={{padding:"14px 20px",border:`1.5px solid ${BRAND.navy}`,borderRadius:10,background:"#fff",color:BRAND.navy,fontSize:14,fontWeight:600,cursor:"pointer"}}>📄 PDF</button>
            <button onClick={()=>setResult(null)} style={{padding:"14px 20px",border:"1.5px solid #e2e8f0",borderRadius:10,background:"#fff",color:"#64748b",fontSize:14,fontWeight:600,cursor:"pointer"}}>✏️ Editar</button>
          </div>
        )}
        {!isNew && <button onClick={()=>doDelete(ev.id)} style={{marginTop:12,padding:"10px 20px",border:"1.5px solid #fca5a5",borderRadius:8,background:"#fef2f2",color:"#ef4444",fontSize:12,fontWeight:600,cursor:"pointer"}}>Eliminar</button>}
      </div>
    );
  }

  // ═══════════ RENDER ═══════════
  return (
    <div style={{minHeight:"100vh",background:"#f4f7fb",fontFamily:"'DM Sans',system-ui,-apple-system,sans-serif"}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800&display=swap" rel="stylesheet"/>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        select:focus,input:focus,textarea:focus{border-color:${BRAND.navy}!important;box-shadow:0 0 0 3px ${BRAND.navy}22!important}
        *{box-sizing:border-box;margin:0}
        ::-webkit-scrollbar{width:6px;height:6px}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:3px}`}</style>

      {/* HEADER */}
      <div style={{background:`linear-gradient(135deg,${BRAND.navy},${BRAND.navyDark})`,padding:"14px 24px",borderBottom:`3px solid ${BRAND.gold}`}}>
        <div style={{maxWidth:1200,margin:"0 auto",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
              <rect width="38" height="38" rx="8" fill={BRAND.gold}/>
              <path d="M19 6L28 10.5V17.5C28 23.3 24.1 28.6 19 30C13.9 28.6 10 23.3 10 17.5V10.5L19 6Z" fill={BRAND.navy} opacity="0.9"/>
              <path d="M15 18.5L17.5 21L23 15.5" stroke={BRAND.gold} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div>
              <div style={{fontSize:18,fontWeight:800,color:"#fff"}}>Evaluación de Riesgo Crediticio</div>
            </div>
          </div>
          <div style={{display:"flex",gap:2,background:"rgba(0,0,0,0.3)",borderRadius:10,padding:3}}>
            {[{id:"evaluar",l:"📋 Evaluar"},{id:"historial",l:`📊 Historial (${evals.length})`},{id:"matriz",l:"🗂️ Matriz"}].map(t =>
              <button key={t.id} onClick={()=>{setTab(t.id);setSelEv(null);setResult(null)}}
                style={{padding:"8px 14px",border:"none",borderRadius:8,cursor:"pointer",fontSize:12,fontWeight:600,
                  background:tab===t.id?BRAND.gold:"transparent",color:tab===t.id?BRAND.navy:"#94a3b8",fontFamily:"inherit"}}>
                {t.l}
              </button>
            )}
          </div>
        </div>
      </div>

      {toast && <div style={{position:"fixed",top:12,right:12,padding:"8px 16px",borderRadius:8,background:toast==="ok"?"#22c55e":"#ef4444",color:"#fff",fontSize:12,fontWeight:600,zIndex:100,animation:"fadeIn 0.3s"}}>{toast==="ok"?"✓ Guardado":"Error"}</div>}

      <div style={{maxWidth:1200,margin:"0 auto",padding:"20px 24px"}}>

        {/* ══════ TAB: EVALUAR ══════ */}
        {tab==="evaluar" && !result && (
          <div style={{animation:"fadeIn 0.4s",display:"grid",gridTemplateColumns:"1fr 340px",gap:20}}>
            {/* LEFT: FORM */}
            <div style={{display:"flex",flexDirection:"column",gap:16}}>

              {/* 1. Datos Generales */}
              <div style={{background:"#fff",borderRadius:14,padding:20,border:"1px solid #e2e8f0"}}>
                <SectionTitle num="1">Datos del Solicitante</SectionTitle>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <Input label="Nombre del cliente" value={f.cliente} onChange={v=>set("cliente",v)} placeholder="Nombre completo" required/>
                  <Input label="Nombre del negocio" value={f.negocio} onChange={v=>set("negocio",v)} placeholder="Ej: Abarrotes Lupita"/>
                  <Input label="Promotor / evaluador" value={f.promotor} onChange={v=>set("promotor",v)} placeholder="Nombre del promotor"/>
                  <Input label="Fecha" value={f.fecha} onChange={v=>set("fecha",v)} type="date"/>
                  <Select label="Estado" value={f.estado} onChange={v=>set("estado",v)} options={ESTADOS}/>
                  <Input label="Municipio / colonia / zona" value={f.ubicacion} onChange={v=>set("ubicacion",v)} placeholder="Ubicación"/>
                  <Select label="Tipo de cliente" value={f.tipoCliente} onChange={v=>set("tipoCliente",v)}
                    options={[{value:"nuevo",label:"Nuevo"},{value:"renovacion",label:"Renovación"},{value:"recurrente",label:"Recurrente"}]}/>
                  <Select label="Destino del crédito" value={f.destino} onChange={v=>set("destino",v)}
                    options={[{value:"inventario",label:"Inventario"},{value:"capital",label:"Capital de trabajo"},{value:"herramienta",label:"Herramienta / activo"},{value:"emergencia",label:"Emergencia"},{value:"pago-deuda",label:"Pago de deuda"},{value:"consumo",label:"Consumo personal"}]}/>
                </div>
              </div>

              {/* 2. Giro */}
              <div style={{background:"#fff",borderRadius:14,padding:20,border:"1px solid #e2e8f0"}}>
                <SectionTitle num="2">Giro del Negocio</SectionTitle>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <Select label="Sector (opcional, filtra giros)" value={f.sector} onChange={v=>{set("sector",v);set("giroKey","");setSearchGiro("")}}
                    options={Object.keys(CATALOGO_GIROS)}/>
                  <div>{/* spacer */}</div>

                  {/* Buscador de giro con resultados en vivo */}
                  <div style={{gridColumn:"1/-1",position:"relative"}} data-giro-search="true">
                    <label style={LS}>Buscar y seleccionar giro <span style={{color:"#ef4444"}}>*</span></label>
                    <input style={{...IS, borderColor: searchGiro && filteredGiros.length > 0 ? BRAND.gold : "#e2e8f0"}}
                      value={searchGiro}
                      onChange={e=>{setSearchGiro(e.target.value); setGiroDropOpen(true); if(e.target.value==="") set("giroKey","")}}
                      onFocus={()=>{if(searchGiro) setGiroDropOpen(true)}}
                      placeholder="Escribe para buscar: abarrotes, comida, taller, estética..."
                    />
                    {/* Chip del giro seleccionado */}
                    {selectedGiro && !searchGiro && (
                      <div style={{position:"absolute",top:28,right:8,display:"flex",alignItems:"center",gap:6}}>
                        <span style={{padding:"4px 10px",borderRadius:12,fontSize:11,fontWeight:600,
                          background:NIVELES[CATALOGO_GIROS[selectedGiro.sector]?.riesgoBase||3]?.bg||"#f8fafc",
                          color:NIVELES[CATALOGO_GIROS[selectedGiro.sector]?.riesgoBase||3]?.color||"#64748b",
                          border:`1px solid ${NIVELES[CATALOGO_GIROS[selectedGiro.sector]?.riesgoBase||3]?.border||"#e2e8f0"}`}}>
                          {selectedGiro.nombre} · {selectedGiro.score}pts
                        </span>
                        <button onClick={()=>{set("giroKey","");set("giroLibre","");setSearchGiro("")}} style={{background:"none",border:"none",color:"#94a3b8",cursor:"pointer",fontSize:16,padding:0}}>×</button>
                      </div>
                    )}

                    {/* Dropdown de resultados */}
                    {giroDropOpen && searchGiro.length > 0 && (
                      <div style={{position:"absolute",top:"100%",left:0,right:0,zIndex:50,marginTop:4,
                        background:"#fff",border:"1.5px solid #e2e8f0",borderRadius:10,boxShadow:"0 10px 30px rgba(0,0,0,0.12)",
                        maxHeight:280,overflowY:"auto"}}>
                        {filteredGiros.length === 0 ? (
                          <div style={{padding:14,textAlign:"center",color:"#94a3b8",fontSize:12}}>
                            No se encontraron giros. Usa el campo de giro personalizado abajo.
                          </div>
                        ) : (
                          filteredGiros.slice(0, 20).map(g => {
                            const rBase = CATALOGO_GIROS[g.sector]?.riesgoBase || 3;
                            const info = NIVELES[rBase];
                            const isSelected = f.giroKey === g.key;
                            return (
                              <div key={g.key}
                                onClick={()=>{set("giroKey",g.key);set("giroLibre","");setSearchGiro("");setGiroDropOpen(false)}}
                                style={{padding:"10px 14px",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",
                                  borderBottom:"1px solid #f1f5f9",
                                  background:isSelected?info.bg:"transparent",
                                  transition:"background 0.15s"}}
                                onMouseEnter={e=>e.currentTarget.style.background=info.bg}
                                onMouseLeave={e=>{if(!isSelected)e.currentTarget.style.background="transparent"}}>
                                <div>
                                  <div style={{fontSize:13,fontWeight:600,color:BRAND.navy}}>{g.nombre}</div>
                                  <div style={{fontSize:11,color:"#94a3b8"}}>{g.sector}</div>
                                </div>
                                <div style={{display:"flex",alignItems:"center",gap:6}}>
                                  <span style={{fontSize:12,fontWeight:700,color:info.color}}>{g.score}pts</span>
                                  <span style={{padding:"2px 6px",borderRadius:6,fontSize:9,fontWeight:700,background:info.color,color:"#fff"}}>N{rBase}</span>
                                </div>
                              </div>
                            );
                          })
                        )}
                        {filteredGiros.length > 20 && (
                          <div style={{padding:8,textAlign:"center",fontSize:11,color:"#94a3b8"}}>
                            +{filteredGiros.length - 20} más — sigue escribiendo para filtrar
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <Input label="Giro personalizado (si no está en lista)" value={f.giroLibre} onChange={v=>{set("giroLibre",v);set("giroKey","");setSearchGiro("")}} placeholder="Escribir giro libre" style={{gridColumn:"1/-1"}}/>
                </div>

                {/* Resumen del giro seleccionado */}
                {selectedGiro && (
                  <div style={{marginTop:10,padding:"10px 14px",borderRadius:8,display:"flex",justifyContent:"space-between",alignItems:"center",
                    background:NIVELES[CATALOGO_GIROS[selectedGiro.sector]?.riesgoBase||3]?.bg||"#f8fafc",
                    border:`1.5px solid ${NIVELES[CATALOGO_GIROS[selectedGiro.sector]?.riesgoBase||3]?.border||"#e2e8f0"}`}}>
                    <div>
                      <div style={{fontSize:13,fontWeight:700,color:BRAND.navy}}>{selectedGiro.nombre}</div>
                      <div style={{fontSize:11,color:"#64748b"}}>Sector: {selectedGiro.sector}</div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:18,fontWeight:800,color:NIVELES[CATALOGO_GIROS[selectedGiro.sector]?.riesgoBase||3]?.color||"#64748b"}}>{selectedGiro.score} pts</div>
                      <div style={{fontSize:10,color:"#94a3b8"}}>Riesgo base: Nivel {CATALOGO_GIROS[selectedGiro.sector]?.riesgoBase||"?"}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Negocio */}
              <div style={{background:"#fff",borderRadius:14,padding:20,border:"1px solid #e2e8f0"}}>
                <SectionTitle num="3">Datos del Negocio</SectionTitle>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
                  <Select label="Tamaño" value={f.tamano} onChange={v=>set("tamano",v)}
                    options={[{value:"pequeno",label:"Pequeño"},{value:"mediano",label:"Mediano"},{value:"grande",label:"Grande"}]}/>
                  <Input label="Antigüedad (años)" value={f.antiguedad} onChange={v=>set("antiguedad",v)} type="number" min="0" step="0.1" required/>
                  <Input label="Personas operando" value={f.empleados} onChange={v=>set("empleados",v)} type="number" min="0" step="1"/>
                  <Select label="Tipo de local" value={f.tipoLocal} onChange={v=>set("tipoLocal",v)}
                    options={[{value:"casa",label:"Desde casa"},{value:"puesto",label:"Puesto fijo"},{value:"ambulante",label:"Ambulante"},{value:"local-pequeno",label:"Local pequeño"},{value:"local-establecido",label:"Local establecido"}]}/>
                  <Select label="Inventario visible" value={f.inventario} onChange={v=>set("inventario",v)}
                    options={[{value:"bajo",label:"Bajo"},{value:"medio",label:"Medio"},{value:"alto",label:"Alto"}]}/>
                  <Select label="Zona" value={f.zona} onChange={v=>set("zona",v)}
                    options={[{value:"comercial",label:"Comercial"},{value:"mixta",label:"Mixta"},{value:"residencial",label:"Residencial"},{value:"rural",label:"Rural"},{value:"alta-precaucion",label:"Alta precaución"}]}/>
                  <Select label="Historial interno" value={f.historial} onChange={v=>set("historial",v)}
                    options={[{value:"nuevo",label:"Cliente nuevo"},{value:"bueno",label:"Buen historial"},{value:"regular",label:"Historial regular"},{value:"malo",label:"Mala experiencia / mora"}]}/>
                  <Select label="Formalidad" value={f.formalidad} onChange={v=>set("formalidad",v)}
                    options={[{value:"alta",label:"Alta"},{value:"media",label:"Media"},{value:"baja",label:"Baja"}]}/>
                  <Select label="Documentación" value={f.documentacion} onChange={v=>set("documentacion",v)}
                    options={[{value:"completa",label:"Completa"},{value:"media",label:"Parcial"},{value:"baja",label:"Limitada"}]}/>
                </div>
                <div style={{marginTop:12}}>
                  <label style={LS}>Observaciones del negocio</label>
                  <textarea style={{...IS,resize:"vertical",minHeight:60}} value={f.estabilidad} onChange={e=>set("estabilidad",e.target.value)} placeholder="Notas sobre estabilidad, infraestructura, etc."/>
                </div>
              </div>

              {/* 4. Flujo y Crédito + Calculadora */}
              <div style={{background:"#fff",borderRadius:14,padding:20,border:"1px solid #e2e8f0"}}>
                <SectionTitle num="4">Flujo del Negocio</SectionTitle>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
                  <Input label="Flujo diario ($)" value={f.flujoDiario} onChange={v=>set("flujoDiario",v)} type="number" min="0" step="0.01" required/>
                  <Input label="Gasto operativo diario ($)" value={f.gastoDiario} onChange={v=>set("gastoDiario",v)} type="number" min="0" step="0.01"/>
                  <div style={{padding:12,background:"#f0fdf4",borderRadius:8,display:"flex",flexDirection:"column",justifyContent:"center"}}>
                    <div style={{fontSize:10,color:"#64748b",textTransform:"uppercase"}}>Flujo Neto / día</div>
                    <div style={{fontSize:18,fontWeight:800,color:flujoNeto>=1500?"#22c55e":flujoNeto>=500?"#eab308":"#ef4444"}}>{fmtMoney(flujoNeto)}</div>
                  </div>
                </div>
              </div>

              {/* 4b. Calculadora de Préstamo */}
              <div style={{background:`linear-gradient(135deg, ${BRAND.goldBg}, #fff)`,borderRadius:14,padding:20,border:`1.5px solid ${BRAND.gold}`}}>
                <SectionTitle num="💰">Calculadora de Préstamo</SectionTitle>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:12}}>
                  <Input label="Capital solicitado ($)" value={f.montoSolicitado} onChange={v=>set("montoSolicitado",v)} type="number" min="0" step="100" required/>
                  <Input label="% Intereses + Servicios" value={f.pctIntServ} onChange={v=>set("pctIntServ",v)} type="number" min="0" step="0.5" required/>
                  <Input label="Número de cuotas" value={f.numCuotas} onChange={v=>set("numCuotas",v)} type="number" min="1" step="1" required/>
                  <Select label="Frecuencia de pago" value={f.frecuenciaPago} onChange={v=>set("frecuenciaPago",v)}
                    options={[{value:"diario",label:"Diario"},{value:"semanal",label:"Semanal"}]}/>
                </div>

                {/* Resultado del cálculo */}
                {montoNum > 0 && (
                  <div style={{marginTop:14,padding:16,background:"#fff",borderRadius:12,border:"1px solid #e2e8f0"}}>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10}}>
                      <div style={{textAlign:"center",padding:10,background:BRAND.navy+"08",borderRadius:8}}>
                        <div style={{fontSize:10,color:"#64748b",textTransform:"uppercase",marginBottom:4}}>Capital</div>
                        <div style={{fontSize:16,fontWeight:800,color:BRAND.navy}}>{fmtMoney(montoNum)}</div>
                      </div>
                      <div style={{textAlign:"center",padding:10,background:"#fef3c7",borderRadius:8}}>
                        <div style={{fontSize:10,color:"#92400e",textTransform:"uppercase",marginBottom:4}}>Int+Serv ({pctNum}%)</div>
                        <div style={{fontSize:16,fontWeight:800,color:"#b45309"}}>{fmtMoney(cargoIntServ)}</div>
                      </div>
                      <div style={{textAlign:"center",padding:10,background:"#dbeafe",borderRadius:8}}>
                        <div style={{fontSize:10,color:"#1e40af",textTransform:"uppercase",marginBottom:4}}>Total a pagar</div>
                        <div style={{fontSize:16,fontWeight:800,color:"#1e40af"}}>{fmtMoney(totalPagar)}</div>
                      </div>
                      <div style={{textAlign:"center",padding:10,background:"#f0fdf4",borderRadius:8}}>
                        <div style={{fontSize:10,color:"#166534",textTransform:"uppercase",marginBottom:4}}>Pago / {f.frecuenciaPago==="semanal"?"semana":"día"}</div>
                        <div style={{fontSize:20,fontWeight:800,color:"#22c55e"}}>{fmtMoney(cuotaCalculada)}</div>
                      </div>
                      {f.frecuenciaPago==="semanal" && (
                        <div style={{textAlign:"center",padding:10,background:"#f0fdf4",borderRadius:8}}>
                          <div style={{fontSize:10,color:"#166534",textTransform:"uppercase",marginBottom:4}}>Equiv. diario</div>
                          <div style={{fontSize:16,fontWeight:800,color:"#22c55e"}}>{fmtMoney(cuotaDiariaEquiv)}</div>
                        </div>
                      )}
                      <div style={{textAlign:"center",padding:10,background:cobertura>=2?"#f0fdf4":cobertura>=1.5?"#fefce8":"#fef2f2",borderRadius:8}}>
                        <div style={{fontSize:10,color:"#64748b",textTransform:"uppercase",marginBottom:4}}>Cobertura</div>
                        <div style={{fontSize:20,fontWeight:800,color:cobertura>=2?"#22c55e":cobertura>=1.5?"#eab308":"#ef4444"}}>{cobertura.toFixed(2)}x</div>
                      </div>
                    </div>

                    <div style={{marginTop:10,padding:8,borderRadius:6,background:"#f8fafc",fontSize:11,color:"#64748b",textAlign:"center"}}>
                      {fmtMoney(montoNum)} × (1 + {pctNum}%) = {fmtMoney(totalPagar)} ÷ {cuotasNum} cuotas = <strong style={{color:BRAND.navy}}>{fmtMoney(cuotaCalculada)}/{f.frecuenciaPago==="semanal"?"sem":"día"}</strong>
                    </div>
                  </div>
                )}

                {/* Escalera de Crecimiento Dinámica - Solo si riesgo Bajo o Medio */}
                {escalera.length > 0 && liveResult.nivel <= 2 && (
                  <div style={{marginTop:16}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                      <h4 style={{fontSize:13,fontWeight:700,color:BRAND.navy,margin:0}}>📈 Escalera de Crecimiento Recomendada</h4>
                      <span style={{fontSize:10,color:"#94a3b8"}}>Cada ciclo = 3 créditos pagados puntualmente</span>
                    </div>
                    <div style={{overflowX:"auto"}}>
                      <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                        <thead><tr style={{borderBottom:`2px solid ${BRAND.gold}`}}>
                          {["Ciclo","Capital","Inc.","Int+Serv","Total","Cuotas",`Pago/${f.frecuenciaPago==="semanal"?"sem":"día"}`,...(f.frecuenciaPago==="semanal"?["Equiv/día"]:[])].map(h=>
                            <th key={h} style={{padding:"6px 8px",textAlign:"left",color:"#64748b",fontSize:10,textTransform:"uppercase",fontWeight:700}}>{h}</th>)}
                        </tr></thead>
                        <tbody>{escalera.map((e,i) => (
                          <tr key={e.ciclo} style={{borderBottom:"1px solid #f1f5f9",background:i===0?BRAND.gold+"11":"transparent"}}>
                            <td style={{padding:"8px",fontWeight:700}}>
                              <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:22,height:22,borderRadius:"50%",background:i===0?BRAND.navy:BRAND.navy+"22",color:i===0?"#fff":BRAND.navy,fontSize:11,fontWeight:700,marginRight:6}}>{e.ciclo}</span>
                              {i===0?"Inicial":"Ciclo "+e.ciclo}
                            </td>
                            <td style={{padding:"8px",fontWeight:700,color:BRAND.navy}}>{fmtMoney(e.capital)}</td>
                            <td style={{padding:"8px",color:e.inc?"#22c55e":"#94a3b8"}}>{e.inc?"+"+Math.round(e.inc*100)+"%":"Base"}</td>
                            <td style={{padding:"8px",color:"#b45309"}}>{fmtMoney(e.cargoIntServ)} <span style={{fontSize:10,color:"#94a3b8"}}>({e.pctIntServ}%)</span></td>
                            <td style={{padding:"8px",fontWeight:600}}>{fmtMoney(e.totalPagar)}</td>
                            <td style={{padding:"8px"}}>{e.numCuotas} {e.frecuencia==="semanal"?"sem":"días"}</td>
                            <td style={{padding:"8px",fontWeight:700,color:"#22c55e"}}>{fmtMoney(e.pagoPorCuota)}</td>
                            {f.frecuenciaPago==="semanal" && <td style={{padding:"8px",color:"#64748b"}}>{fmtMoney(e.pagoDiarioEquiv)}/día</td>}
                          </tr>
                        ))}</tbody>
                      </table>
                    </div>
                  </div>
                )}
                {escalera.length > 0 && liveResult.nivel >= 3 && (
                  <div style={{marginTop:14,padding:12,borderRadius:10,background:NIVELES[liveResult.nivel].bg,border:`1.5px solid ${NIVELES[liveResult.nivel].border}`,textAlign:"center"}}>
                    <div style={{fontSize:12,fontWeight:700,color:NIVELES[liveResult.nivel].color}}>{NIVELES[liveResult.nivel].emoji} Riesgo {NIVELES[liveResult.nivel].nombre} — No aplica escalera de crecimiento</div>
                    <div style={{fontSize:11,color:"#64748b",marginTop:3}}>El perfil de riesgo debe mejorar para acceder a un plan de crecimiento.</div>
                  </div>
                )}
              </div>

              {/* 5. Validación */}
              <div style={{background:"#fff",borderRadius:14,padding:20,border:"1px solid #e2e8f0"}}>
                <SectionTitle num="5">Validación y Verificación</SectionTitle>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <Select label="Referencias confirmadas" value={f.referencias} onChange={v=>set("referencias",v)} required
                    options={[{value:"0",label:"0"},{value:"1",label:"1"},{value:"2",label:"2"},{value:"3",label:"3 o más"}]}/>
                  <Select label="Verificación" value={f.verificacion} onChange={v=>set("verificacion",v)} required
                    options={[{value:"correcta",label:"Correcta"},{value:"parcial",label:"Parcial"},{value:"incorrecta",label:"Incorrecta / no localizable"}]}/>
                  <Select label="Visita al negocio" value={f.visita} onChange={v=>set("visita",v)}
                    options={[{value:"si",label:"Sí"},{value:"no",label:"No"}]}/>
                </div>
                <div style={{marginTop:12}}>
                  <label style={LS}>Controles de evidencia</label>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                    <Checkbox label="📷 Foto del negocio" checked={f.fotoNegocio} onChange={v=>set("fotoNegocio",v)}/>
                    <Checkbox label="🏠 Domicilio verificado" checked={f.domicilioOk} onChange={v=>set("domicilioOk",v)}/>
                    <Checkbox label="🪪 Identidad revisada" checked={f.identidadOk} onChange={v=>set("identidadOk",v)}/>
                    <Checkbox label="✅ Visita completa" checked={f.visitaCompleta} onChange={v=>set("visitaCompleta",v)}/>
                  </div>
                </div>
              </div>

              {/* 6. Firmas */}
              <div style={{background:"#fff",borderRadius:14,padding:20,border:"1px solid #e2e8f0"}}>
                <SectionTitle num="6">Firmas y Autorización</SectionTitle>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <Input label="Verificador en oficina" value={f.verificadorOficina} onChange={v=>set("verificadorOficina",v)} placeholder="Nombre completo"/>
                  <Input label="Verificador en campo" value={f.verificadorCampo} onChange={v=>set("verificadorCampo",v)} placeholder="Nombre completo"/>
                </div>
                {needJust && (
                  <div style={{marginTop:14,padding:14,borderRadius:10,background:NIVELES[liveResult.nivel].bg,border:`2px solid ${NIVELES[liveResult.nivel].border}`}}>
                    <label style={{...LS,color:NIVELES[liveResult.nivel].color}}>{NIVELES[liveResult.nivel].emoji} Justificación obligatoria — Riesgo {NIVELES[liveResult.nivel].nombre}</label>
                    <textarea style={{...IS,resize:"vertical",minHeight:70,borderColor:NIVELES[liveResult.nivel].border}} value={f.justificacion} onChange={e=>set("justificacion",e.target.value)} placeholder="Motivos por los cuales se recomienda aprobar..."/>
                    <div style={{marginTop:10}}>
                      <label style={{...LS,color:NIVELES[liveResult.nivel].color}}>Responsable que autoriza *</label>
                      <input style={{...IS,borderColor:NIVELES[liveResult.nivel].border}} value={f.responsableAutoriza} onChange={e=>set("responsableAutoriza",e.target.value)} placeholder="Nombre y puesto"/>
                    </div>
                  </div>
                )}
              </div>

              {/* 7. Notas */}
              <div style={{background:"#fff",borderRadius:14,padding:20,border:"1px solid #e2e8f0"}}>
                <SectionTitle num="7">Observaciones Generales</SectionTitle>
                <textarea style={{...IS,resize:"vertical",minHeight:60}} value={f.notas} onChange={e=>set("notas",e.target.value)} placeholder="Observaciones adicionales..."/>
              </div>

              {/* EVALUAR BUTTON */}
              <button onClick={doEval} disabled={!canEval}
                style={{width:"100%",padding:16,border:"none",borderRadius:12,
                  background:canEval?`linear-gradient(135deg,${BRAND.navy},${BRAND.navyLight})`:"#e2e8f0",
                  color:canEval?BRAND.gold:"#94a3b8",fontSize:16,fontWeight:800,cursor:canEval?"pointer":"not-allowed",
                  letterSpacing:0.5}}>
                🔍 Evaluar Riesgo Crediticio
              </button>
            </div>

            {/* RIGHT: PREVIEW */}
            <div>
              <div style={{background:"#fff",borderRadius:14,padding:18,border:"1px solid #e2e8f0",position:"sticky",top:16}}>
                <h3 style={{fontSize:12,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:1,marginBottom:14,textAlign:"center"}}>Vista Previa en Tiempo Real</h3>
                <RiskGauge score={liveResult.scorePct} nivel={liveResult.nivel}/>

                <div style={{marginTop:14}}>
                  {liveResult.desglose.map((d,i) => <ScoreBar key={i} label={d.label} pts={d.pts} max={d.max}/>)}
                </div>

                <div style={{marginTop:12,padding:10,borderRadius:8,textAlign:"center",background:liveResult.dec.c+"11",borderLeft:`3px solid ${liveResult.dec.c}`}}>
                  <div style={{fontSize:13,fontWeight:700,color:liveResult.dec.c}}>{liveResult.dec.t}</div>
                  <div style={{fontSize:11,color:"#64748b",marginTop:3}}>Monto rec: {fmtMoney(liveResult.montoRec)}</div>
                </div>

                {montoNum > 0 && cuotaCalculada > 0 && (
                  <div style={{marginTop:10,padding:10,background:BRAND.goldBg,borderRadius:8,border:`1px solid ${BRAND.gold}44`}}>
                    <div style={{fontSize:10,color:"#92400e",textTransform:"uppercase",fontWeight:700,marginBottom:4}}>💰 Préstamo</div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:4,fontSize:11}}>
                      <div>Capital: <strong>{fmtMoney(montoNum)}</strong></div>
                      <div>Int+Serv: <strong>{pctNum}%</strong></div>
                      <div>Total: <strong>{fmtMoney(totalPagar)}</strong></div>
                      <div>Cuota: <strong style={{color:"#22c55e"}}>{fmtMoney(cuotaCalculada)}/{f.frecuenciaPago==="semanal"?"sem":"día"}</strong></div>
                    </div>
                  </div>
                )}

                {flujoNeto>0 && (
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginTop:10}}>
                    <div style={{padding:8,background:"#f8fafc",borderRadius:6,textAlign:"center"}}>
                      <div style={{fontSize:10,color:"#94a3b8"}}>Flujo Neto</div>
                      <div style={{fontSize:14,fontWeight:700,color:BRAND.navy}}>{fmtMoney(flujoNeto)}</div>
                    </div>
                    <div style={{padding:8,background:"#f8fafc",borderRadius:6,textAlign:"center"}}>
                      <div style={{fontSize:10,color:"#94a3b8"}}>Cobertura</div>
                      <div style={{fontSize:14,fontWeight:700,color:cobertura>=2?"#22c55e":"#ef4444"}}>{cobertura.toFixed(2)}x</div>
                    </div>
                  </div>
                )}

                {liveResult.reglas.length>0 && (
                  <div style={{marginTop:8,padding:8,borderRadius:6,background:"#fef2f2",fontSize:11,color:"#ef4444"}}>
                    <strong>⚡ {liveResult.reglas.length} regla(s) dura(s)</strong>
                  </div>
                )}

                {needJust && (
                  <div style={{marginTop:6,padding:6,borderRadius:6,background:NIVELES[liveResult.nivel].bg,fontSize:11,color:NIVELES[liveResult.nivel].color,fontWeight:600,textAlign:"center"}}>
                    {NIVELES[liveResult.nivel].emoji} Requiere justificación
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab==="evaluar" && result && (
          <ReporteView ev={result.ev} res={result.res} onBack={()=>setResult(null)} isNew={true}/>
        )}

        {/* ══════ TAB: HISTORIAL ══════ */}
        {tab==="historial" && !selEv && (
          <div style={{animation:"fadeIn 0.4s"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16,flexWrap:"wrap",gap:8}}>
              <h2 style={{fontSize:18,fontWeight:700,color:BRAND.navy}}>Historial de Evaluaciones</h2>
              <div style={{display:"flex",gap:8}}>
                {evals.length>0 && <>
                  <button onClick={doExportJSON} style={{padding:"6px 14px",border:"1.5px solid #e2e8f0",borderRadius:8,background:"#fff",color:"#64748b",fontSize:11,fontWeight:600,cursor:"pointer"}}>📥 Exportar JSON</button>
                  <button onClick={()=>{setEvals([]);try{localStorage.removeItem("tandaya-integral-v3")}catch(e){};}} style={{padding:"6px 14px",border:"1.5px solid #fca5a5",borderRadius:8,background:"#fef2f2",color:"#ef4444",fontSize:11,fontWeight:600,cursor:"pointer"}}>🗑️ Limpiar</button>
                </>}
              </div>
            </div>

            {evals.length>0 && (
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:16}}>
                {[1,2,3,4].map(n => {
                  const c=evals.filter(e=>e.nivel===n).length; const info=NIVELES[n];
                  return <div key={n} style={{padding:14,borderRadius:12,background:"#fff",border:`1.5px solid ${info.border}`,textAlign:"center"}}>
                    <div style={{fontSize:24,fontWeight:800,color:info.color}}>{c}</div>
                    <div style={{fontSize:11,color:"#64748b"}}>Riesgo {info.nombre}</div>
                  </div>;
                })}
              </div>
            )}

            <div style={{background:"#fff",borderRadius:14,border:"1px solid #e2e8f0",overflow:"hidden"}}>
              {!evals.length ? <div style={{padding:40,textAlign:"center",color:"#94a3b8"}}>Sin evaluaciones guardadas.</div> :
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
                  <thead><tr style={{borderBottom:"2px solid #e2e8f0"}}>
                    {["Fecha","Cliente","Giro","Pts","Nivel","Decisión"].map(h=><th key={h} style={{padding:"10px 12px",textAlign:"left",color:"#64748b",fontWeight:600,fontSize:11,textTransform:"uppercase"}}>{h}</th>)}
                  </tr></thead>
                  <tbody>{evals.map(ev => {
                    const info=NIVELES[ev.nivel||4]; const d=getDecision(ev.nivel||4);
                    return <tr key={ev.id} onClick={()=>{
                      const res = runEvaluation({giroObj:{sector:ev.sector,nombre:ev.giro,score:ev.giroObj?.score||10},
                        antiguedad:Number(ev.antiguedad||0),flujoDiario:Number(ev.flujoDiario||0),flujoNeto:ev.flujoNeto||0,cobertura:ev.cobertura||0,
                        referencias:Number(ev.referencias||0),verificacion:ev.verificacion||"",tamano:ev.tamano||"",historial:ev.historial||"",
                        zona:ev.zona||"",formalidad:ev.formalidad||"",visita:ev.visita||"",documentacion:ev.documentacion||"",
                        tipoCliente:ev.tipoCliente||"",tipoLocal:ev.tipoLocal||"",destino:ev.destino||"",
                        montoSolicitado:Number(ev.montoSolicitado||0),evidencias:[ev.fotoNegocio,ev.domicilioOk,ev.identidadOk,ev.visitaCompleta]});
                      setSelEv({ev,res});
                    }} style={{borderBottom:"1px solid #f1f5f9",cursor:"pointer"}} onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                      <td style={{padding:"10px 12px",color:"#94a3b8",fontSize:12}}>{fmtFecha(ev.timestamp)}</td>
                      <td style={{padding:"10px 12px",fontWeight:600}}>{ev.cliente||"—"}</td>
                      <td style={{padding:"10px 12px",color:"#64748b"}}>{ev.giro||"—"}</td>
                      <td style={{padding:"10px 12px",fontWeight:700,color:info.color}}>{ev.scorePct||0}/100</td>
                      <td style={{padding:"10px 12px"}}><span style={{padding:"3px 10px",borderRadius:12,fontSize:11,fontWeight:600,background:info.bg,color:info.color,border:`1px solid ${info.border}`}}>{info.nombre}</span></td>
                      <td style={{padding:"10px 12px",fontWeight:600,color:d.c,fontSize:12}}>{d.t}</td>
                    </tr>;
                  })}</tbody>
                </table>
              </div>}
            </div>
          </div>
        )}
        {tab==="historial" && selEv && <ReporteView ev={selEv.ev} res={selEv.res} onBack={()=>setSelEv(null)} isNew={false}/>}

        {/* ══════ TAB: MATRIZ ══════ */}
        {tab==="matriz" && (
          <div style={{animation:"fadeIn 0.4s"}}>
            <div style={{background:"#fff",borderRadius:14,border:"1px solid #e2e8f0",padding:20,marginBottom:16}}>
              <h3 style={{fontSize:16,fontWeight:700,color:BRAND.navy,marginBottom:4}}>Matriz de Riesgo por Giro</h3>
              <p style={{fontSize:12,color:"#94a3b8",marginBottom:16}}>14 sectores · {Object.values(CATALOGO_GIROS).reduce((a,b)=>a+b.subcuentas.length,0)} subgiros — Clasificación base</p>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:10}}>
                {Object.entries(CATALOGO_GIROS).map(([nom,data]) => {
                  const info=NIVELES[data.riesgoBase];
                  return <div key={nom} style={{padding:"12px 14px",borderRadius:10,border:`1.5px solid ${info.border}`,background:info.bg,transition:"transform 0.2s"}}
                    onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"} onMouseLeave={e=>e.currentTarget.style.transform=""}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                      <span style={{fontSize:13,fontWeight:700,color:BRAND.navy}}>{nom}</span>
                      <span style={{padding:"2px 8px",borderRadius:8,fontSize:10,fontWeight:700,background:info.color,color:"#fff"}}>Nivel {data.riesgoBase}</span>
                    </div>
                    <div style={{fontSize:11,color:"#64748b",lineHeight:1.5}}>
                      {data.subcuentas.slice(0,5).map(s=>s[0]).join(" · ")}
                      {data.subcuentas.length>5 && <span style={{color:"#94a3b8"}}> +{data.subcuentas.length-5} más</span>}
                    </div>
                    <div style={{marginTop:6,fontSize:10,color:info.color,fontWeight:600}}>{data.subcuentas.length} subgiros · Pts: {data.subcuentas.map(s=>s[1]).join(", ")}</div>
                  </div>;
                })}
              </div>
            </div>

            {/* Escalera Simulador */}
            <EscaleraSimulador />
          </div>
        )}

      </div>
    </div>
  );
}

// ── Escalera Simulator Component ──
function EscaleraSimulador() {
  const [cap, setCap] = useState("5000");
  const [pct, setPct] = useState("20");
  const [cuotas, setCuotas] = useState("24");
  const [freq, setFreq] = useState("diario");

  const esc = useMemo(() => generarEscalera(Number(cap), Number(pct), Number(cuotas), freq), [cap, pct, cuotas, freq]);

  return (
    <div style={{background:"#fff",borderRadius:14,border:"1px solid #e2e8f0",padding:20}}>
      <h3 style={{fontSize:16,fontWeight:700,color:BRAND.navy,marginBottom:4}}>📈 Simulador de Escalera de Crecimiento</h3>
      <p style={{fontSize:12,color:"#94a3b8",marginBottom:14}}>Ajusta los parámetros para ver cómo crecerá el crédito. Cada ciclo = 3 créditos pagados puntualmente.</p>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:12,marginBottom:16}}>
        <div>
          <label style={{fontSize:11,fontWeight:600,color:"#64748b",display:"block",marginBottom:4}}>Capital inicial ($)</label>
          <input style={{width:"100%",padding:"10px 12px",border:"1.5px solid #e2e8f0",borderRadius:8,fontSize:13,outline:"none"}}
            type="number" value={cap} onChange={e=>setCap(e.target.value)} min="500" step="500"/>
        </div>
        <div>
          <label style={{fontSize:11,fontWeight:600,color:"#64748b",display:"block",marginBottom:4}}>% Int + Servicios</label>
          <input style={{width:"100%",padding:"10px 12px",border:"1.5px solid #e2e8f0",borderRadius:8,fontSize:13,outline:"none"}}
            type="number" value={pct} onChange={e=>setPct(e.target.value)} min="0" step="0.5"/>
        </div>
        <div>
          <label style={{fontSize:11,fontWeight:600,color:"#64748b",display:"block",marginBottom:4}}>Número de cuotas</label>
          <input style={{width:"100%",padding:"10px 12px",border:"1.5px solid #e2e8f0",borderRadius:8,fontSize:13,outline:"none"}}
            type="number" value={cuotas} onChange={e=>setCuotas(e.target.value)} min="1" step="1"/>
        </div>
        <div>
          <label style={{fontSize:11,fontWeight:600,color:"#64748b",display:"block",marginBottom:4}}>Frecuencia</label>
          <select style={{width:"100%",padding:"10px 12px",border:"1.5px solid #e2e8f0",borderRadius:8,fontSize:13,outline:"none"}}
            value={freq} onChange={e=>setFreq(e.target.value)}>
            <option value="diario">Diario</option>
            <option value="semanal">Semanal</option>
          </select>
        </div>
      </div>

      {/* Quick example */}
      {Number(cap)>0 && (
        <div style={{padding:12,background:BRAND.goldBg,borderRadius:10,border:`1px solid ${BRAND.gold}44`,marginBottom:14}}>
          <div style={{fontSize:12,color:"#92400e",fontWeight:600,marginBottom:4}}>💡 Ejemplo con estos parámetros:</div>
          <div style={{fontSize:13,color:BRAND.navy}}>
            {fmtMoney(Number(cap))} × (1 + {Number(pct)}%) = <strong>{fmtMoney(Math.round(Number(cap)*(1+Number(pct)/100)))}</strong> ÷ {Number(cuotas)} cuotas = <strong style={{color:"#22c55e"}}>{fmtMoney(+(Math.round(Number(cap)*(1+Number(pct)/100))/Number(cuotas)).toFixed(2))}/{freq==="semanal"?"semana":"día"}</strong>
          </div>
        </div>
      )}

      {esc.length > 0 && (
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
            <thead><tr style={{borderBottom:`2px solid ${BRAND.gold}`}}>
              {["Ciclo","Capital","Inc.","Int+Serv","Total a Pagar","Cuotas",`Pago/${freq==="semanal"?"semana":"día"}`,...(freq==="semanal"?["Equiv/día"]:[])].map(h=>
                <th key={h} style={{padding:"8px 12px",textAlign:"left",color:"#64748b",fontSize:11,textTransform:"uppercase"}}>{h}</th>)}
            </tr></thead>
            <tbody>{esc.map((e,i) => (
              <tr key={e.ciclo} style={{borderBottom:"1px solid #f1f5f9",background:i===0?BRAND.gold+"11":"transparent"}}>
                <td style={{padding:"8px 12px"}}>
                  <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:24,height:24,borderRadius:"50%",background:i===0?BRAND.navy:BRAND.navy+"22",color:i===0?"#fff":BRAND.navy,fontSize:12,fontWeight:700,marginRight:8}}>{e.ciclo}</span>
                  <strong>{i===0?"Inicial":"Ciclo "+e.ciclo}</strong>
                  <span style={{fontSize:10,color:"#94a3b8",marginLeft:4}}>(3 créditos)</span>
                </td>
                <td style={{padding:"8px 12px",fontWeight:700,color:BRAND.navy}}>{fmtMoney(e.capital)}</td>
                <td style={{padding:"8px 12px",color:e.inc?"#22c55e":"#94a3b8"}}>{e.inc?"+"+Math.round(e.inc*100)+"%":"Base"}</td>
                <td style={{padding:"8px 12px",color:"#b45309"}}>{fmtMoney(e.cargoIntServ)} <span style={{color:"#94a3b8",fontSize:10}}>({e.pctIntServ}%)</span></td>
                <td style={{padding:"8px 12px",fontWeight:600}}>{fmtMoney(e.totalPagar)}</td>
                <td style={{padding:"8px 12px"}}>{e.numCuotas} {e.frecuencia==="semanal"?"sem":"días"}</td>
                <td style={{padding:"8px 12px",fontWeight:700,color:"#22c55e",fontSize:14}}>{fmtMoney(e.pagoPorCuota)}</td>
                {freq==="semanal" && <td style={{padding:"8px 12px",color:"#64748b"}}>{fmtMoney(e.pagoDiarioEquiv)}/día</td>}
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}

      <div style={{marginTop:12,padding:10,background:"#f8fafc",borderRadius:8,fontSize:11,color:"#64748b",lineHeight:1.6}}>
        <strong>Incrementos por ciclo:</strong> Base → +30% → +25% → +20% → +15% → +10%. El % de intereses + servicios se mantiene constante en todos los ciclos. El cliente avanza al siguiente ciclo solo después de completar 3 créditos consecutivos con buen comportamiento de pago.
      </div>
    </div>
  );
}
