import React, { useState } from 'react';
import { ArrowUpRight, ArrowRight, ShieldCheck, Fingerprint, Blocks, ScanLine, LockKeyhole, CheckCircle2, XCircle, AlertTriangle, UserRoundCheck, Building2, BadgeCheck, ChevronDown, Copy, Check, Lock, Radio, Globe2 } from 'lucide-react';
import './LandingPageV2.css';
import './LandingShellV2.css';

const scenarios = {
  VALID: { title: 'Valid credential', badge: 'VERIFIED', desc: 'Illustrative successful verification flow.', info: 'Sample credential matches the simulated trusted record.', icon: CheckCircle2, tone: 'success', hash: '0x8f4c2e5b9a71c2d3...e2f3a4b5c6d7' },
  REVOKED: { title: 'Revoked credential', badge: 'REVOKED', desc: 'Illustrative revoked-credential scenario.', info: 'The simulated revocation registry flags this credential as inactive.', icon: AlertTriangle, tone: 'warning', hash: '0x3a1b2c3d4e5f6a7b...6c7d8e9f0a1b' },
  TAMPERED: { title: 'Tampered payload', badge: 'TAMPERED', desc: 'Illustrative altered credential scenario.', info: 'The sample payload does not match the simulated registered commitment.', icon: XCircle, tone: 'danger', hash: '0x9999999999999999...999999999999' }
};

const orbitDots = Array.from({length: 13}, (_, i) => {
  const a = (i / 13) * Math.PI * 2;
  return {cx: 210 + 146 * Math.cos(a), cy: 210 + 146 * Math.sin(a), r: i % 3 === 0 ? 3.3 : 1.8};
});

function TrustOrb() {
  return <div className="v2-orb-wrap" aria-label="Abstract illustrated decentralized trust network">
    <div className="v2-orb-halo" />
    <svg className="v2-orb" viewBox="0 0 420 420" fill="none" role="img" aria-label="Wireframe trust globe and identity shield">
      <defs>
        <radialGradient id="v2orbLight"><stop offset="0" stopColor="#c6ffe2" stopOpacity=".22"/><stop offset="1" stopColor="#88ffb6" stopOpacity="0"/></radialGradient>
        <linearGradient id="v2orbStroke" x1="0" y1="0" x2="420" y2="420"><stop stopColor="#f7fff9"/><stop offset=".4" stopColor="#7aa78f"/><stop offset="1" stopColor="#182b21"/></linearGradient>
      </defs>
      <circle cx="210" cy="210" r="190" fill="url(#v2orbLight)" />
      <g className="v2-orb-rotating" stroke="url(#v2orbStroke)">
        <circle cx="210" cy="210" r="146" strokeWidth=".9" opacity=".75"/>
        {Array.from({length: 7}, (_,i) => <ellipse key={i} cx="210" cy="210" rx={18+i*19} ry="146" transform={`rotate(${i*25.714} 210 210)`} strokeWidth=".6" opacity=".55"/>)}
        {[-110,-75,-37,0,37,75,110].map(y => <ellipse key={y} cx="210" cy={210+y} rx={Math.sqrt(146*146-y*y)} ry={Math.max(4,22*(1-Math.abs(y)/146))} strokeWidth=".6" opacity=".6"/>)}
        {orbitDots.map((p,i)=><circle key={i} {...p} fill={i%3===0?'#bfffd8':'#7ca28d'} stroke="none"/>)}
      </g>
      <g transform="translate(159 153)">
        <path d="M51 0 L100 19 V59 C100 97 77 123 51 136 C24 123 2 97 2 59 V19 Z" fill="#0c1711" stroke="#b6f9ce" strokeWidth="1.7" />
        <path d="M30 67 L45 82 L73 50" stroke="#aaf6c3" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <g fontSize="9" fill="#a5bdad" fontFamily="monospace" letterSpacing="1.5"><text x="8" y="90">TRUST NODE / 001</text><text x="272" y="371">HASH ANCHOR</text></g>
      <path d="M115 105 H66 V91 M306 331 H354 V357" stroke="#52695b" strokeWidth=".8"/>
    </svg>
    <div className="v2-orb-chip v2-orb-chip-top"><span className="v2-live-dot" /> PRIVACY-FIRST SYSTEM</div>
    <div className="v2-orb-chip v2-orb-chip-bottom"><Lock size={13}/> NO RAW PII ON-CHAIN</div>
  </div>;
}

export default function LandingPage({ onNavigateTab, onOpenAuth }) {
  const [scenario, setScenario] = useState('VALID');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const selected = scenarios[scenario];
  const ScenarioIcon = (result || selected).icon;

  const runDemo = () => {
    setBusy(true);
    setResult(null);
    window.setTimeout(() => {setResult(scenarios[scenario]);setBusy(false);}, 650);
  };
  const selectScenario = key => {if (busy) return;setScenario(key);setResult(null);setCopied(false);};
  const go = tab => onNavigateTab(tab);
  const scrollTo = id => document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});
  const copyHash = async () => {
    if (!result || !navigator.clipboard) return;
    try {await navigator.clipboard.writeText(result.hash);setCopied(true);window.setTimeout(()=>setCopied(false),1400);}catch {}
  };

  return <div className="v2-landing">
    <section className="v2-hero" aria-labelledby="v2-main-heading">
      <div className="v2-hero-copy">
        <div className="v2-eyebrow"><span className="v2-live-dot" /> SMART INDIA HACKATHON 2026 <span className="v2-eyebrow-divider">/</span> IDENTITY INFRASTRUCTURE</div>
        <h1 id="v2-main-heading">Trust is no longer <span>assumed.</span><br/><em>It's verified.</em></h1>
        <p>Verify identity without surrendering privacy. VeriChain connects credential holders, authorized issuers and verifiers through tamper-evident blockchain commitments.</p>
        <div className="v2-hero-actions">
          <button className="v2-btn v2-btn-light" onClick={()=>go('verifier')}>Open Verification Terminal <ArrowUpRight size={18}/></button>
          <button className="v2-btn v2-btn-outline" onClick={()=>scrollTo('v2-demo')}>Try Interactive Demo <ArrowRight size={17}/></button>
        </div>
        <div className="v2-hero-foot"><span><ShieldCheck size={16}/> HOLDER-CONTROLLED</span><span><Blocks size={16}/> POLYGON AMOY TESTNET</span><span><Fingerprint size={16}/> HASH-BASED PROOFS</span></div>
      </div>
      <TrustOrb/>
      <button className="v2-scroll-prompt" onClick={()=>scrollTo('v2-ecosystem')} aria-label="Scroll to platform overview"><span>SCROLL TO EXPLORE</span><ChevronDown size={16}/></button>
    </section>

    <section className="v2-marquee" aria-label="Key features"><span>VERIFY WITHOUT EXPOSING</span><span className="v2-plus">✳</span><span>SECURE BY DESIGN</span><span className="v2-plus">✳</span><span>BUILT FOR DIGITAL INDIA</span></section>

    <section id="v2-ecosystem" className="v2-section">
      <div className="v2-section-heading"><div><span className="v2-kicker">01 / THE PLATFORM</span><h2>One trust layer.<br/><span>Three distinct roles.</span></h2></div><p>From issuing a credential to presenting and checking it, VeriChain brings every participant into a cohesive verification flow.</p></div>
      <div className="v2-role-grid">
        <article className="v2-role-card"><div className="v2-card-top"><span>01 / HOLDER</span><UserRoundCheck size={26}/></div><div className="v2-role-illustration"><div className="v2-mini-pass"><div className="v2-mini-pass-top"><ShieldCheck size={20}/><span>VERICHAIN / ID</span></div><div className="v2-mini-avatar"><Fingerprint size={25}/></div><div className="v2-mini-lines"><span/><span/><span/></div></div></div><h3>Your identity. Your control.</h3><p>Manage credentials, present QR proofs and review their current status in a personal wallet.</p><button onClick={()=>go('wallet')} className="v2-text-link">Explore Holder Wallet <ArrowUpRight size={17}/></button></article>
        <article className="v2-role-card"><div className="v2-card-top"><span>02 / VERIFIER</span><ScanLine size={26}/></div><div className="v2-role-illustration"><div className="v2-scanner-icon"><ScanLine size={69} strokeWidth={1}/><div className="v2-scan-sweep"/></div></div><h3>Verify in seconds.</h3><p>Scan a presented credential and check its proof and revocation status before accepting it.</p><button onClick={()=>go('verifier')} className="v2-text-link">Open Verification Terminal <ArrowUpRight size={17}/></button></article>
        <article className="v2-role-card"><div className="v2-card-top"><span>03 / ISSUER</span><Building2 size={26}/></div><div className="v2-role-illustration"><div className="v2-block-art"><div/><div/><div/><div/></div></div><h3>Credentials that last.</h3><p>Issue new credentials, manage permissions and revoke compromised or expired identities.</p><button onClick={()=>go('issuer')} className="v2-text-link">Explore Issuer Portal <ArrowUpRight size={17}/></button></article>
      </div>
    </section>

    <section id="v2-demo" className="v2-section v2-demo-section">
      <div className="v2-section-heading"><div><span className="v2-kicker">02 / INTERACTIVE PROOF</span><h2>See the difference<br/><span>between trust & fraud.</span></h2></div><p>Explore three simulated credential states. These illustrative outcomes are UI demonstrations, not live blockchain checks.</p></div>
      <div className="v2-demo-grid">
        <div className="v2-demo-controls">
          <div className="v2-panel-head"><span><Radio size={15}/> VERIFICATION PLAYGROUND</span><span>DEMO MODE</span></div>
          <p className="v2-label">SELECT A TEST SCENARIO</p>
          <div className="v2-scenarios">{Object.entries(scenarios).map(([key,s])=><button key={key} className={`v2-scenario ${scenario===key?'selected':''}`} onClick={()=>selectScenario(key)} disabled={busy} aria-pressed={scenario===key}><span className={`v2-state-dot ${s.tone}`}/><span><strong>{s.title}</strong><small>{s.desc}</small></span>{scenario===key&&<Check size={16}/>}</button>)}</div>
          <div className="v2-demo-disclosure"><LockKeyhole size={17}/><span>No real personal data or blockchain transaction is processed in this playground.</span></div>
          <button className="v2-btn v2-btn-light v2-run" onClick={runDemo} disabled={busy}>{busy?'Running simulated check...':'Run Verification Simulation'}<ArrowRight size={18}/></button>
        </div>
        <div className="v2-demo-output">
          <div className="v2-panel-head"><span><ScanLine size={15}/> VERIFICATION RESULT</span><span>SIMULATED</span></div>
          <div className={`v2-result-content ${result?'has-result':''}`}>
            {busy?<><div className="v2-loading-ring"/><h3>Analysing sample...</h3><p>Running the illustrative verification flow</p></>:result?<><div className={`v2-status-emblem ${result.tone}`}><ScenarioIcon size={32}/></div><div className={`v2-result-badge ${result.tone}`}>{result.badge} / DEMO</div><h3>{result.title}</h3><p>{result.info}</p><div className="v2-hash-row"><div><small>SAMPLE DIGEST</small><code>{result.hash}</code></div><button onClick={copyHash} title="Copy sample digest" aria-label="Copy sample digest">{copied?<Check size={16}/>:<Copy size={16}/>}</button></div></>:<><div className="v2-empty-scan"><ScanLine size={62} strokeWidth={1}/></div><h3>Awaiting sample</h3><p>Choose a scenario and execute a simulated verification to inspect the response.</p></>}
          </div>
        </div>
      </div>
    </section>

    <section id="v2-how" className="v2-section">
      <div className="v2-section-heading"><div><span className="v2-kicker">03 / HOW IT WORKS</span><h2>Four steps.<br/><span>One verifiable identity.</span></h2></div><p>Designed around minimal exposure of personal information, cryptographic commitments and explicit credential lifecycle control.</p></div>
      <div className="v2-steps">
        {[
          ['01','ISSUE','An authorized issuer creates a digital credential.'],
          ['02','COMMIT','The system generates a cryptographic commitment for integrity checks.'],
          ['03','PRESENT','The holder presents a QR credential to a verifier.'],
          ['04','VERIFY','The verifier checks validity, integrity and revocation.']
        ].map(([n,title,desc],i)=><div className="v2-step" key={n}><div className="v2-step-meta"><span>{n}</span>{i<3?<ArrowRight size={18}/>:<BadgeCheck size={20}/>}</div><h3>{title}</h3><p>{desc}</p></div>)}
      </div>
    </section>

    <section className="v2-final-cta"><div className="v2-final-glow"/><span className="v2-kicker">04 / GET STARTED</span><h2>Your identity.<br/><em>Your trust.</em></h2><p>Explore VeriChain's role-based verification tools and see how digital credentials can work with greater privacy.</p><div className="v2-final-actions"><button className="v2-btn v2-btn-light" onClick={()=>onOpenAuth()}>Get Started <ArrowUpRight size={18}/></button><button className="v2-btn v2-btn-outline" onClick={()=>go('explorer')}>Explore Audit Trail <ArrowRight size={18}/></button></div></section>
  </div>;
}
