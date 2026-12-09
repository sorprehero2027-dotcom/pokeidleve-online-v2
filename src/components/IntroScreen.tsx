import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Server,
  User,
  UserPlus,
} from 'lucide-react';
import { CharacterGender, ServerId, UserAccountRecord } from '../data/gameTypes';

interface IntroScreenProps {
  currentAccount: UserAccountRecord | null;
  knownUsernames: string[];
  selectedServer: ServerId | null;
  authError: string | null;
  onClearAuthError: () => void;
  onLogin: (username: string, password: string) => void;
  onRegister: (payload: {
    username: string;
    password: string;
    email: string;
    gender: CharacterGender;
  }) => void;
  onGoogleSignIn?: () => void;
  cloudAuthBusy?: boolean;
  isCloudAccount?: boolean;
  pendingVerificationEmail?: string | null;
  authNotice?: string | null;
  onCheckEmailVerified?: () => void;
  onResendVerification?: () => void;
  onCancelPendingVerification?: () => void;
  onSendPasswordReset?: (email: string) => void;
  onSelectServer: (serverId: ServerId) => void;
  onLogout: () => void;
  onStartGame: () => void;
  bgImageUrl?: string;
}

const DEFAULT_INTRO_ART =
  './assets/aistudio/Gemini_Generated_Image_eq2p5keq2p5keq2p_33f27e72.jfif';

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
  warm: boolean;
}

interface SkyCloudWisp {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  alpha: number;
}

export const IntroScreen: React.FC<IntroScreenProps> = ({
  currentAccount,
  knownUsernames,
  selectedServer,
  authError,
  onClearAuthError,
  onLogin,
  onRegister,
  onGoogleSignIn,
  cloudAuthBusy = false,
  isCloudAccount = false,
  pendingVerificationEmail = null,
  authNotice = null,
  onCheckEmailVerified,
  onResendVerification,
  onCancelPendingVerification,
  onSendPasswordReset,
  onSelectServer,
  onLogout,
  onStartGame,
  bgImageUrl,
}) => {
  const artworkUrl = bgImageUrl ?? DEFAULT_INTRO_ART;
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const [regUser, setRegUser] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regGender, setRegGender] = useState<CharacterGender>('male');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const bgParallaxRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const canEnter = Boolean(currentAccount && selectedServer === 'official_beta');

  // Smooth living wallpaper ambient animation: volumetric sunrise rays, soft clouds,
  // sunlit valley river shimmer, floating golden pollen/fireflies, and calm pointer parallax
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const motes: AmbientMote[] = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 0.6180339) % 1,
      y: 0.14 + ((i * 0.381966) % 0.8),
      vx: ((i % 5) - 2) * 0.004 + 0.003,
      vy: -(0.008 + (i % 4) * 0.003),
      size: 1.5 + (i % 3) * 0.85,
      phase: i * 1.13,
      speed: 0.9 + (i % 4) * 0.32,
      warm: i % 3 !== 0,
    }));

    const clouds: SkyCloudWisp[] = [
      { x: 0.08, y: 0.14, w: 0.24, h: 0.055, speed: 0.0038, alpha: 0.16 },
      { x: 0.62, y: 0.11, w: 0.28, h: 0.06, speed: 0.0029, alpha: 0.14 },
      { x: 0.34, y: 0.2, w: 0.2, h: 0.042, speed: 0.0046, alpha: 0.11 },
      { x: 0.84, y: 0.19, w: 0.22, h: 0.048, speed: 0.0033, alpha: 0.13 },
    ];

    let targetPanX = 0;
    let targetPanY = 0;
    let curPanX = 0;
    let curPanY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (reduceMotion) return;
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      targetPanX = -nx * 7;
      targetPanY = -ny * 5;
    };

    const handlePointerLeave = () => {
      targetPanX = 0;
      targetPanY = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    let rafId = 0;
    let lastTime = performance.now();

    const syncSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const nextW = Math.max(320, Math.round(rect.width * dpr));
      const nextH = Math.max(180, Math.round(rect.height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
    };

    syncSize();
    window.addEventListener('resize', syncSize);

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now * 0.001;

      syncSize();
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Gentle damped pointer parallax on the painted wallpaper layer
      if (!reduceMotion && bgParallaxRef.current) {
        curPanX += (targetPanX - curPanX) * 0.06;
        curPanY += (targetPanY - curPanY) * 0.06;
        bgParallaxRef.current.style.transform = `translate3d(${curPanX.toFixed(2)}px, ${curPanY.toFixed(2)}px, 0)`;
      }

      const sunX = w * 0.495;
      const sunY = h * 0.29;

      // 1. Soft breathing golden horizon bloom + rotating sunbeams
      const sunPulse = reduceMotion ? 0.5 : 0.5 + 0.5 * Math.sin(t * 0.85);
      const bloomGrad = ctx.createRadialGradient(
        sunX,
        sunY,
        w * 0.015,
        sunX,
        sunY,
        w * 0.36
      );
      bloomGrad.addColorStop(0, `rgba(254, 243, 199, ${(0.22 + sunPulse * 0.09).toFixed(3)})`);
      bloomGrad.addColorStop(0.45, `rgba(251, 191, 36, ${(0.11 + sunPulse * 0.05).toFixed(3)})`);
      bloomGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = bloomGrad;
      ctx.fillRect(0, 0, w, h);

      if (!reduceMotion) {
        ctx.save();
        ctx.translate(sunX, sunY);
        const rayCount = 7;
        for (let r = 0; r < rayCount; r++) {
          const baseAng = (r / rayCount) * Math.PI * 1.15 - Math.PI * 0.08;
          const sway = Math.sin(t * 0.24 + r * 1.3) * 0.06;
          const ang = baseAng + sway;
          const spread = 0.055 + (r % 2) * 0.025;
          const len = w * (0.42 + (r % 3) * 0.07);
          const alpha = 0.042 + 0.024 * Math.sin(t * 0.65 + r * 1.9);

          const rayGrad = ctx.createLinearGradient(0, 0, Math.cos(ang) * len, Math.sin(ang) * len);
          rayGrad.addColorStop(0, `rgba(255, 248, 214, ${alpha.toFixed(3)})`);
          rayGrad.addColorStop(1, 'rgba(255, 248, 214, 0)');
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang - spread) * len, Math.sin(ang - spread) * len);
          ctx.lineTo(Math.cos(ang + spread) * len, Math.sin(ang + spread) * len);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 2. Drifting painted sky cloud wisps + valley morning mist
      for (const cl of clouds) {
        if (!reduceMotion) {
          cl.x += cl.speed * dt;
          if (cl.x - cl.w * 0.6 > 1.05) cl.x = -cl.w * 0.6;
        }
        const cx = cl.x * w;
        const cy = cl.y * h + (reduceMotion ? 0 : Math.sin(t * 0.35 + cl.x * 5) * h * 0.004);
        const rx = cl.w * w * 0.5;
        const ry = cl.h * h * 0.5;
        const cg = ctx.createRadialGradient(cx, cy, rx * 0.12, cx, cy, rx);
        cg.addColorStop(0, `rgba(255, 244, 214, ${cl.alpha})`);
        cg.addColorStop(0.55, `rgba(254, 215, 170, ${(cl.alpha * 0.45).toFixed(3)})`);
        cg.addColorStop(1, 'rgba(254, 215, 170, 0)');
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ry / Math.max(1, rx));
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Subtle shimmering valley river reflection glints
      if (!reduceMotion) {
        for (let g = 0; g < 8; g++) {
          const rx = w * (0.43 + ((g * 0.023) % 0.16));
          const ry = h * (0.37 + g * 0.015);
          const wave = Math.max(0, Math.sin(t * 2.1 + g * 1.4));
          ctx.fillStyle = `rgba(255, 251, 224, ${(0.08 + wave * 0.22).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(
            rx + Math.sin(t * 1.2 + g) * w * 0.003,
            ry,
            w * (0.008 + wave * 0.006),
            h * 0.0022,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      // 3. Soft warm ember glow by Charmander's tail & distant Charizard flame
      if (!reduceMotion) {
        const emberSites = [
          { px: 0.325, py: 0.72, r: 0.026, phase: 0.4 },
          { px: 0.145, py: 0.425, r: 0.02, phase: 2.1 },
        ];
        for (const site of emberSites) {
          const flk = 0.65 + 0.35 * Math.sin(t * 4.4 + site.phase);
          const ex = site.px * w;
          const ey = site.py * h;
          const er = site.r * w * (0.9 + flk * 0.22);
          const eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, er);
          eg.addColorStop(0, `rgba(251, 146, 60, ${(0.24 * flk).toFixed(3)})`);
          eg.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = eg;
          ctx.beginPath();
          ctx.arc(ex, ey, er, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Distant serene bird silhouettes gliding gently across the mountain valley
      if (!reduceMotion) {
        for (let b = 0; b < 3; b++) {
          const cycle = (t * 0.026 + b * 0.28) % 1;
          const bx = w * (0.12 + cycle * 0.76);
          const by = h * (0.21 + b * 0.022 + Math.sin(t * 0.7 + b) * 0.008);
          const wing = Math.sin(t * 4.2 + b * 1.7) * h * 0.0045;
          const span = w * 0.007;
          ctx.strokeStyle = 'rgba(42, 34, 58, 0.38)';
          ctx.lineWidth = Math.max(1.2, w * 0.0012);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(bx - span, by - wing);
          ctx.quadraticCurveTo(bx - span * 0.4, by - Math.abs(wing) * 0.6, bx, by);
          ctx.quadraticCurveTo(bx + span * 0.4, by - Math.abs(wing) * 0.6, bx + span, by - wing);
          ctx.stroke();
        }
      }

      // 5. Floating golden meadow pollen, fireflies, and sakura-light sparkles
      for (const m of motes) {
        if (!reduceMotion) {
          m.x += (m.vx + Math.sin(t * 0.6 + m.phase) * 0.0045) * dt;
          m.y += m.vy * dt;
          if (m.y < 0.08) {
            m.y = 0.94;
            m.x = (m.x + 0.37) % 1;
          }
          if (m.x > 1.02) m.x = -0.02;
          if (m.x < -0.02) m.x = 1.02;
        }
        // Keep central auth modal clean while framing left/right flora and top/bottom edges
        const inModalZone = m.x > 0.36 && m.x < 0.64 && m.y > 0.34 && m.y < 0.82;
        if (inModalZone) continue;

        const mx = m.x * w;
        const my = m.y * h;
        const glow = reduceMotion ? 0.6 : 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(t * m.speed + m.phase));
        const r = m.size * (w / 1280);
        const halo = ctx.createRadialGradient(mx, my, 0, mx, my, r * 3.4);
        halo.addColorStop(
          0,
          m.warm
            ? `rgba(254, 240, 138, ${(0.82 * glow).toFixed(3)})`
            : `rgba(186, 230, 253, ${(0.72 * glow).toFixed(3)})`
        );
        halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, r * 3.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = m.warm
          ? `rgba(255, 251, 235, ${(0.9 * glow).toFixed(3)})`
          : `rgba(224, 242, 254, ${(0.85 * glow).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, Math.max(1, r * 0.85), 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', syncSize);
    };
  }, []);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(loginUser, loginPass);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRegister({
      username: regUser,
      password: regPass,
      email: regEmail,
      gender: regGender,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#051020]">
      {/* Blurred atmospheric fill on ultra-wide or tall viewports with calm motion */}
      <img
        src={artworkUrl}
        alt=""
        aria-hidden="true"
        className="animate-intro-backdrop absolute inset-0 w-full h-full object-cover blur-xl opacity-45 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(251,191,36,0.14),rgba(5,16,32,0.72)_68%)]"
      />

      {/* Exact 16:9 stage so logo, middle auth window, and bottom ENTRAR plaque stay aligned */}
      <div
        ref={stageRef}
        className="relative z-10 w-[min(100vw,177.7778vh)] h-[min(100vh,56.25vw)] shadow-2xl select-none overflow-hidden"
      >
        {/* Calm living wallpaper breathing + pointer parallax layer */}
        <div
          ref={bgParallaxRef}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={artworkUrl}
            alt="PokeIdleVe Online"
            className="animate-intro-breathe w-full h-full object-fill block"
          />
        </div>

        {/* Soft warm horizon halo synced behind logo & valley */}
        <div
          aria-hidden="true"
          className="animate-intro-sun pointer-events-none absolute left-1/2 top-[16%] -translate-x-1/2 w-[56%] h-[30%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(254,240,138,0.22)_0%,rgba(251,191,36,0.08)_48%,transparent_75%)] mix-blend-screen"
        />

        {/* Real-time 60fps living landscape canvas overlay */}
        <canvas
          ref={fxCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
        />

        {/* Subtle vignette framing so central window & bottom button remain crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_90px_rgba(4,12,26,0.45)]"
        />

        {/* Compact Centered Window between Logo and ENTRAR button */}
        <div className="absolute left-1/2 -translate-x-1/2 top-[35%] w-[min(90%,392px)] rounded-2xl bg-[#051428]/92 backdrop-blur-md border border-cyan-400/55 shadow-[0_14px_38px_rgba(0,0,0,0.72)] p-3.5 text-white">
          {!currentAccount && pendingVerificationEmail ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-amber-300 font-display font-extrabold text-sm">
                <Mail className="w-4 h-4 shrink-0" />
                <span>Verifica tu Correo en la Nube</span>
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed">
                Enviamos un enlace de confirmación a{' '}
                <strong className="text-cyan-300">{pendingVerificationEmail}</strong>. Ábrelo desde tu bandeja (o Spam) para activar tu sincronización en la nube.
              </p>
              {authNotice && (
                <div className="text-[11px] font-bold text-emerald-200 bg-emerald-950/60 border border-emerald-500/45 rounded-lg px-2.5 py-1.5">
                  {authNotice}
                </div>
              )}
              {authError && (
                <div className="text-[11px] font-bold text-rose-300 bg-rose-950/60 border border-rose-500/45 rounded-lg px-2.5 py-1.5">
                  {authError}
                </div>
              )}
              <button
                type="button"
                disabled={cloudAuthBusy}
                onClick={() => onCheckEmailVerified?.()}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 disabled:opacity-60 text-slate-950 font-display font-extrabold text-xs tracking-wide cursor-pointer shadow"
              >
                {cloudAuthBusy ? 'Verificando...' : 'Ya verifiqué mi correo · Entrar'}
              </button>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={cloudAuthBusy}
                  onClick={() => onResendVerification?.()}
                  className="py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-[11px] font-bold text-cyan-200 cursor-pointer disabled:opacity-60"
                >
                  Reenviar correo
                </button>
                <button
                  type="button"
                  disabled={cloudAuthBusy}
                  onClick={() => onCancelPendingVerification?.()}
                  className="py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-600 text-[11px] font-bold text-slate-300 cursor-pointer"
                >
                  Cambiar cuenta
                </button>
              </div>
            </div>
          ) : !currentAccount ? (
            <div className="space-y-2">
              {onGoogleSignIn && (
                <>
                  <button
                    type="button"
                    disabled={cloudAuthBusy}
                    onClick={() => {
                      onClearAuthError();
                      onGoogleSignIn();
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-65 text-slate-900 font-display font-extrabold text-xs tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow transition-colors"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                      />
                    </svg>
                    <span>
                      {cloudAuthBusy
                        ? 'Conectando con Google...'
                        : 'Continuar con Google'}
                    </span>
                  </button>

                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold">
                    <span className="h-px flex-1 bg-cyan-500/25" />
                    <span>o ingresa / regístrate en la nube</span>
                    <span className="h-px flex-1 bg-cyan-500/25" />
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-cyan-500/25">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    onClearAuthError();
                  }}
                  className={`py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    authTab === 'login'
                      ? 'bg-cyan-500 text-slate-950 shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Ingresar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    onClearAuthError();
                  }}
                  className={`py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    authTab === 'register'
                      ? 'bg-amber-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Registrarse</span>
                </button>
              </div>

              {authTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-2">
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-cyan-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={loginUser}
                      onChange={(e) => {
                        setLoginUser(e.target.value);
                        if (authError) onClearAuthError();
                      }}
                      placeholder="Correo electrónico o usuario"
                      autoComplete="username"
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950/90 border border-cyan-500/40 focus:border-amber-300 focus:outline-none text-xs font-semibold text-white placeholder:text-slate-400"
                    />
                  </div>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-cyan-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      value={loginPass}
                      onChange={(e) => {
                        setLoginPass(e.target.value);
                        if (authError) onClearAuthError();
                      }}
                      placeholder="Contraseña"
                      autoComplete="current-password"
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950/90 border border-cyan-500/40 focus:border-amber-300 focus:outline-none text-xs font-semibold text-white placeholder:text-slate-400"
                    />
                  </div>

                  {knownUsernames.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 pt-0.5">
                      <span className="text-[10px] text-slate-400">Cuentas:</span>
                      {knownUsernames.slice(0, 4).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setLoginUser(u)}
                          className="px-1.5 py-0.5 rounded bg-slate-900 border border-cyan-500/30 hover:border-cyan-300 text-[10px] text-cyan-200 font-semibold cursor-pointer"
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  )}

                  {onSendPasswordReset && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={cloudAuthBusy}
                        onClick={() => onSendPasswordReset(loginUser)}
                        className="text-[10px] text-cyan-300 hover:text-amber-300 font-semibold cursor-pointer"
                      >
                        ¿Olvidaste tu contraseña?
                      </button>
                    </div>
                  )}

                  {authNotice && (
                    <div className="text-[11px] font-bold text-emerald-200 bg-emerald-950/60 border border-emerald-500/45 rounded-lg px-2.5 py-1">
                      {authNotice}
                    </div>
                  )}

                  {authError && (
                    <div className="text-[11px] font-bold text-rose-300 bg-rose-950/60 border border-rose-500/45 rounded-lg px-2.5 py-1">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={cloudAuthBusy}
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 disabled:opacity-65 text-slate-950 font-display font-extrabold text-xs tracking-wide cursor-pointer shadow"
                  >
                    {cloudAuthBusy ? 'Conectando...' : 'Ingresar a mi Cuenta'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-1.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-amber-300 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        maxLength={16}
                        value={regUser}
                        onChange={(e) => {
                          setRegUser(e.target.value);
                          if (authError) onClearAuthError();
                        }}
                        placeholder="Usuario"
                        className="w-full pl-8 pr-2 py-1.5 rounded-lg bg-slate-950/90 border border-cyan-500/40 focus:border-amber-300 focus:outline-none text-xs font-semibold text-white placeholder:text-slate-400"
                      />
                    </div>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 text-amber-300 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="password"
                        value={regPass}
                        onChange={(e) => {
                          setRegPass(e.target.value);
                          if (authError) onClearAuthError();
                        }}
                        placeholder="Contraseña"
                        className="w-full pl-8 pr-2 py-1.5 rounded-lg bg-slate-950/90 border border-cyan-500/40 focus:border-amber-300 focus:outline-none text-xs font-semibold text-white placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-amber-300 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => {
                        setRegEmail(e.target.value);
                        if (authError) onClearAuthError();
                      }}
                      placeholder="Correo electrónico"
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950/90 border border-cyan-500/40 focus:border-amber-300 focus:outline-none text-xs font-semibold text-white placeholder:text-slate-400"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRegGender('male')}
                      className={`py-1.5 rounded-lg border text-[11px] font-extrabold cursor-pointer transition-colors ${
                        regGender === 'male'
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                          : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:border-cyan-400'
                      }`}
                    >
                      ♂ Chico
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegGender('female')}
                      className={`py-1.5 rounded-lg border text-[11px] font-extrabold cursor-pointer transition-colors ${
                        regGender === 'female'
                          ? 'bg-pink-400 text-slate-950 border-pink-200'
                          : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:border-pink-300'
                      }`}
                    >
                      ♀ Chica
                    </button>
                  </div>

                  {authError && (
                    <div className="text-[11px] font-bold text-rose-300 bg-rose-950/60 border border-rose-500/45 rounded-lg px-2.5 py-1">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={cloudAuthBusy}
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 disabled:opacity-65 text-slate-950 font-display font-extrabold text-xs tracking-wide cursor-pointer shadow"
                  >
                    {cloudAuthBusy ? 'Creando cuenta en la nube...' : 'Crear Cuenta en la Nube'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-cyan-500/25">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-cyan-300 font-bold">
                    <span>Cuenta Conectada</span>
                  </div>
                  <div className="text-sm font-extrabold text-white truncate">
                    {currentAccount.username}{' '}
                    <span className="text-[11px] font-semibold text-amber-300">
                      ({currentAccount.gender === 'female' ? '♀ Chica' : '♂ Chico'})
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-rose-400 text-[10px] font-bold text-slate-300 hover:text-rose-200 flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Cambiar</span>
                </button>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-300 uppercase tracking-wider mb-1.5">
                  <Server className="w-3.5 h-3.5" />
                  <span>¡Elige el Servidor!</span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectServer('official_beta')}
                  className={`w-full p-2.5 rounded-xl border-2 flex items-center justify-between gap-2 text-left cursor-pointer transition-all ${
                    selectedServer === 'official_beta'
                      ? 'bg-emerald-950/65 border-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.28)]'
                      : 'bg-[#091f3d]/95 border-cyan-400/45 hover:border-amber-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_8px_#34d399]" />
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-sm text-white tracking-wide flex items-center gap-1.5">
                        <span>Beta Oficial V2.0</span>
                        {isCloudAccount && (
                          <span className="text-[10px] text-cyan-200 font-semibold">
                            · Nube
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-cyan-200/85">
                        Kanto, Johto & Hoenn · En línea
                      </div>
                    </div>
                  </div>
                  {selectedServer === 'official_beta' ? (
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-400 text-slate-950 text-[10px] font-extrabold flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Elegido</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-300/60 text-amber-200 text-[10px] font-bold shrink-0">
                      Seleccionar
                    </span>
                  )}
                </button>
              </div>

              <div
                className={`text-center text-[11px] font-bold ${
                  canEnter ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {canEnter
                  ? '✓ Servidor listo · Haz clic abajo en ENTRAR para comenzar'
                  : 'Haz clic en "Beta Oficial V2.0" para habilitar el botón ENTRAR'}
              </div>
            </div>
          )}
        </div>

        {/* Exact ENTRAR plaque button in the artwork */}
        <button
          type="button"
          disabled={!canEnter}
          onClick={onStartGame}
          aria-label="Entrar a PokeIdleVe Online"
          title={
            canEnter
              ? 'Entrar a PokeIdleVe Online'
              : 'Inicia sesión o regístrate y elige el servidor Beta Oficial V2.0 primero'
          }
          className={`absolute left-1/2 -translate-x-1/2 bottom-[4.6%] w-[20.6%] h-[10.8%] rounded-xl transition-all duration-150 ${
            canEnter
              ? 'cursor-pointer bg-amber-300/12 ring-2 ring-amber-300/95 shadow-[0_0_30px_rgba(251,191,36,0.72)] hover:bg-amber-300/25 active:scale-[0.97]'
              : 'cursor-not-allowed bg-slate-950/60 border border-slate-500/40'
          }`}
        />
      </div>
    </div>
  );
};
