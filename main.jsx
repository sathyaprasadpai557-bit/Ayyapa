import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, Bell, CalendarDays, CheckCircle2, ChevronRight, CircleAlert, Clock3, ExternalLink, Flame, Gauge, History, Home, Menu, RefreshCw, Route, ShieldCheck, Smartphone, Wifi, XCircle } from 'lucide-react';
import './style.css';

const API = (import.meta.env.VITE_API_BASE_URL || 'https://ayyapa.onrender.com').replace(/\/$/, '');
const portal = 'https://sabarimalaonline.org/';
const initialLogs = [
  {time:'Not yet checked',route:'Erumeli',status:'NOT TESTED',detail:'Live portal integration is not configured'},
  {time:'Not yet checked',route:'Nilakkal – Pamba',status:'NOT TESTED',detail:'Live portal integration is not configured'}
];
function App(){
  const [tab,setTab]=useState('Overview');
  const [apiState,setApiState]=useState('checking');
  const [status,setStatus]=useState(null);
  const [logs,setLogs]=useState(initialLogs);
  const [testing,setTesting]=useState(false);
  const [notice,setNotice]=useState('Live monitoring is not configured yet. This app will never invent slot availability.');
  const [month,setMonth]=useState(-1); // -1 = December 2026, 0 = January 2027
  const [lastTest,setLastTest]=useState(null);
  useEffect(()=>{ refresh(); },[]);
  async function refresh(){
    try{const r=await fetch(`${API}/api/status`,{signal:AbortSignal.timeout(5000)}); if(!r.ok) throw new Error('API unavailable'); const d=await r.json(); setStatus(d); setLogs(d.recent_checks||initialLogs); setApiState('online');}
    catch{setApiState('offline'); setStatus(null);}
  }
  async function runTest(){
    setTesting(true); setNotice('Running backend and portal diagnostics…');
    try{const r=await fetch(`${API}/api/test-monitoring`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({routes:['ERUMELI','PAMBA'],months:['2026-12','2027-01'],date_from:'2026-12-01',date_to:'2027-01-31',pilgrims:14}),signal:AbortSignal.timeout(20000)}); const d=await r.json(); setLastTest(d); setLogs(d.checks||logs); setNotice(d.message||'Test completed.'); await refresh();}
    catch{setLastTest({overall:'FAILED',message:'Cannot reach monitoring backend. No live portal check was performed.'});setNotice('Backend unreachable. This is a connection failure, not proof that slots are unavailable.');}
    setTesting(false);
  }
  const available=status?.availability?.available_count;
  const calendarDate=useMemo(()=>new Date(2027,month,1),[month]);
  const calendarTitle=calendarDate.toLocaleString('en-IN',{month:'long',year:'numeric'});
  const days=useMemo(()=>{const y=calendarDate.getFullYear(),m=calendarDate.getMonth();const count=new Date(y,m+1,0).getDate();const first=new Date(y,m,1).getDay();return [...Array(first).fill(null),...Array.from({length:count},(_,i)=>i+1)];},[calendarDate]);
  const statusLabel=apiState==='online'?'Backend connected':apiState==='offline'?'Backend not connected':'Connecting';
  return <div className="app-shell">
    <header className="topbar"><div className="brand-mark"><Flame size={22}/></div><div className="brand"><b>SABARIMALA</b><span>VIRTUAL-Q TRACKER</span></div><div className={`connection ${apiState}`}><i/> {statusLabel}</div></header>
    <main>
      <section className="hero"><div className="hero-kicker">SWAMIYE SARANAM AYYAPPA</div><h1>December 2026 – January 2027<br/><em>Slot Watch</em></h1><p>Two pilgrimage routes · 14 pilgrims · Official-portal verification</p><div className="hero-tags"><span><Route size={14}/> Erumeli</span><span><Route size={14}/> Nilakkal – Pamba</span><span><Smartphone size={14}/> Android</span></div></section>
      <nav className="tabs">{[['Overview',Home],['Calendar',CalendarDays],['Activity',History],['Test Monitor',Gauge]].map(([name,Icon])=><button key={name} className={tab===name?'active':''} onClick={()=>setTab(name)}><Icon size={16}/><span>{name}</span></button>)}</nav>
      {tab==='Overview'&&<>
        <div className="section-head"><div><small>MONITORING SUMMARY</small><h2>At a glance</h2></div><button className="icon-btn" onClick={refresh}><RefreshCw size={17}/></button></div>
        <div className="stats"><div className="stat"><span>Group size</span><b>14</b><small>pilgrims</small></div><div className="stat"><span>Routes</span><b>02</b><small>selected</small></div><div className="stat"><span>Verified slots</span><b>{available??'—'}</b><small>{available==null?'not verified':'from portal'}</small></div></div>
        <div className="panel"><div className="panel-title"><h3>Route monitoring</h3><span className="muted">Dec 2026 – Jan 2027</span></div><RouteCard name="Erumeli" data={status?.routes?.ERUMELI}/><RouteCard name="Nilakkal – Pamba" data={status?.routes?.PAMBA}/></div>
        <div className="panel warning-panel"><div className="panel-title"><ShieldCheck size={18}/><h3>Trust & verification</h3></div><p>{notice}</p><button className="text-action" onClick={()=>setTab('Test Monitor')}>Open Test Monitoring <ChevronRight size={16}/></button></div>
        <a className="portal-link" href={portal} target="_blank" rel="noreferrer"><ExternalLink size={17}/> Open official Virtual-Q portal</a>
      </>}
      {tab==='Calendar'&&<><div className="section-head"><div><small>DATE VIEW</small><h2>December 2026 – January 2027</h2></div><span className="pill">14 pilgrims</span></div><div className="panel"><div className="month-nav"><button onClick={()=>setMonth(-1)} disabled={month===-1}>‹</button><b>{calendarTitle}</b><button onClick={()=>setMonth(0)} disabled={month===0}>›</button></div><div className="calendar-grid">{['S','M','T','W','T','F','S'].map((d,i)=><b className="weekday" key={i}>{d}</b>)}{days.map((d,i)=><div key={i} className={`day ${d?'':'empty'}`}>{d||''}</div>)}</div><div className="legend"><span><i className="grey"/> Not checked</span><span><i className="green"/> Verified available</span><span><i className="red"/> Verified unavailable</span></div><p className="small-note">Dates remain unclassified until the official portal can be queried and its response validated. No availability is assumed.</p></div></>}
      {tab==='Activity'&&<><div className="section-head"><div><small>AUDIT TRAIL</small><h2>Check history</h2></div><button className="icon-btn" onClick={refresh}><RefreshCw size={17}/></button></div><div className="panel">{logs.map((l,i)=><div className="log-row" key={i}><div className="log-dot"/><div className="log-main"><b>{l.route}</b><span>{l.detail||'No details supplied'}</span><small>{l.time}</small></div><span className={`status-chip ${String(l.status).toLowerCase().replaceAll(' ','-')}`}>{l.status}</span></div>)}</div><p className="small-note">A record is created for every attempted check. Failed, blocked and unverified results are kept distinct from successful checks.</p></>}
      {tab==='Test Monitor'&&<><div className="section-head"><div><small>SYSTEM DIAGNOSTICS</small><h2>Test monitoring</h2></div><span className="pill">Proof mode</span></div><div className="panel"><div className="diag-row"><Wifi/><div><b>Backend connection</b><small>{apiState==='online'?'Backend API responded':'Backend connection not established'}</small></div><Status ok={apiState==='online'} label={apiState==='online'?'Connected':'Not connected'}/></div><div className="diag-row"><Route/><div><b>Erumeli route search</b><small>Requires validated live portal adapter</small></div><Status ok={!!status?.routes?.ERUMELI?.validated} label={status?.routes?.ERUMELI?.validated?'Validated':'Not tested'}/></div><div className="diag-row"><Route/><div><b>Pamba route search</b><small>Requires validated live portal adapter</small></div><Status ok={!!status?.routes?.PAMBA?.validated} label={status?.routes?.PAMBA?.validated?'Validated':'Not tested'}/></div><div className="diag-row"><Clock3/><div><b>Timestamped evidence</b><small>{lastTest?.checked_at||status?.last_check_at||'No evidence recorded'}</small></div><Status ok={!!lastTest?.checked_at||!!status?.last_check_at} label={lastTest?.checked_at||status?.last_check_at?'Recorded':'None'}/></div><div className="diag-row"><Bell/><div><b>Notification service</b><small>Android push setup pending</small></div><Status ok={false} label="Not configured"/></div><button className="primary-btn" onClick={runTest} disabled={testing}><RefreshCw size={17} className={testing?'spin':''}/>{testing?'Running diagnostics…':'Run monitoring test'}</button>{lastTest&&<div className="test-result"><b>Latest test: {lastTest.overall||'RESULT'}</b><p>{lastTest.message}</p>{lastTest.evidence_id&&<small>Evidence ID: {lastTest.evidence_id}</small>}</div>}</div><div className="panel warning-panel"><b><CircleAlert size={17}/> Why this matters</b><p>Portal reachable does not mean slot data was retrieved. A route is marked verified only after the route search returns a valid, parseable result. CAPTCHA, timeouts and layout changes must be reported as failures.</p></div></>}
    </main>
    <footer><div>SWAMIYE SARANAM AYYAPPA</div><small>Independent availability assistant · Booking stays on the official portal</small></footer>
  </div>
}
function RouteCard({name,data}){const label=data?.validated?(data?.available?'Slots detected':'No slots found'):'Not verified';return <div className="route-card"><div className="route-icon"><Route size={18}/></div><div className="route-info"><b>{name}</b><small>{data?.last_checked||'No successful check yet'}</small></div><span className={`status-chip ${data?.validated?(data?.available?'available':'unavailable'):'not-tested'}`}>{label}</span></div>}
function Status({ok,label}){return <span className={`status-chip ${ok?'available':'not-tested'}`}>{label}</span>}

createRoot(document.getElementById('root')).render(<App/>);
