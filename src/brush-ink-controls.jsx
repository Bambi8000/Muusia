import React, { useEffect, useMemo, useRef, useState } from 'react';
import { brushInkSVG, validateBrushExport, brushMachineProfile } from './brush-ink-export.js';
import { normalizeBrushProfile, readBrushProfile, writeBrushProfile } from './brush-ink-profile.js';
import BrushInkPreview from './brush-ink-preview.jsx';

const STORE='muusia-brush-distance-profiles-v1';
const conditionKeys=['brushWidth','velocity','depth','inkDepth','inkDwell','inkRepetitions'];
function saveFile(name,text,type='application/json') {
  const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function storedProfiles(){try{const data=JSON.parse(localStorage.getItem(STORE)||'[]');return Array.isArray(data)?data.map(p=>normalizeBrushProfile(p).profile).filter(Boolean):[];}catch{return [];}}
export default function BrushInkControls({node,ps,ctx,machine,T,mono,onDataChange,onParamsChange,onMachineChange,onExport}) {
  const job=ps.brushInk,p=job.settings,stats=job.stats,raw=node.data?.brushProfile;
  const profile=useMemo(()=>normalizeBrushProfile(raw).profile,[raw]);
  const [name,setName]=useState('My brush calibration'),[text,setText]=useState(''),[meta,setMeta]=useState({}),[error,setError]=useState('');
  const [saved,setSaved]=useState(storedProfiles),[selection,setSelection]=useState('');const importSeq=useRef(0);
  useEffect(()=>{setName(profile?.name||'My brush calibration');setText(profile?.samples.map(s=>[s.distance,s.density,s.coverage,s.width].join(', ')).join('\n')||'');setMeta(profile?.metadata||{});},[profile]);
  const validation=useMemo(()=>validateBrushExport(ps,ctx,machine),[ps,ctx,machine]);
  const mismatch=profile?conditionKeys.filter(k=>profile.conditions[k]!==p[k]):[];
  const style={width:'100%',boxSizing:'border-box',background:T.panel2,color:T.text,border:`1px solid ${T.line}`,padding:6,fontSize:11,fontFamily:mono};
  const button={background:T.panel2,color:T.text,border:`1px solid ${T.line}`,borderRadius:4,padding:'6px 8px',fontSize:11,cursor:'pointer',fontFamily:mono};
  const row={display:'flex',flexWrap:'wrap',gap:6,marginTop:8};
  const apply=q=>{const r=normalizeBrushProfile(q);if(r.error){setError(r.error);return;}onDataChange({brushProfile:r.profile});onParamsChange({curveSource:'Calibration LUT',...r.profile.conditions,envelope:'Constant',middlePressure:1});setError('');};
  const fromText=()=>{
    try {if(text.length>100000)throw Error('Measurement table is too large.');const samples=text.trim().split(/\r?\n/).filter(s=>s.trim()).map(line=>{const ns=line.trim().split(/[,;\s]+/).map(Number);if(ns.length!==4)throw Error('Each row needs four columns.');return Object.fromEntries(['distance','density','coverage','width'].map((k,i)=>[k,ns[i]]));});
      apply({name,samples,metadata:meta,conditions:Object.fromEntries(conditionKeys.map(k=>[k,p[k]]))});
    }catch(e){setError(e.message);}
  };
  return <section style={{padding:12,borderBottom:`1px solid ${T.line}`,color:T.text,fontSize:11,lineHeight:1.55}}>
    <strong>BRUSH / INK DECAY</strong>
    <p style={{color:T.dim}}>{p.curveSource==='Calibration LUT'?`Distance LUT: ${profile?.name||'missing'} · valid only at recorded conditions`:'Simulated distance curve · not physically measured'}. Z/velocity/time effects on depletion require later calibration.</p>
    {job.error&&<p role="alert" style={{color:'#f29a82'}}>{job.error}</p>}
    {validation.error&&!job.error&&<p style={{color:'#f2bf70'}}>G-code: {validation.error}</p>}
    {mismatch.length>0&&<p style={{color:'#f2bf70'}}>Recorded conditions differ: {mismatch.join(', ')}. The LUT does not calibrate these new conditions.</p>}
    <div style={row}><button style={button} onClick={()=>onMachineChange(brushMachineProfile(machine))}>Use Brush Bed Z profile</button><button style={button} disabled={!!validation.error} onClick={onExport}>Generate ordered brush G-code</button></div>
    {stats&&<dl style={{display:'grid',gridTemplateColumns:'1fr auto',gap:'2px 8px'}}>{[
      ['Logical patterns',stats.logicalStrokes],['Physical strokes / ink reloads',`${stats.physicalStrokes} / ${stats.reloads}`],['Painting / conditioning mm',`${stats.paintingDistance.toFixed(1)} / ${stats.purgeDistance.toFixed(1)}`],['Contact distance mm',stats.contactDistance.toFixed(1)],['Drying passes / target distance mm',`${stats.dryingPasses} / ${stats.dryingDistance.toFixed(1)}`],['Nominal paint, load and dry seconds',stats.nominalSeconds.toFixed(1)],['Used purge lanes',stats.usedPurgeLanes]
    ].map(([label,value])=><React.Fragment key={label}><dt>{label}</dt><dd style={{margin:0}}>{value}</dd></React.Fragment>)}</dl>}
    <p style={{color:T.dim}}>Time above excludes lifted travel, Z travel, acceleration and unknown initial position. The G-code footer adds known travel time. Drying never adds to contact distance.</p>
    <BrushInkPreview ps={ps} ctx={ctx} machine={machine} image={node.data?.img}/>
    {job.samples&&<svg role="img" aria-label="Brush distance calibration density and coverage" viewBox="0 0 300 85" style={{width:'100%',marginTop:8,background:T.panel2}}><path d="M8 5V70H292" stroke={T.dim} fill="none"/>{[['density',T.accent],['coverage',T.value]].map(([key,color])=><polyline key={key} points={job.samples.map(s=>`${8+s.distance/job.samples.at(-1).distance*280},${70-s[key]*62}`).join(' ')} stroke={color} fill="none" strokeWidth="2"/>)}<text x="8" y="82" fill={T.dim} fontSize="8">0 → {job.samples.at(-1).distance} mm · blue density · green coverage</text></svg>}
    <div style={row}><button style={button} disabled={!!job.error} onClick={()=>saveFile('brush-appearance.svg',brushInkSVG(ps,ctx),'image/svg+xml')}>Appearance SVG</button><button style={button} onClick={()=>saveFile('brush-operations.json',JSON.stringify(job,null,2))}>Operation log</button>
      {p.mode!=='Artwork'&&<button style={button} onClick={()=>saveFile('brush-measurements.csv','repeat,stroke_id,distance_mm,density_0_1,coverage_0_1,width_mm\n'+job.strokes.map(s=>`${s.label},${s.id},0,,,`).join('\n'),'text/csv')}>Measurement CSV template</button>}
    </div>
    <details style={{marginTop:10}}><summary>Calibration LUT & profiles</summary>
      <p>Run a loaded Calibration or Z calibration study, measure its repeated strokes, then enter an averaged distance table. One row: distance mm, darkness 0–1, coverage 0–1, width mm. First distance is 0; later distances increase. Darkness and coverage are separate. Do not paste stamp-count LUTs.</p>
      <label>Profile name<input aria-label="Brush profile name" style={style} value={name} onChange={e=>setName(e.target.value)}/></label>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6}}>{[['brushId','Brush ID'],['brushType','Brush type'],['brushMaterial','Brush material'],['orientation','Brush orientation'],['ink','Ink'],['loadingMethod','Loading method'],['surface','Surface material'],['date','Calibration date']].map(([key,label])=><label key={key}>{label}<input aria-label={label} style={style} value={meta[key]||''} onChange={e=>setMeta({...meta,[key]:e.target.value})}/></label>)}</div>
      <label>Conditions / notes<textarea aria-label="Brush calibration notes" style={style} value={meta.notes||''} onChange={e=>setMeta({...meta,notes:e.target.value})}/></label>
      <label>Distance, density, coverage, width<textarea aria-label="Brush distance measurements" style={{...style,height:130}} value={text} placeholder="0, 1, 1, 6" onChange={e=>setText(e.target.value)}/></label>
      <p>Applying a LUT restores its brush width, speed, depth and loading conditions and chooses constant pressure. Changing the Z envelope later uses an approximate pressure preview.</p>
      <div style={row}><button style={button} onClick={fromText}>Apply measurements & conditions</button>
        <label style={button}>Import brush profile<input aria-label="Import brush profile" type="file" accept=".json" style={{display:'none'}} onChange={async e=>{const file=e.target.files?.[0],seq=++importSeq.current;e.target.value='';if(!file)return;if(file.size>500000){setError('Profile file is too large.');return;}try{const r=readBrushProfile(await file.text());if(seq!==importSeq.current)return;if(r.error)setError(r.error);else apply(r.profile);}catch(e){setError(e.message);}}}/></label>
        <button style={button} disabled={!profile} onClick={()=>saveFile('brush-calibration.muusia-brush.json',writeBrushProfile(profile))}>Export brush profile</button>
        <button style={button} disabled={!profile} onClick={()=>{const next=[...saved.filter(s=>s.name!==profile.name),profile];try{localStorage.setItem(STORE,JSON.stringify(next));setSaved(next);setSelection(profile.name);setError('');}catch{setError('Browser storage unavailable. Export the profile file instead.');}}}>Save profile in browser</button>
      </div>
      <div style={row}><select aria-label="Saved brush profiles" value={selection} onChange={e=>setSelection(e.target.value)}><option value="">Saved profiles…</option>{saved.map(s=><option key={s.name}>{s.name}</option>)}</select><button style={button} disabled={!selection} onClick={()=>apply(saved.find(s=>s.name===selection))}>Load saved profile</button></div>
      {error&&<p role="alert" style={{color:'#f29a82'}}>{error}</p>}
    </details>
    <details style={{marginTop:10}}><summary>Ordered physical operations ({job.operations.length})</summary><div style={{maxHeight:220,overflow:'auto'}}>{job.operations.map((op,i)=><div key={i}>{i+1}. {op.type}{op.strokeId?' · '+op.strokeId:''}{op.inkAfter!=null?' · contact since load '+op.inkAfter.toFixed(1)+' mm':''}</div>)}</div></details>
    <p style={{color:T.dim}}>Use the original output last. G-code follows this operation order and keeps opposite directions; generic route optimisation cannot reorder it. SVG/DXF are visual geometry, not physical operation instructions. Drying requires the named Klipper fan and a measured nozzle offset.</p>
  </section>;
}
