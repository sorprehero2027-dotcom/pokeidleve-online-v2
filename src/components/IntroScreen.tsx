import React, { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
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
  onSelectServer: (serverId: ServerId) => void;
  onLogout: () => void;
  onStartGame: () => void;
  bgImageUrl?: string;
}

const DEFAULT_INTRO_ART =
  './assets/aistudio/Gemini_Generated_Image_eq2p5keq2p5keq2p_33f27e72.jfif';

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

  const canEnter = Boolean(currentAccount && selectedServer === 'official_beta');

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
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#061224]">
      {/* Blurred atmospheric fill on ultra-wide or tall viewports */}
      <img
        src={artworkUrl}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-45 pointer-events-none"
      />

      {/* Exact 16:9 stage so logo, middle auth window, and bottom ENTRAR plaque stay aligned */}
      <div className="relative z-10 w-[min(100vw,177.7778vh)] h-[min(100vh,56.25vw)] shadow-2xl select-none">
        <img
          src={artworkUrl}
          alt="PokeIdleVe Online"
          className="w-full h-full object-fill block"
        />

        {/* Compact Centered Window between Logo and ENTRAR button */}
        <div className="absolute left-1/2 -translate-x-1/2 top-[35%] w-[min(90%,392px)] rounded-2xl bg-[#051428]/92 backdrop-blur-md border border-cyan-400/55 shadow-[0_14px_38px_rgba(0,0,0,0.72)] p-3.5 text-white">
          {!currentAccount ? (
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
                        ? 'Conectando con la nube...'
                        : 'Continuar con Google (Nube)'}
                    </span>
                  </button>

                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold">
                    <span className="h-px flex-1 bg-cyan-500/25" />
                    <span>o cuenta local en este equipo</span>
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
                      placeholder="ID o Usuario"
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

                  {authError && (
                    <div className="text-[11px] font-bold text-rose-300 bg-rose-950/60 border border-rose-500/45 rounded-lg px-2.5 py-1">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 font-display font-extrabold text-xs tracking-wide cursor-pointer shadow"
                  >
                    Ingresar a mi Cuenta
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
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-display font-extrabold text-xs tracking-wide cursor-pointer shadow"
                  >
                    Crear Cuenta Nueva (Desde 0)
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
                    {isCloudAccount && (
                      <span className="inline-flex items-center gap-0.5 text-emerald-300 font-extrabold normal-case">
                        <Cloud className="w-3 h-3" />
                        · Nube Activa
                      </span>
                    )}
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
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0 shadow-[0_0_8px_#34d399]" />
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-sm text-white tracking-wide">
                        Beta Oficial V1.0
                      </div>
                      <div className="text-[10px] text-cyan-200/85">
                        {isCloudAccount
                          ? 'Kanto & Johto · En línea · Guardado en la nube'
                          : 'Kanto & Johto · En línea · Guardado por cuenta'}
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
                  : 'Haz clic en "Beta Oficial V1.0" para habilitar el botón ENTRAR'}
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
              : 'Inicia sesión o regístrate y elige el servidor Beta Oficial V1.0 primero'
          }
          className={`absolute left-1/2 -translate-x-1/2 bottom-[4.6%] w-[20.6%] h-[10.8%] rounded-xl transition-all duration-150 ${
            canEnter
              ? 'cursor-pointer bg-amber-300/10 ring-2 ring-amber-300/90 shadow-[0_0_28px_rgba(251,191,36,0.65)] hover:bg-amber-300/25 active:scale-[0.97]'
              : 'cursor-not-allowed bg-slate-950/60 border border-slate-500/40'
          }`}
        />
      </div>
    </div>
  );
};
