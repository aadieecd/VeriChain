import React, { useState } from 'react';
import { ArrowUpRight, ArrowDown, Check, Fingerprint, ScanLine, Blocks } from 'lucide-react';
import './LandingPageV2.css';
import './LandingShellV2.css';

const roles = [
 {id:'wallet',label:'HOLDER',title:'Own your identity.',description:'Manage and present credentials.',detail:'Holder wallet — store and present your digital credentials.',Icon:Fingerprint},
 {id:'verifier',label:'VERIFIER',title:'Verify with confidence.',description:'Check credential integrity.',detail:'Verification terminal — check proofs and revocation status.',Icon:ScanLine},
 {id:'issuer',label:'ISSUER',title:'Issue with trust.',description:'Manage credential lifecycles.',detail:'Issuer portal — issue and manage digital credentials.',Icon:Blocks}
];
const samples = [
 {label:'Valid credential',result:'✓ VERIFIED — Sample proof matches the simulated record.',tone:'valid'},
 {label:'Revoked',result:'! REVOKED — Sample credential is no longer active.',tone:'revoked'},
 {label:'Tampered',result:'× REJECTED — Sample credential integrity check failed.',tone:'tampered'}
];
export default function LandingPage({onNavigateTab,onOpenAuth}){
 const [role,setRole]=useState(null);
 const [sample,setSample]=useState(0);
 const [result,setResult]=useState(null);
 const scroll=id=>document.getElementById(id)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
 return <div className="v2-landing vc3">
 <section className="vc3-hero">
 <div className="vc3-copy"><div className="vc3-eyebrow">DECENTRALIZED IDENTITY / 001</div><h1>Identity.<br/>Without<br/><span>compromise.</span></h1><p>A new layer of digital trust. Issue, hold and verify credentials without unnecessarily exposing personal information.</p><div className="vc3-actions"><button className="vc3-primary" onClick={()=>scroll('vc3-demo')}>Try verification <ArrowUpRight size={16}/></button><button className="vc3-secondary" onClick={()=>scroll('vc3-ecosystem')}>How it works <ArrowDown size={16}/></button></div></div>
 <div className="vc3-orbarea" aria-hidden="true"><div className="vc3-ring"/><div className="vc3-orb"><div className="vc3-core"><Check size={52} strokeWidth={1.5}/></div></div><div className="vc3-tag vc3-tag1">◉ IDENTITY PROOF</div><div className="vc3-tag vc3-tag2">⌗ CRYPTOGRAPHIC TRUST</div></div>
 </section>
 <div className="vc3-strip"><span>01 / PRIVACY FIRST</span><span>02 / BLOCKCHAIN ANCHORED</span><span>03 / HOLDER CONTROLLED</span></div>
 <section className="vc3-section" id="vc3-ecosystem"><div className="vc3-eyebrow">THE ECOSYSTEM</div><h2>Trust, from every perspective.</h2><div className="vc3-cards">{roles.map((r,i)=><button key={r.id} className={'vc3-tile '+(role===i?'active':'')} aria-pressed={role===i} onClick={()=>setRole(i)}><small>0{i+1} — {r.label}</small><r.Icon className="vc3-symbol" size={40} strokeWidth={1.2}/><strong>{r.title}</strong><p>{r.description}</p></button>)}</div><div className="vc3-roleinfo" aria-live="polite"><p>{role===null?'Select a role to explore its purpose.':roles[role].detail}</p>{role!==null&&<button className="vc3-secondary" onClick={()=>onNavigateTab(roles[role].id)}>Open portal <ArrowUpRight size={15}/></button>}</div></section>
 <section className="vc3-section" id="vc3-demo"><div className="vc3-eyebrow">INTERACTIVE PLAYGROUND</div><h2>Proof, not promises.</h2><div className="vc3-panel"><small>SIMULATED VERIFICATION</small><div className="vc3-choices">{samples.map((s,i)=><button key={s.label} aria-pressed={sample===i} className={'vc3-choice '+(sample===i?'active':'')} onClick={()=>{setSample(i);setResult(null)}}>{s.label}</button>)}</div><button className="vc3-primary" onClick={()=>setResult(samples[sample])}>Verify sample <ArrowUpRight size={16}/></button><div className={'vc3-result '+(result?.tone||'')} aria-live="polite">{result?.result||'Awaiting verification.'}</div><p>Demonstration only. No live blockchain check or personal data is processed.</p></div></section>
 <section className="vc3-section vc3-end"><div><div className="vc3-eyebrow">EXPLORE VERICHAIN</div><h2>Your identity. Your trust.</h2></div><div className="vc3-actions"><button className="vc3-primary" onClick={()=>onOpenAuth()}>Get started <ArrowUpRight size={16}/></button><button className="vc3-secondary" onClick={()=>onNavigateTab('explorer')}>Audit trail <ArrowUpRight size={16}/></button></div></section>
 </div>
}
