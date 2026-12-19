import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff, Mail } from "lucide-react";
import { useNavigate, Navigate, Link, useSearchParams } from "react-router-dom";

import { useAuthContext } from "../../firebase/AuthProvider";
import {
  signInWithGoogle,
  registerWithEmail,
  loginWithEmail,
} from "../../firebase/authMethods";

/* shadcn UI primitives */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Button as IconButton } from "@/components/ui/button";
import { useUserStore } from "@/stores/userStore";
import BackBtn from "@/components/BackBtn";

/*
  Production-level validations:
  - Login and register use the same email schema
  - Password rules: min 8, require mix of char classes
*/
const emailSchema = z
  .string()
  .min(1, "Email is required")
  .email("Enter a valid email");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .refine((val) => /[A-Z]/.test(val), {
    message: "Include at least one uppercase letter",
  })
  .refine((val) => /[a-z]/.test(val), {
    message: "Include at least one lowercase letter",
  })
  .refine((val) => /\d/.test(val), {
    message: "Include at least one number",
  })
  .refine((val) => /[^A-Za-z0-9]/.test(val), {
    message: "Include at least one symbol",
  });

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
  remember: z.boolean().optional(),
});

const registerSchema = z.object({
  name: z.string().min(1, "Name is required").max(64, "Name is too long"),
  email: emailSchema,
  password: passwordSchema,
  acceptTos: z.literal(true, {
    errorMap: () => ({ message: "You must accept Terms of Service" }),
  }),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

/* Simple password strength score 0-4 (no external lib) */
function passwordStrength(password: string): { score: number; label: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const label =
    score <= 1
      ? "Weak"
      : score === 2
      ? "Okay"
      : score === 3
      ? "Good"
      : "Strong";
  return { score, label };
}

/** Internal path only — blocks open redirects (e.g. returnTo=https://evil.com). */
function safeReturnPath(raw: string | null): string | undefined {
  if (!raw || typeof raw !== "string") return undefined;
  try {
    const path = decodeURIComponent(raw.trim());
    if (!path.startsWith("/") || path.startsWith("//")) return undefined;
    if (path.includes("://")) return undefined;
    return path.slice(0, 2048);
  } catch {
    return undefined;
  }
}

export default function AuthPage() {
  const { user, loading: authLoading } = useAuthContext();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnToRaw = searchParams.get("returnTo");
  const returnPath = useMemo(() => safeReturnPath(returnToRaw), [returnToRaw]);
  // Tabs state: keep as string to satisfy Tabs API
  const [tab, setTab] = useState<string>("sign-in");
  const userStore = useUserStore();

  // Form hooks
  const {
    register: loginRegister,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors, isSubmitting: loginSubmitting },
    reset: resetLogin,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false },
  });

  const {
    register: regRegister,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: regErrors, isSubmitting: regSubmitting },
    watch: watchReg,
    reset: resetRegister,
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", acceptTos: true },
  });

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);

  // Global server error (mapped messages)
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {}, []);

  // watch register password to show strength
  const regPassword = watchReg("password") ?? "";
  const pwStrength = useMemo(
    () => passwordStrength(regPassword),
    [regPassword]
  );

  // Standard server error mapper — adapt to your auth provider
  function mapAuthError(err: unknown) {
    const msg = (err as any)?.message || String(err);
    // Example Firebase-like codes (adapt to your backend)
    if (msg.includes("auth/user-not-found"))
      return "No account found for email.";
    if (msg.includes("auth/wrong-password")) return "Incorrect password.";
    if (msg.includes("auth/email-already-in-use"))
      return "An account already exists with this email.";
    if (msg.includes("auth/too-many-requests"))
      return "Too many attempts. Try again later.";
    // fallback
    return msg;
  }

  async function onLogin(data: LoginForm) {
    setServerError(null);
    try {
      await loginWithEmail(data.email.trim(), data.password);
      toast.success("Logged in successfully");
      // if remember, you may persist a flag (handled by backend/auth SDK)
      navigate(returnPath ?? "/");
      resetLogin();
    } catch (err) {
      const message = mapAuthError(err);
      setServerError(message);
      toast.error(message);
    }
  }

  async function onRegister(data: RegisterForm) {
    setServerError(null);
    try {
      await registerWithEmail(
        data.email.trim(),
        data.password,
        data.name.trim()
      );
      toast.success("Account created — welcome!");
      userStore.setIsAnon(false);
      navigate(returnPath ?? "/");
      resetRegister();
    } catch (err) {
      const message = mapAuthError(err);
      setServerError(message);
      toast.error(message);
    }
  }

  async function handleGoogle() {
    setServerError(null);
    try {
      await signInWithGoogle();
      userStore.setIsAnon(false);
      navigate(returnPath ?? "/");
      toast.success("Logged in successfully");
    } catch (err) {
      const message = mapAuthError(err);
      setServerError(message);
      toast.error(message);
    }
  }

  if (authLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center
                   bg-background text-foreground"
      >
        <p className="text-sm">Checking authentication…</p>
      </div>
    );
  }

  if (user && !userStore.user.isAnon) {
    return <Navigate to={returnPath ?? "/"} replace />;
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center
                 bg-background text-foreground p-4"
    >
      <div className="absolute inset-0 z-0 pointer-events-none bg-[url('/qqquad.svg')] bg-no-repeat bg-cover opacity-20"></div>

      <div className="absolute top-8 left-4">
        <BackBtn />
      </div>

      <Card className="w-full max-w-lg shadow-xl border-border/80">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl font-bold tracking-tight">
            Sign in to Roule.<span className="text-primary">io</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Play Tycoon, Ludo & Crazy 8s with friends
          </p>
        </CardHeader>

        <CardContent>
          <Tabs value={tab} onValueChange={(v) => setTab(v)}>
            <TabsList className="mb-4">
              <TabsTrigger value="sign-in">Sign in</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            {/* ---------------- Sign in ---------------- */}
            <TabsContent value="sign-in">
              <form onSubmit={handleLoginSubmit(onLogin)} aria-live="polite">
                <div className="grid gap-3">
                  <div className="grid gap-1">
                    <Label htmlFor="login-email">Email</Label>
                    <div className="relative">
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="you@example.com"
                        {...loginRegister("email")}
                        aria-invalid={!!loginErrors.email}
                      />
                      <span className="absolute right-3 top-3 text-muted-foreground">
                        <Mail className="h-4 w-4" />
                      </span>
                    </div>
                    {loginErrors.email && (
                      <p className="text-xs text-destructive mt-1">
                        {loginErrors.email.message}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-1">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Your password"
                        {...loginRegister("password")}
                        aria-invalid={!!loginErrors.password}
                      />
                      <IconButton
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((s) => !s)}
                        className="h-10 w-10 p-2"
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </IconButton>
                    </div>
                    {loginErrors.password && (
                      <p className="text-xs text-destructive mt-1">
                        {loginErrors.password.message}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="remember"
                        {...loginRegister("remember")}
                        aria-label="Remember me"
                      />
                      <Label htmlFor="remember" className="text-sm">
                        Remember me
                      </Label>
                    </div>

                    <Button type="submit" disabled={loginSubmitting}>
                      {loginSubmitting ? "Signing in…" : "Sign in"}
                    </Button>
                  </div>

                  {serverError && (
                    <p className="text-sm text-destructive">{serverError}</p>
                  )}
                </div>
              </form>

              <Separator className="my-4" />

              <div className="grid gap-2">
                <Button
                  onClick={handleGoogle}
                  variant="outline"
                  className="flex items-center justify-center gap-2"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="currentColor"
                  >
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Sign in with Google
                </Button>
              </div>
            </TabsContent>

            {/* ---------------- Register ---------------- */}
            <TabsContent value="register">
              <form
                onSubmit={handleRegisterSubmit(onRegister)}
                aria-live="polite"
              >
                <div className="grid gap-3">
                  <div className="grid gap-1">
                    <Label htmlFor="reg-name">Name</Label>
                    <Input
                      id="reg-name"
                      type="text"
                      placeholder="Your name"
                      {...regRegister("name")}
                      aria-invalid={!!regErrors.name}
                    />
                    {regErrors.name && (
                      <p className="text-xs text-destructive mt-1">
                        {regErrors.name.message}
                      </p>
                    )}
                  </div>
                  <div className="grid gap-1">
                    <Label htmlFor="reg-email">Email</Label>
                    <div className="relative">
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="you@example.com"
                        {...regRegister("email")}
                        aria-invalid={!!regErrors.email}
                      />
                      <span className="absolute right-3 top-3 text-muted-foreground">
                        <Mail className="h-4 w-4" />
                      </span>
                    </div>
                    {regErrors.email && (
                      <p className="text-xs text-destructive mt-1">
                        {regErrors.email.message}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-1">
                    <Label htmlFor="reg-password">Password</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="reg-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Choose a password"
                        {...regRegister("password")}
                        aria-invalid={!!regErrors.password}
                      />
                      <IconButton
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((s) => !s)}
                        className="h-10 w-10 p-2"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </IconButton>
                    </div>

                    {/* Password strength bar */}
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex-1">
                        <div className="h-2 w-full rounded-md bg-muted/40">
                          <div
                            aria-hidden
                            className={`h-2 rounded-md ${
                              pwStrength.score >= 4
                                ? "bg-emerald-500"
                                : pwStrength.score === 3
                                ? "bg-lime-500"
                                : pwStrength.score === 2
                                ? "bg-amber-500"
                                : "bg-red-500"
                            }`}
                            style={{
                              width: `${(pwStrength.score / 4) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground w-24 text-right">
                        {pwStrength.label}
                      </div>
                    </div>

                    {regErrors.password && (
                      <p className="text-xs text-destructive mt-1">
                        {regErrors.password.message}
                      </p>
                    )}
                  </div>

                  <div className="flex items-start gap-2">
                    <Checkbox id="tos" {...regRegister("acceptTos")} />
                    <Label htmlFor="tos" className="text-sm cursor-pointer">
                      I agree to the{" "}
                      <Link to="/terms" className="text-primary hover:underline font-medium" target="_blank" rel="noopener noreferrer">
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link to="/privacy" className="text-primary hover:underline font-medium" target="_blank" rel="noopener noreferrer">
                        Privacy Policy
                      </Link>
                      .
                    </Label>
                  </div>
                  {regErrors.acceptTos && (
                    <p className="text-xs text-destructive mt-1">
                      {regErrors.acceptTos.message}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2">
                    <Button disabled={regSubmitting} type="submit">
                      {regSubmitting ? "Creating…" : "Create account"}
                    </Button>
                  </div>

                  {serverError && (
                    <p className="text-sm text-destructive">{serverError}</p>
                  )}
                </div>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 pt-2 border-t border-border/50">
          <p className="text-xs text-muted-foreground text-center">
            By continuing you agree to our{" "}
            <Link to="/terms" className="text-primary hover:underline font-medium" target="_blank" rel="noopener noreferrer">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="text-primary hover:underline font-medium" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </Link>
            .
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
