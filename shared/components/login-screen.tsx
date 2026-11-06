"use client";

import { motion, useReducedMotion } from "@/shared/motion/react";
import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { DURATION, EASE_OUT } from "@/shared/motion/tokens";
import { portalToast } from "@/shared/lib/toast";
import { PortalButton } from "./ui/portal-button";

type LoginScreenProps = {
  className?: string;
  onSendCode?: (email: string) => Promise<void> | void;
};

export function LoginScreen({ className, onSendCode }: LoginScreenProps) {
  const reduce = useReducedMotion();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await onSendCode?.(email.trim());
      setStep("code");
      portalToast.success("Te enviamos un código a tu correo");
    } finally {
      setLoading(false);
    }
  }

  function handleCodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (code.length < 4) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      portalToast.success("¡Listo! Entraste a tu portal");
    }, 600);
  }

  return (
    <div
      className={cn(
        "mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-5 py-12",
        className,
      )}
    >
      <motion.div
        initial={reduce ? undefined : { opacity: 0, transform: "translateY(16px)" }}
        animate={{ opacity: 1, transform: "translateY(0px)" }}
        transition={{ duration: DURATION.page, ease: EASE_OUT }}
        className="mb-10 text-center"
      >
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-[var(--radius-lg)] bg-primary text-lg font-bold text-primary-foreground shadow-[var(--shadow-soft)]">
          TB
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Tu portal de propietario
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Entra con el mismo correo que usas en TuBroki. Sin contraseñas — te
          mandamos un código.
        </p>
      </motion.div>

      <motion.div
        className="rounded-[var(--radius-xl)] border border-border/80 bg-card p-6 shadow-[var(--shadow-soft)]"
        initial={reduce ? undefined : { opacity: 0, transform: "translateY(12px) scale(0.98)" }}
        animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
        transition={{ duration: DURATION.page, ease: EASE_OUT, delay: 0.05 }}
      >
        {step === "email" ? (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <label className="block text-left text-sm font-medium">
              Correo
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="mt-1.5 h-12 w-full rounded-[var(--radius-md)] border border-border bg-background px-4 text-base outline-none transition-[box-shadow,border-color] duration-[var(--duration-fast)] focus:border-primary focus:ring-2 focus:ring-ring/30"
              />
            </label>
            <PortalButton
              type="submit"
              size="lg"
              className="w-full"
              disabled={loading || !email.trim()}
            >
              {loading ? "Enviando…" : "Enviar código"}
            </PortalButton>
          </form>
        ) : (
          <form onSubmit={handleCodeSubmit} className="space-y-4">
            <p className="text-left text-sm text-muted-foreground">
              Código enviado a{" "}
              <span className="font-medium text-foreground">{email}</span>
            </p>
            <label className="block text-left text-sm font-medium">
              Código de 8 dígitos
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={8}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="••••••••"
                className="mt-1.5 h-12 w-full rounded-[var(--radius-md)] border border-border bg-background px-4 text-center text-lg tracking-[0.35em] outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
              />
            </label>
            <PortalButton
              type="submit"
              size="lg"
              className="w-full"
              disabled={loading || code.length < 4}
            >
              {loading ? "Verificando…" : "Entrar"}
            </PortalButton>
            <button
              type="button"
              className="w-full text-sm font-medium text-primary"
              onClick={() => setStep("email")}
            >
              Usar otro correo
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
