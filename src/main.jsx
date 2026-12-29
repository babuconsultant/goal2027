import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Brain, Dumbbell, Download, Upload, CalendarDays, Target, TrendingUp, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import './style.css';

const YEAR = 2027;
const KEY = 'goal-tracker-2027-v1';
const empty = { entries: {}, goals: { genai: 365, fitness: 365 } };
function load() { try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return empty; } }
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const clamp = n => Math.max(0, Math.min(24, Number(n) || 0));
const fmt = n => Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 1 });
function App() {
  const [data, setData] = useState(load);
  const [selected, setSelected] = useState('2027-01-01');
  const [month, setMonth] = useState(0);
  const [tab, setTab] = useState('overview');
  const [notice, setNotice] = useState('');
  const save = next => { setData(next); localStorage.setItem(KEY, JSON.stringify(next)); };
  const current = data.entries[selected] || { genai: 0, fitness: 0, note: '' };
  const update = (field, value) => save({ ...data, entries: { ...data.entries, [selected]: { ...current, [field]: field === 'note' ? value : clamp(value) } } });
  const totals = useMemo(() => Object.values(data.entries).reduce((a, e) => ({ genai: a.genai + (Number(e.genai)||0), fitness: a.fitness + (Number(e.fitness)||0) }), { genai: 0, fitness: 0 }), [data]);
  const pct = (v,t) => t > 0 ? Math.round(v/t*100) : 0;
  const days = new Date(YEAR, month+1, 0).getDate();
  const monthTotals = useMemo(() => { let a={genai:0,fitness:0}; Object.entries(data.entries).forEach(([k,e])=>{if(k.startsWith(`${YEAR}-${String(month+1).padStart(2,'0')}-`)){a.genai+=Number(e.genai)||0;a.fitness+=Number(e.fitness)||0;}});return a; }, [data,month]);
  const exportData = () => { const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a');a.href=url;a.download='2027-goal-tracker-backup.json';a.click();URL.revokeObjectURL(url); };
  const importData = e => { const file=e.target.files?.[0]; if(!file)return; const r=new FileReader();r.onload=()=>{try{const parsed=JSON.parse(r.result);if(!parsed.entries)throw Error();save({...empty,...parsed});setNotice('Backup restored successfully.');}catch{setNotice('That file is not a valid tracker backup.');}};r.readAsText(file);e.target.value=''; };
  const daysDone = Object.values(data.entries).filter(e=>(Number(e.genai)||0)>=1 && (Number(e.fitness)||0)>=1).length;
  const monthName = new Date(YEAR,month,1).toLocaleString('en',{month:'long'});
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><div className="brand-icon">27</div><div><b>2027 Goal Tracker</b><small>GENAI · FITNESS · CONSISTENCY</small></div></div><div className="actions"><button className="outline" onClick={exportData}><Download size={16}/> Backup</button><label className="outline upload"><Upload size={16}/> Restore<input type="file" accept="application/json" onChange={importData}/></label></div></header>
    <main>
      <section className="hero"><div><span className="eyebrow">YOUR YEAR OF GROWTH</span><h1>Small steps.<br/><em>Big progress.</em></h1><p>Track your daily effort and turn your 2027 goals into measurable achievements.</p></div><div className="hero-stat"><span>Days with both goals completed</span><strong>{daysDone}<small> / 365</small></strong><div className="bar light"><i style={{width:`${Math.min(100,daysDone/365*100)}%`}}/></div></div></section>
      <nav className="tabs"><button className={tab==='overview'?'active':''} onClick={()=>setTab('overview')}>Overview</button><button className={tab==='calendar'?'active':''} onClick={()=>setTab('calendar')}>Daily calendar</button><button className={tab==='targets'?'active':''} onClick={()=>setTab('targets')}>Targets</button></nav>
      {tab==='overview' && <>
        <div className="section-heading"><div><span className="eyebrow">ANNUAL SCORECARD</span><h2>Target vs achieved</h2></div><span className="year-pill">2027</span></div>
        <div className="cards">
          <GoalCard title="GenAI learning" icon={<Brain/>} color="blue" target={data.goals.genai} achieved={totals.genai}/>
          <GoalCard title="Fitness" icon={<Dumbbell/>} color="green" target={data.goals.fitness} achieved={totals.fitness}/>
        </div>
        <section className="panel quick-entry"><div className="panel-title"><div><span className="eyebrow">DAILY LOG</span><h2>What did you achieve today?</h2></div><CalendarDays size={21}/></div><div className="entry-date"><label htmlFor="entry-date">Choose date</label><input id="entry-date" type="date" min="2027-01-01" max="2027-12-31" value={selected} onChange={e=>setSelected(e.target.value)}/></div><div className="entry-grid"><EntryField label="GenAI hours" value={current.genai} onChange={v=>update('genai',v)} icon={<Brain/>}/><EntryField label="Fitness hours" value={current.fitness} onChange={v=>update('fitness',v)} icon={<Dumbbell/>}/></div><label className="note-label">Notes / what I worked on</label><textarea value={current.note||''} onChange={e=>update('note',e.target.value)} placeholder="Example: Built a LangGraph agent; strength workout + walk…" rows="2"/></section>
        <div className="section-heading compact"><div><span className="eyebrow">MONTHLY SNAPSHOT</span><h2>{monthName} progress</h2></div><div className="month-switch"><button onClick={()=>setMonth(m=>Math.max(0,m-1))} disabled={month===0}><ChevronLeft/></button><button onClick={()=>setMonth(m=>Math.min(11,m+1))} disabled={month===11}><ChevronRight/></button></div></div>
        <div className="monthly-grid"><MiniMonth title="GenAI" value={monthTotals.genai} target={days} color="blue"/><MiniMonth title="Fitness" value={monthTotals.fitness} target={days} color="green"/></div>
      </>}
      {tab==='calendar' && <section className="panel calendar-panel"><div className="calendar-head"><div><span className="eyebrow">DAILY CHECK-IN</span><h2>{monthName} 2027</h2></div><div className="month-switch"><button onClick={()=>setMonth(m=>Math.max(0,m-1))} disabled={month===0}><ChevronLeft/></button><button onClick={()=>setMonth(m=>Math.min(11,m+1))} disabled={month===11}><ChevronRight/></button></div></div><div className="weekdays">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=><span key={x}>{x}</span>)}</div><div className="calendar-grid">{Array.from({length:(new Date(YEAR,month,1).getDay()+6)%7},(_,i)=><div key={'blank'+i}/>)}{Array.from({length:days},(_,i)=>{const d=i+1,k=`2027-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,e=data.entries[k]||{},g=(Number(e.genai)||0)>=1,f=(Number(e.fitness)||0)>=1;return <button key={k} className={`day ${selected===k?'selected':''}`} onClick={()=>{setSelected(k);setTab('overview');}}><b>{d}</b><span className={g?'done blue-dot':'dot'} title="GenAI">{g?'G':'·'}</span><span className={f?'done green-dot':'dot'} title="Fitness">{f?'F':'·'}</span></button>})}</div><div className="legend"><span><i className="blue-dot"/> GenAI ≥ 1 hour</span><span><i className="green-dot"/> Fitness ≥ 1 hour</span></div><p className="hint">Select any date to add or edit its achieved hours and notes.</p></section>}
      {tab==='targets' && <section className="panel targets-panel"><span className="eyebrow">SET YOUR YEARLY GOALS</span><h2>Annual targets</h2><p>Default target is one hour per day for each goal (365 hours in 2027). Change it if you want.</p><TargetInput label="GenAI annual target (hours)" value={data.goals.genai} onChange={v=>save({...data,goals:{...data.goals,genai:Math.max(0,Number(v)||0)}})}/><TargetInput label="Fitness annual target (hours)" value={data.goals.fitness} onChange={v=>save({...data,goals:{...data.goals,fitness:Math.max(0,Number(v)||0)}})}/><div className="target-note"><Target size={18}/> Your daily target is a guide. Log the actual hours you complete, including partial sessions.</div></section>}
      {notice && <div className="notice" onClick={()=>setNotice('')}>{notice} ×</div>}
      <footer><span>YOUR 2027 JOURNEY</span><span>Data is saved in this browser on this device.</span></footer>
    </main>
  </div>;
}
function GoalCard({title,icon,color,target,achieved}){const p=Math.round(achieved/Math.max(1,target)*100);return <section className={`goal-card ${color}`}><div className="goal-top"><div className="goal-icon">{icon}</div><span className="goal-label">ANNUAL TARGET</span></div><h3>{title}</h3><div className="numbers"><div><strong>{fmt(achieved)}</strong><span>Achieved hours</span></div><div className="target-number"><strong>{fmt(target)}</strong><span>Target hours</span></div></div><div className="bar"><i style={{width:`${Math.min(100,p)}%`}}/></div><div className="card-bottom"><b>{p}% achieved</b><span>{fmt(Math.max(0,target-achieved))} hours remaining</span></div></section>}
function EntryField({label,value,onChange,icon}){return <div className="entry-field"><label>{icon}{label}</label><div className="stepper"><button onClick={()=>onChange(Math.max(0,(Number(value)||0)-0.25))}>−</button><input type="number" min="0" max="24" step="0.25" value={value} onChange={e=>onChange(e.target.value)}/><button onClick={()=>onChange(Math.min(24,(Number(value)||0)+0.25))}>+</button></div></div>}
function MiniMonth({title,value,target,color}){const p=Math.round(value/Math.max(1,target)*100);return <div className="mini-month"><div><b>{title}</b><strong>{fmt(value)} <small>/ {target} h</small></strong></div><div className={`bar ${color}`}><i style={{width:`${Math.min(100,p)}%`}}/></div><span>{p}% of monthly target</span></div>}
function TargetInput({label,value,onChange}){return <label className="target-input">{label}<input type="number" min="0" value={value} onChange={e=>onChange(e.target.value)}/></label>}

createRoot(document.getElementById('root')).render(<App/>);
