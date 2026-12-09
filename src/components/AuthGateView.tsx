import { FormEvent, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { ArrowRight, Check, Eye, EyeOff, Lock, LogOut, Mail, Sparkles, UserCheck } from 'lucide-react';
import { GUIDELINE_OPTIONS, HERO_BANNER_IMAGE, STYLE_OPTIONS } from '../data/catalog';
import { auth } from '../firebase';
import { createUserProfile } from '../services/userStore';
import {
  StylePreferenceId,
  UniversityGuidelineId,
  UserProfile,
} from '../types/stylist';

interface AuthGateViewProps {
  firebaseUser: User | null;
  onProfileCreated: (profile: UserProfile) => void;
}

type AuthMode = 'signup' | 'login';

const FACULTY_PRESETS = [
  'Faculty of Computer Science & IT (FSKTM)',
  'Faculty of Engineering (FK)',
  'Faculty of Science (FS)',
  'School of Business & Economics (SPE)',
  'Faculty of Human Ecology (FEM)',
  'Faculty of Modern Languages & Comm. (FBMK)',
  'Faculty of Agriculture (FP)',
];

function mapFirebaseAuthError(code: string | undefined, message: string): {
  text: string;
  needsConsoleEmailEnable?: boolean;
} {
  switch (code) {
    case 'auth/operation-not-allowed':
    case 'auth/admin-restricted-operation':
      return {
        text: 'Email/Password sign-in is not yet enabled on this Firebase project. Enable Email/Password under Firebase Console → Authentication → Sign-in method, or use Continue with Google below.',
        needsConsoleEmailEnable: true,
      };
    case 'auth/email-already-in-use':
      return {
        text: 'An account with this email already exists. Switch to Log In above to sign in with your password.',
      };
    case 'auth/invalid-email':
      return { text: 'Please enter a valid email address.' };
    case 'auth/weak-password':
      return { text: 'Password must be at least 6 characters long.' };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        text: 'Incorrect email or password. First time here? Switch to Sign Up to create your profile using your email.',
      };
    case 'auth/too-many-requests':
      return { text: 'Too many attempts. Please wait a moment and try again.' };
    case 'auth/popup-closed-by-user':
      return { text: 'Google sign-in popup was closed before completing.' };
    default:
      return { text: message || 'Unable to sign in right now. Please try again.' };
  }
}

export function AuthGateView({ firebaseUser, onProfileCreated }: AuthGateViewProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<{
    text: string;
    needsConsoleEmailEnable?: boolean;
  } | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Profile creation state (Step 2 once signed in without profile)
  const initialName =
    firebaseUser?.displayName ||
    (firebaseUser?.email ? firebaseUser.email.split('@')[0].replace(/[._-]+/g, ' ') : '');
  const [displayName, setDisplayName] = useState(initialName);
  const [faculty, setFaculty] = useState(FACULTY_PRESETS[0]);
  const [defaultGuideline, setDefaultGuideline] =
    useState<UniversityGuidelineId>('campus-casual');
  const [defaultStyle, setDefaultStyle] = useState<StylePreferenceId>('all');
  const [showHijabSuggestions, setShowHijabSuggestions] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setAuthError({ text: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6) {
      setAuthError({ text: 'Password must be at least 6 characters.' });
      return;
    }

    setIsSubmittingAuth(true);
    try {
      if (authMode === 'signup') {
        const credential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        if (!displayName.trim()) {
          setDisplayName(trimmedEmail.split('@')[0].replace(/[._-]+/g, ' '));
        }
        try {
          await sendEmailVerification(credential.user);
        } catch {
          // Non-blocking verification email send
        }
      } else {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
      }
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string; message?: string };
      setAuthError(mapFirebaseAuthError(firebaseErr.code, firebaseErr.message ?? ''));
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setIsSubmittingAuth(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      if (result.user.displayName && !displayName.trim()) {
        setDisplayName(result.user.displayName);
      }
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string; message?: string };
      setAuthError(mapFirebaseAuthError(firebaseErr.code, firebaseErr.message ?? ''));
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleCreateProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setProfileError(null);

    const cleanName = displayName.trim();
    if (!cleanName) {
      setProfileError('Please enter your name to finish creating your profile.');
      return;
    }
    const userEmail = (firebaseUser.email || email).trim();
    if (!userEmail) {
      setProfileError('Your account email is missing. Please sign in again.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const created = await createUserProfile({
        uid: firebaseUser.uid,
        email: userEmail,
        displayName: cleanName,
        faculty: faculty.trim(),
        defaultGuideline,
        defaultStyle,
        tier: 'free',
        billingCycle: 'monthly',
        showHijabSuggestions,
      });
      onProfileCreated(created);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Could not save your profile. Please try again.'
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#141413] flex flex-col">
      <header className="border-b border-[#E5E4DF] bg-white/90 backdrop-blur-sm">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-xl font-bold tracking-tight text-[#141413]">
              PakagapoAtUPM
            </span>
            <span className="hidden sm:inline text-xs font-medium text-[#2B4C3B]">
              PAKAGAPO by SEK KITO JANGE PECOH CO.
            </span>
          </div>
          <span className="text-xs font-medium text-[#5C5B57]">
            {firebaseUser ? 'Step 2 of 2 · Create Student Profile' : 'Step 1 of 2 · Student Sign In'}
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Editorial Introduction */}
        <section className="lg:col-span-6 space-y-6 order-2 lg:order-1">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2B4C3B]">
              UPM Campus Daily Outfit Stylist
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141413] leading-[1.12]">
              Sign in and create your student profile to unlock today&apos;s campus looks.
            </h1>
            <p className="text-[15px] text-[#5C5B57] leading-relaxed max-w-xl">
              First time visiting PakagapoAtUPM? Sign up with your email and password first, then
              create your own profile using your email so your dress-code rules, hijab preferences,
              and saved lookbook travel with you.
            </p>
          </div>

          <div className="rounded-xl overflow-hidden border border-[#E5E4DF] bg-white">
            <div className="aspect-[16/9] bg-[#ECEBE6] overflow-hidden">
              <img
                src={HERO_BANNER_IMAGE}
                alt="Curated student wardrobe rack featuring sage matcha knitwear, blush cardigan, cream linen shirts, and denim"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-[#ECEBE6] text-xs text-[#494844]">
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                <span>Campus weather &amp; UPM dress-code matching</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                <span>Coordinated hijab &amp; trendy color palettes</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                <span>5% Premium savings at Panda Eyes &amp; Brands Outlet</span>
              </div>
            </div>
          </div>
        </section>

        {/* Right Sign Up / Log In / Profile Creation Card */}
        <section className="lg:col-span-6 order-1 lg:order-2">
          <div className="bg-white border border-[#E5E4DF] rounded-xl p-6 sm:p-8 shadow-sm max-w-lg mx-auto lg:ml-auto">
            {!firebaseUser ? (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div
                    className="grid grid-cols-2 gap-1.5 bg-[#F3F2EE] p-1 rounded-lg"
                    role="tablist"
                    aria-label="Account authentication mode"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authMode === 'signup'}
                      onClick={() => {
                        setAuthMode('signup');
                        setAuthError(null);
                      }}
                      className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors ${
                        authMode === 'signup'
                          ? 'bg-white text-[#141413] shadow-xs'
                          : 'text-[#5C5B57] hover:text-[#141413]'
                      }`}
                    >
                      Sign Up (First Time)
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authMode === 'login'}
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError(null);
                      }}
                      className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors ${
                        authMode === 'login'
                          ? 'bg-white text-[#141413] shadow-xs'
                          : 'text-[#5C5B57] hover:text-[#141413]'
                      }`}
                    >
                      Log In
                    </button>
                  </div>

                  <div className="pt-2">
                    <h2 className="font-display text-2xl font-semibold text-[#141413]">
                      {authMode === 'signup'
                        ? 'Create your account'
                        : 'Welcome back'}
                    </h2>
                    <p className="text-xs text-[#5C5B57] mt-1">
                      {authMode === 'signup'
                        ? 'Enter your email and password, then create your own profile using your email.'
                        : 'Log in with your email and password, or switch to Sign Up to create your own profile using your email.'}
                    </p>
                  </div>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-[#FDF2F4] border border-[#F2CFD6] text-xs text-[#881D38] space-y-1.5"
                  >
                    <p className="font-medium">{authError.text}</p>
                    {authError.needsConsoleEmailEnable && (
                      <p className="text-[11px] text-[#6B2135]">
                        Owner note: Open Firebase Console → Authentication → Sign-in method → Enable
                        Email/Password so students can register directly with email &amp; password.
                      </p>
                    )}
                  </div>
                )}

                <form onSubmit={handleEmailAuth} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-email"
                      className="block text-xs font-semibold text-[#141413]"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#7A7872] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="student@upm.edu.my"
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FAFAF8] border border-[#D9D8D2] focus:border-[#2B4C3B] focus:bg-white rounded-lg outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-semibold text-[#141413]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#7A7872] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full pl-9 pr-10 py-2.5 text-sm bg-[#FAFAF8] border border-[#D9D8D2] focus:border-[#2B4C3B] focus:bg-white rounded-lg outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#7A7872] hover:text-[#141413]"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingAuth}
                    className="w-full py-2.5 px-4 bg-[#2B4C3B] hover:bg-[#213B2D] disabled:opacity-60 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {isSubmittingAuth
                      ? 'Please wait...'
                      : authMode === 'signup'
                        ? 'Create Your Profile Using Email'
                        : 'Sign In with Email'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-[#E5E4DF]" />
                  <span className="shrink mx-3 text-[11px] font-medium uppercase tracking-wider text-[#7A7872]">
                    or
                  </span>
                  <div className="flex-grow border-t border-[#E5E4DF]" />
                </div>

                <button
                  type="button"
                  disabled={isSubmittingAuth}
                  onClick={handleGoogleSignIn}
                  className="w-full py-2.5 px-4 bg-white border border-[#D9D8D2] hover:border-[#141413] disabled:opacity-60 text-[#141413] text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-[#2B4C3B]" />
                  Continue with Google
                </button>

                <p className="text-xs text-center text-[#5C5B57]">
                  {authMode === 'signup' ? (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('login');
                          setAuthError(null);
                        }}
                        className="font-semibold text-[#2B4C3B] hover:underline"
                      >
                        Log in instead
                      </button>
                    </>
                  ) : (
                    <>
                      First time using PakagapoAtUPM?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('signup');
                          setAuthError(null);
                        }}
                        className="font-semibold text-[#2B4C3B] hover:underline"
                      >
                        Create your own profile using email
                      </button>
                    </>
                  )}
                </p>
              </div>
            ) : (
              /* Stage 2: Create Student Profile after signing in */
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B4C3B]">
                      <UserCheck className="w-4 h-4" />
                      <span>Almost there · Step 2 of 2</span>
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-[#141413] mt-1">
                      Create your own profile
                    </h2>
                    <p className="text-xs text-[#5C5B57] mt-1">
                      Complete your student profile linked to your email so we can personalize your
                      daily campus looks.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOut(auth)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#5C5B57] hover:text-[#141413] shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Switch Account
                  </button>
                </div>

                {profileError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-[#FDF2F4] border border-[#F2CFD6] text-xs text-[#881D38]"
                  >
                    {profileError}
                  </div>
                )}

                <form onSubmit={handleCreateProfile} className="space-y-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-[#141413]">
                      Account Email
                    </label>
                    <div className="px-3 py-2 text-sm bg-[#F3F2EE] border border-[#E5E4DF] rounded-lg text-[#494844] flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#2B4C3B] shrink-0" />
                      <span className="truncate">{firebaseUser.email}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="profile-name"
                      className="block text-xs font-semibold text-[#141413]"
                    >
                      Your Name / Campus Nickname
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      required
                      maxLength={80}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Haifa Wani"
                      className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#D9D8D2] focus:border-[#2B4C3B] focus:bg-white rounded-lg outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="profile-faculty"
                      className="block text-xs font-semibold text-[#141413]"
                    >
                      Faculty / Programme
                    </label>
                    <select
                      id="profile-faculty"
                      value={faculty}
                      onChange={(e) => setFaculty(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#D9D8D2] focus:border-[#2B4C3B] focus:bg-white rounded-lg outline-none"
                    >
                      {FACULTY_PRESETS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                      <option value="Other UPM Faculty">Other UPM Faculty</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="profile-guideline"
                        className="block text-xs font-semibold text-[#141413]"
                      >
                        Default Dress Code
                      </label>
                      <select
                        id="profile-guideline"
                        value={defaultGuideline}
                        onChange={(e) =>
                          setDefaultGuideline(e.target.value as UniversityGuidelineId)
                        }
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#D9D8D2] focus:border-[#2B4C3B] focus:bg-white rounded-lg outline-none"
                      >
                        {GUIDELINE_OPTIONS.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="profile-style"
                        className="block text-xs font-semibold text-[#141413]"
                      >
                        Preferred Style
                      </label>
                      <select
                        id="profile-style"
                        value={defaultStyle}
                        onChange={(e) =>
                          setDefaultStyle(e.target.value as StylePreferenceId)
                        }
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#D9D8D2] focus:border-[#2B4C3B] focus:bg-white rounded-lg outline-none"
                      >
                        {STYLE_OPTIONS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F6F8F6] border border-[#DCE6DF] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showHijabSuggestions}
                      onChange={(e) => setShowHijabSuggestions(e.target.checked)}
                      className="mt-0.5 accent-[#2B4C3B]"
                    />
                    <span className="text-xs text-[#353532]">
                      Show coordinated hijab shade &amp; fabric suggestions on outfit cards
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="w-full py-2.5 px-4 bg-[#2B4C3B] hover:bg-[#213B2D] disabled:opacity-60 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {isSavingProfile
                      ? 'Saving Profile...'
                      : 'Create Profile & Sign In'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
