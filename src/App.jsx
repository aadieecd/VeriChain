import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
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

const ADMIN_EMAIL = 'jyotirmay_das@outlook.com';

export default function App() {
  const [session, setSession] = useState(null);
  const [userRole, setUserRole] = useState('guest'); // 'guest' | 'user' | 'issuer' | 'verifier' | 'admin'
  const [activeTab, setActiveTab] = useState('landing'); // 'landing' default for public presentation
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [accessAlert, setAccessAlert] = useState(null); // stores message if unauthorized attempt occurs

  useEffect(() => {
    const fetchUserRole = async (user) => {
      if (!user) {
        setUserRole('guest');
        return;
      }

      const isAdmin = user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      if (isAdmin) {
        setUserRole('admin');
        setActiveTab((prev) => (prev === 'landing' ? 'admin' : prev));
        return;
      }

      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        const role = profile?.role || user.user_metadata?.role || 'user';
        setUserRole(role);
        setActiveTab((prev) => {
          if (prev === 'landing') {
            if (role === 'admin') return 'admin';
            if (role === 'issuer') return 'issuer';
            if (role === 'verifier') return 'verifier';
            return 'wallet';
          }
          // If a standard user was on verifier tab, redirect to wallet
          if (role === 'user' && prev === 'verifier') return 'wallet';
          return prev;
        });
      } catch (err) {
        const fallbackRole = user.user_metadata?.role || 'user';
        setUserRole(fallbackRole);
        setActiveTab((prev) => (prev === 'landing' ? (fallbackRole === 'verifier' ? 'verifier' : fallbackRole === 'issuer' ? 'issuer' : 'wallet') : prev));
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchUserRole(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        fetchUserRole(session.user);
      } else {
        setUserRole('guest');
        setActiveTab('landing');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUserRole('guest');
    setActiveTab('landing');
  };

  const handleProtectedNavigate = (targetTab) => {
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
      
      {/* Top Institutional Tricolor & Notice Banner */}
      <div className="tricolor-stripe" />
      <div 
        style={{
          background: 'linear-gradient(90deg, rgba(15, 23, 42, 0.95) 0%, rgba(20, 32, 56, 0.95) 50%, rgba(15, 23, 42, 0.95) 100%)',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '6px 24px',
          fontSize: '0.75rem',
          color: 'var(--text-muted)'
        }}
      >
        <div style={{ maxWidth: '1320px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#FCD34D', fontWeight: '700' }}>
              Official GovTech Portal
            </span>
            <span style={{ color: 'var(--text-dim)' }}>|</span>
            <span style={{ color: 'var(--text-muted)' }}>Ministry of Tourism & Cybersecurity Initiative</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#34D399', fontSize: '0.72rem', background: 'rgba(16, 185, 129, 0.12)', padding: '2px 8px', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#34D399', display: 'inline-block', boxShadow: '0 0 6px #34D399' }} />
              Polygon Amoy Testnet (Chain ID 80002)
            </span>
            <span style={{ color: 'var(--digital-blue-light)', fontSize: '0.72rem' }}>
              W3C DID v1.0 Standard
            </span>
          </div>
        </div>
      </div>

      {/* Floating Neumorphic Navbar */}
      <header
        style={{
          background: 'rgba(11, 18, 32, 0.92)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--border-subtle)',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}
      >
        <div 
          className="header-container" 
          style={{ 
            maxWidth: '1320px', 
            margin: '0 auto', 
            padding: '14px 24px', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center' 
          }}
        >
          {/* Logo & SIH Identity Branding */}
          <div 
            onClick={() => {
              if (!session) setActiveTab('landing');
              else if (userRole === 'admin') setActiveTab('admin');
              else if (userRole === 'issuer') setActiveTab('issuer');
              else if (userRole === 'verifier') setActiveTab('verifier');
              else setActiveTab('wallet');
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '13px',
                background: 'linear-gradient(135deg, #FF8A3D 0%, #2563EB 50%, #168A5B 100%)',
                padding: '2px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 18px rgba(0,0,0,0.5)'
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: '#0B1220',
                  borderRadius: '11px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Shield size={24} color="#FF8A3D" />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h1 style={{ fontSize: '1.3rem', fontWeight: '900', letterSpacing: '-0.02em', color: '#FFFFFF' }}>
                  VeriChain
                </h1>
                <span className="clay-badge-saffron" style={{ fontSize: '0.62rem', padding: '2px 8px' }}>
                  SIH 2026
                </span>
                <span className="badge-valid" style={{ fontSize: '0.62rem', padding: '2px 8px', background: 'rgba(37, 99, 235, 0.15)', color: 'var(--digital-blue-light)', borderColor: 'rgba(37, 99, 235, 0.3)' }}>
                  EVM ANCHOR
                </span>
              </div>
              <p className="header-subtitle" style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>Decentralized Trust & DID Infrastructure</span>
                <span>•</span>
                <span style={{ color: '#34D399' }}>Zero Raw PII On-Chain</span>
              </p>
            </div>
          </div>

          {/* Navigation Tabs & Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            
            {/* Desktop Navigation */}
            <nav 
              className="desktop-nav" 
              style={{ 
                display: 'flex', 
                background: 'var(--bg-surface-sunken)', 
                padding: '5px', 
                borderRadius: '14px', 
                border: '1px solid var(--border-subtle)', 
                boxShadow: 'var(--neu-pressed)',
                gap: '4px' 
              }}
            >
              {/* Home button: ONLY visible when logged out (guest) */}
              {!session ? (
                <button
                  onClick={() => setActiveTab('landing')}
                  className={activeTab === 'landing' ? 'btn-saffron' : 'btn-ghost'}
                  style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                >
                  <Home size={16} /> Overview
                </button>
              ) : (
                <>
                  {/* Admin Panel: Admin ONLY */}
                  {userRole === 'admin' && (
                    <button
                      onClick={() => setActiveTab('admin')}
                      className={activeTab === 'admin' ? 'btn-primary' : 'btn-ghost'}
                      style={{ padding: '8px 14px', fontSize: '0.84rem', color: '#F87171' }}
                    >
                      <ShieldAlert size={16} /> Admin Panel
                    </button>
                  )}

                  {/* Issuer Portal: Issuer & Admin have permission */}
                  {(userRole === 'issuer' || userRole === 'admin') && (
                    <button
                      onClick={() => setActiveTab('issuer')}
                      className={activeTab === 'issuer' ? 'btn-primary' : 'btn-ghost'}
                      style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                    >
                      <UserCheck size={16} /> Issuer Portal
                    </button>
                  )}

                  {/* Verifier Terminal: Verifier, Issuer & Admin have permission */}
                  {(userRole === 'verifier' || userRole === 'issuer' || userRole === 'admin') && (
                    <button
                      onClick={() => setActiveTab('verifier')}
                      className={activeTab === 'verifier' ? 'btn-primary' : 'btn-ghost'}
                      style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                    >
                      <Scan size={16} /> Verifier Terminal
                    </button>
                  )}

                  {/* Holder Wallet: User, Issuer & Admin have permission */}
                  {(userRole === 'user' || userRole === 'issuer' || userRole === 'admin') && (
                    <button
                      onClick={() => setActiveTab('wallet')}
                      className={activeTab === 'wallet' ? 'btn-primary' : 'btn-ghost'}
                      style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                    >
                      <Wallet size={16} /> Holder Wallet
                    </button>
                  )}

                  {/* Audit Explorer: Visible to ALL logged-in roles */}
                  <button
                    onClick={() => setActiveTab('explorer')}
                    className={activeTab === 'explorer' ? 'btn-primary' : 'btn-ghost'}
                    style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                  >
                    <Blocks size={16} /> Audit Explorer
                  </button>
                </>
              )}
            </nav>

            {/* Auth Action */}
            {session ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => {
                    if (userRole === 'admin') setActiveTab('admin');
                    else if (userRole === 'issuer') setActiveTab('issuer');
                    else if (userRole === 'verifier') setActiveTab('verifier');
                    else setActiveTab('wallet');
                  }}
                  className="badge-valid user-profile-btn"
                  style={{ 
                    textTransform: 'uppercase', 
                    fontSize: '0.72rem', 
                    cursor: 'pointer', 
                    border: '1px solid var(--digital-blue)', 
                    background: 'rgba(37, 99, 235, 0.15)', 
                    color: '#FFFFFF', 
                    padding: '7px 12px', 
                    borderRadius: '10px' 
                  }}
                  title="View Account Role"
                >
                  <User size={14} style={{ marginRight: '4px', color: 'var(--digital-blue-light)' }} />
                  <span className="profile-text">{userRole}</span>
                </button>

                <button onClick={handleSignOut} className="btn-secondary signout-btn" style={{ padding: '8px 12px', fontSize: '0.82rem' }} title="Sign Out">
                  <LogOut size={15} />
                  <span className="signout-text">Sign Out</span>
                </button>
              </div>
            ) : (
              <button onClick={() => setIsAuthOpen(true)} className="btn-saffron" style={{ padding: '8px 14px', fontSize: '0.86rem', whiteSpace: 'nowrap' }}>
                <LogIn size={15} /> Sign In
              </button>
            )}

            {/* Mobile Hamburger Toggle */}
            {session && (
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="btn-secondary mobile-menu-btn"
                style={{ padding: '8px 10px' }}
              >
                {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {session && isMobileMenuOpen && (
          <div
            style={{
              padding: '16px 20px',
              borderTop: '1px solid var(--border-subtle)',
              background: 'rgba(11, 18, 32, 0.98)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            {userRole === 'admin' && (
              <button 
                onClick={() => { setActiveTab('admin'); setIsMobileMenuOpen(false); }} 
                className={activeTab === 'admin' ? 'btn-primary' : 'btn-secondary'} 
                style={{ width: '100%', justifyContent: 'flex-start', color: '#F87171' }}
              >
                <ShieldAlert size={16} /> Admin Panel
              </button>
            )}

            {(userRole === 'issuer' || userRole === 'admin') && (
              <button 
                onClick={() => { setActiveTab('issuer'); setIsMobileMenuOpen(false); }} 
                className={activeTab === 'issuer' ? 'btn-primary' : 'btn-secondary'} 
                style={{ width: '100%', justifyContent: 'flex-start' }}
              >
                <UserCheck size={16} /> Issuer Portal
              </button>
            )}

            {(userRole === 'verifier' || userRole === 'issuer' || userRole === 'admin') && (
              <button 
                onClick={() => { setActiveTab('verifier'); setIsMobileMenuOpen(false); }} 
                className={activeTab === 'verifier' ? 'btn-primary' : 'btn-secondary'} 
                style={{ width: '100%', justifyContent: 'flex-start' }}
              >
                <Scan size={16} /> Verifier Terminal
              </button>
            )}

            {(userRole === 'user' || userRole === 'issuer' || userRole === 'admin') && (
              <button 
                onClick={() => { setActiveTab('wallet'); setIsMobileMenuOpen(false); }} 
                className={activeTab === 'wallet' ? 'btn-primary' : 'btn-secondary'} 
                style={{ width: '100%', justifyContent: 'flex-start' }}
              >
                <Wallet size={16} /> Holder Wallet
              </button>
            )}

            <button 
              onClick={() => { setActiveTab('explorer'); setIsMobileMenuOpen(false); }} 
              className={activeTab === 'explorer' ? 'btn-primary' : 'btn-secondary'} 
              style={{ width: '100%', justifyContent: 'flex-start' }}
            >
              <Blocks size={16} /> Audit Explorer
            </button>
          </div>
        )}
      </header>

      {/* Main Content Viewport */}
      <main style={{ flex: 1, maxWidth: '1320px', width: '100%', margin: '0 auto', padding: '36px 24px' }}>
        {activeTab === 'landing' && (
          <LandingPage 
            onNavigateTab={(tab) => handleProtectedNavigate(tab)} 
            onOpenAuth={() => setIsAuthOpen(true)} 
          />
        )}
        {activeTab === 'verifier' && <VerifierPortal />}
        {activeTab === 'explorer' && <BlockchainExplorer />}
        {activeTab === 'wallet' && session && <HolderWallet user={session?.user} />}
        {activeTab === 'issuer' && (userRole === 'issuer' || userRole === 'admin') && <IssuerPortal onCredentialIssued={() => {}} />}
        {activeTab === 'admin' && userRole === 'admin' && <AdminPortal />}
      </main>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onAuthSuccess={(user) => {
          const role = user.user_metadata?.role || 'user';
          setUserRole(role);
          if (role === 'admin') setActiveTab('admin');
          else if (role === 'issuer') setActiveTab('issuer');
          else if (role === 'verifier') setActiveTab('verifier');
          else setActiveTab('wallet');
        }} 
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
            <div><div className="vc-footer-brand"><span className="vc-footer-mark"><Shield size={20}/></span>VeriChain.</div><p>A decentralized identity platform connecting credential holders, issuers and verifiers through cryptographic trust.</p><span className="vc-footer-label">SIH 2026 / TEAM LARPTHON</span></div>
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
