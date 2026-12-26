import React, { useState, useEffect, useRef } from 'react';
import LandingPage from './components/LandingPage';
import PremiumNavbar, { Monogram } from './components/PremiumNavbar';
import IssuerPortal from './components/IssuerPortal';
import HolderWallet from './components/HolderWallet';
import VerifierPortal from './components/VerifierPortal';
import BlockchainExplorer from './components/BlockchainExplorer';
import AdminPortal from './components/AdminPortal';
import AuthModal from './components/AuthModal';
import { supabase } from './lib/supabaseClient';
import { 
  Shield, UserCheck, Wallet, Scan, Blocks, Lock, LogIn, LogOut, 
  User, Menu, X, ShieldAlert, Sparkles, Home, ChevronRight, Mail, FileText, AlertCircle
} from 'lucide-react';


export default function App() {
  const [session, setSession] = useState(null);
  const [userRole, setUserRole] = useState('guest'); // 'guest' | 'user' | 'issuer' | 'verifier' | 'admin'
  const [activeTab, setActiveTab] = useState('landing'); // 'landing' default for public presentation
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [accessAlert, setAccessAlert] = useState(null); // stores message if unauthorized attempt occurs

  const reconcileAuth = useRef(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    let mounted = true;
    let generation = 0;
    let currentUserId = null;
    let resolvedRole = null;
    let timer;
    const home = role => ({admin:'admin', issuer:'issuer', verifier:'verifier', user:'wallet'}[role]);
    const schedule = (nextSession, forceHome = false) => {
      if (!mounted) return;
      const ticket = ++generation;
      clearTimeout(timer);
      const user = nextSession?.user;
      const changed = currentUserId !== (user?.id || null);
      currentUserId = user?.id || null;
      setSession(nextSession);
      setAuthError(null);
      setAuthReady(false);
      if (changed || !user) {
        resolvedRole = null;
        setUserRole('guest');
        setActiveTab('landing');
      }
      if (!user) { setAuthReady(true); return; }
      // Run outside the synchronous Supabase auth callback.
      timer = setTimeout(async () => {
        let role = null;
        try {
          const {data, error} = await supabase.from('profiles').select('role').eq('id',user.id).single();
          if (!error && ['user','issuer','verifier','admin'].includes(data?.role)) role = data.role;
        } catch { /* Fail closed; never trust client-editable metadata. */ }
        if (!mounted || ticket !== generation) return;
        if (!role) {
          resolvedRole = null;
          setUserRole('guest');
          setActiveTab('landing');
          setAuthError('Unable to resolve your authorized role. Please retry or sign out.');
          return;
        }
        const route = forceHome || changed || resolvedRole !== role;
        resolvedRole = role;
        setUserRole(role);
        if (route) setActiveTab(home(role));
        setAuthReady(true);
      }, 0);
    };
    reconcileAuth.current = async () => {
      const before = generation;
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!mounted || before !== generation) return;
        if (error) throw error;
        schedule(data.session, true);
      } catch {
        if (mounted && before === generation) {
          setAuthReady(false);
          setAuthError('Unable to restore your session. Please retry or sign out.');
        }
      }
    };
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event, nextSession) => {
      schedule(nextSession);
    });
    return () => { mounted = false; generation++; clearTimeout(timer); reconcileAuth.current = null; subscription.unsubscribe(); };
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUserRole('guest');
    setActiveTab('landing');
  };

  const handleProtectedNavigate = (targetTab) => {
    if (!authReady) return;
    if (!session) {
      setAccessAlert("Without login or registration you don't have permission to view this portal. Please sign in or create an account to proceed.");
      return;
    }
    // Check specific role restrictions if needed
    if (targetTab === 'admin' && userRole !== 'admin') {
      setAccessAlert("You do not have Administrator permissions to access the Admin Panel.");
      return;
    }
    if (targetTab === 'issuer' && userRole !== 'issuer' && userRole !== 'admin') {
      setAccessAlert("Access restricted. Only authorized Government & Issuer Authorities can access this portal.");
      return;
    }
    if (targetTab === 'verifier' && userRole !== 'verifier' && userRole !== 'issuer' && userRole !== 'admin') {
      setAccessAlert("Access restricted. Only verified Hotel / Checkpoint Terminals can access this module.");
      return;
    }
    setActiveTab(targetTab);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
      
      <PremiumNavbar session={session} role={authReady ? userRole : 'guest'} activeTab={activeTab} onNavigate={handleProtectedNavigate} onHome={()=>setActiveTab('landing')} onSignIn={()=>setIsAuthOpen(true)} onSignOut={handleSignOut}/>

      {/* Main Content Viewport */}
      <main style={{ flex: 1, maxWidth: '1320px', width: '100%', margin: '0 auto', padding: '36px 24px' }}>
        {!authReady && <div role="status" style={{padding:'80px 24px',textAlign:'center'}}>{authError || 'Loading your secure workspace…'}{authError && <div style={{marginTop:16}}><button className="btn-secondary" onClick={()=>void reconcileAuth.current?.()}>Retry</button> <button className="btn-secondary" onClick={handleSignOut}>Sign out</button></div>}</div>}
        {authReady && activeTab === 'landing' && (
          <LandingPage 
            onNavigateTab={(tab) => handleProtectedNavigate(tab)} 
            onOpenAuth={() => setIsAuthOpen(true)} 
          />
        )}
        {authReady && activeTab === 'verifier' && session && ['verifier','issuer','admin'].includes(userRole) && <VerifierPortal />}
        {authReady && activeTab === 'explorer' && <BlockchainExplorer />}
        {authReady && activeTab === 'wallet' && session && <HolderWallet user={session?.user} />}
        {authReady && activeTab === 'issuer' && (userRole === 'issuer' || userRole === 'admin') && <IssuerPortal onCredentialIssued={() => {}} />}
        {authReady && activeTab === 'admin' && userRole === 'admin' && <AdminPortal />}
      </main>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onAuthSuccess={() => { setIsAuthOpen(false); void reconcileAuth.current?.(); }} 
      />

      {/* Access Permission Alert Dialog */}
      {accessAlert && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
          }}
        >
          <div 
            className="clay-card animate-float-alt" 
            style={{
              maxWidth: '460px',
              width: '100%',
              padding: '28px',
              borderRadius: '24px',
              background: 'linear-gradient(145deg, rgba(24, 34, 58, 0.98) 0%, rgba(13, 20, 36, 0.98) 100%)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              boxShadow: '0 20px 45px rgba(0, 0, 0, 0.7), 0 0 30px rgba(239, 68, 68, 0.2)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '16px' }}>
              <div 
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '14px',
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <ShieldAlert size={26} color="#F87171" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#FFFFFF', marginBottom: '4px' }}>
                  Access Permission Required
                </h3>
                <span className="clay-badge-saffron" style={{ fontSize: '0.62rem', padding: '2px 8px' }}>
                  Authentication Guard
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '24px' }}>
              {accessAlert}
            </p>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setAccessAlert(null)}
                className="btn-secondary"
                style={{ padding: '10px 18px', fontSize: '0.85rem' }}
              >
                Dismiss
              </button>
              <button
                onClick={() => {
                  setAccessAlert(null);
                  setIsAuthOpen(true);
                }}
                className="btn-saffron"
                style={{ padding: '10px 22px', fontSize: '0.85rem' }}
              >
                <LogIn size={15} /> Sign In / Register
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comprehensive Enterprise GovTech Footer */}
      <footer className="vc-footer">
        <style>{`
          .vc-footer{background:#090909;color:#a3a3a3;border-top:1px solid #292929;margin-top:auto;padding:64px 24px 24px;font-family:Arial,sans-serif}
          .vc-footer *{box-sizing:border-box}.vc-footer-inner{max-width:1240px;margin:auto}
          .vc-footer-grid{display:grid;grid-template-columns:1.25fr 1fr 1fr 1fr;gap:40px}
          .vc-footer-brand{display:flex;align-items:center;gap:10px;color:#fafafa;font-size:24px;font-weight:700;letter-spacing:-1px}
          .vc-footer-mark{display:grid;place-items:center;width:36px;height:36px;border:1px solid #444;border-radius:10px;background:#171717}
          .vc-footer h4{font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#eee;margin:8px 0 22px;font-weight:600}
          .vc-footer p{font-size:13px;line-height:1.8;color:#a3a3a3;margin:16px 0}
          .vc-footer ul{list-style:none;padding:0;margin:0;display:grid;gap:14px}
          .vc-footer li,.vc-footer a,.vc-footer button{font-size:13px;line-height:1.5;color:#aaa}
          .vc-footer li{display:flex;align-items:flex-start;gap:9px}.vc-footer svg{flex-shrink:0;color:#ccc}
          .vc-footer button,.vc-footer a{background:none;border:0;padding:0;text-align:left;text-decoration:none;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:8px;transition:color .2s}
          .vc-footer button:hover,.vc-footer a:hover{color:#fff}.vc-footer button:focus-visible,.vc-footer a:focus-visible{outline:2px solid #fff;outline-offset:4px}
          .vc-footer-support{display:grid;gap:12px;margin-top:20px}.vc-footer-support a{overflow-wrap:anywhere}
          .vc-footer-team{color:#fafafa;font-size:17px;font-weight:600}.vc-footer-label{display:inline-block;border:1px solid #383838;border-radius:5px;padding:5px 9px;font:10px monospace;color:#bcbcbc}
          .vc-footer-bottom{border-top:1px solid #292929;margin-top:48px;padding-top:22px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;font-size:12px}
          .vc-footer-bottom span:last-child{font:10px monospace;letter-spacing:1px;color:#aaa}
          @media(max-width:960px){.vc-footer-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}}@media(max-width:520px){.vc-footer{padding:40px 20px 24px}.vc-footer-grid{grid-template-columns:1fr;gap:28px}.vc-footer-bottom{margin-top:32px}}
          @media(prefers-reduced-motion:reduce){.vc-footer *{transition:none!important}}
        `}</style>
        <div className="vc-footer-inner">
          <div className="vc-footer-grid">
            <div><div className="vc-footer-brand"><span className="vc-footer-mark"><Monogram size={28}/></span>VeriChain.</div><p>A decentralized identity platform connecting credential holders, issuers and verifiers through cryptographic trust.</p><span className="vc-footer-label">SIH 2026 / TEAM LARPTHON</span></div>
            <div><h4>Protocol & standards</h4><ul><li><Lock size={15}/>W3C Decentralized Identifiers (DIDs)</li><li><Blocks size={15}/>Polygon Amoy Testnet (80002)</li><li><Shield size={15}/>SHA-256 commitments</li><li><UserCheck size={15}/>Zero raw PII on public ledgers</li></ul></div>
            <div><h4>Platform</h4><ul>{[['wallet','Digital identity wallet',Wallet],['verifier','Verification terminal',Scan],['issuer','Credential issuer',UserCheck],['explorer','Audit ledger & explorer',Blocks]].map(([tab,label,Icon])=><li key={tab}><button onClick={()=>handleProtectedNavigate(tab)}><Icon size={15}/>{label}</button></li>)}</ul></div>
            <div><h4>Team & support</h4><div className="vc-footer-team">Team Larpthon</div><p>Smart India Hackathon 2026<br/>Blockchain / Digital Identity / Cybersecurity</p><div className="vc-footer-support"><a href="mailto:verichain.support@gmail.com"><Mail size={15}/>verichain.support@gmail.com</a><a href="https://forms.gle/VVRNp3ZYeNV6nrbs5" target="_blank" rel="noopener noreferrer"><FileText size={15}/>Support & feedback ↗</a></div></div>
          </div>
          <div className="vc-footer-bottom"><span>© 2026 Team Larpthon. All rights reserved.</span><span>POLYGON AMOY / TESTNET</span></div>
        </div>
      </footer>

    </div>
  );
}
