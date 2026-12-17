'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { canonicalSafeNextPath } from '@/shared/lib/canonical-servicio-path'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AnimatePresence, motion, useReducedMotion } from '@/shared/motion/react'
import { DURATION, EASE_OUT } from '@/shared/motion/tokens'
import { Form } from '@/shared/components/ui/form'
import { FormInputField } from '@/shared/components/form'
import { BrandButton } from '@/shared/components/ui/brand-button'
import { Typography } from '@/shared/components/ui/typography'
import { createSupabaseBrowserClient } from '@/shared/lib/supabase/browser'
import { apiRequest } from '@/shared/lib/api-request'
import { isProfileComplete } from '@/shared/lib/utils'
import { toast } from 'sonner'
import type { PortalUser } from '@/shared/types/portal'

const emailSchema = z.object({
  email: z.string().trim().email('Escribe un correo válido'),
})

const codeSchema = z.object({
  code: z.string().trim().length(8, 'El código tiene 8 dígitos'),
})

type EmailValues = z.infer<typeof emailSchema>
type CodeValues = z.infer<typeof codeSchema>

export function LoginPage() {
  const reduce = useReducedMotion()
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = canonicalSafeNextPath(searchParams.get('next'))
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [apiError, setApiError] = useState<string | undefined>()

  const emailForm = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  })

  const codeForm = useForm<CodeValues>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: '' },
  })

  const sendCode = async (values: EmailValues) => {
    setApiError(undefined)
    const supabase = createSupabaseBrowserClient()
    const { error } = await supabase.auth.signInWithOtp({
      email: values.email.trim(),
      options: { shouldCreateUser: true },
    })
    if (error) {
      setApiError('No pudimos enviar el código. Revisa el correo e inténtalo otra vez.')
      return
    }
    setEmail(values.email.trim())
    setStep('code')
    toast.success('Te enviamos un código a tu correo')
  }

  const afterAuth = async () => {
    const ensure = await apiRequest<PortalUser>('/api/auth/ensure-user', {
      method: 'POST',
      body: JSON.stringify({}),
    })
    if (!ensure.success) {
      setApiError(ensure.error)
      return
    }
    const me = await apiRequest<PortalUser>('/api/me')
    if (!me.success) {
      router.push(nextPath ?? '/cuenta')
      return
    }
    if (nextPath) {
      router.push(nextPath)
      return
    }
    router.push(isProfileComplete(me.data) ? '/mis-inmuebles' : '/cuenta')
  }

  const verifyCode = async (values: CodeValues) => {
    setApiError(undefined)
    const supabase = createSupabaseBrowserClient()
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: values.code,
      type: 'email',
    })
    if (error) {
      setApiError('Ese código no sirvió. Revísalo o pide otro.')
      return
    }
    await afterAuth()
  }

  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-2">
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG wordmark from landing; next/image skips SVG optimization */}
            <img
              src="/branding/logo.svg"
              alt="TuBroki"
              width={148}
              height={55}
              className="h-9 w-auto"
            />
          </div>
          <Typography variant="h2" className="mb-2">
            {step === 'email' ? 'Hola, bienvenido' : 'Revisa tu correo'}
          </Typography>
          <Typography variant="muted" className="mb-8">
            Entra con un código. Sin contraseñas, tú controlas tu inmueble.
          </Typography>

          <AnimatePresence mode="wait">
            {step === 'email' ? (
              <motion.div
                key="email"
                initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(8px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.ui, ease: EASE_OUT }}
              >
                <Form {...emailForm}>
                  <form className="space-y-4" onSubmit={emailForm.handleSubmit(sendCode)}>
                    <FormInputField<EmailValues>
                      name="email"
                      label="Correo"
                      type="email"
                      autoComplete="email"
                      required
                    />
                    {apiError && (
                      <p className="text-sm text-destructive" role="alert">
                        {apiError}
                      </p>
                    )}
                    <BrandButton type="submit" fullWidth loading={emailForm.formState.isSubmitting}>
                      Enviar código
                    </BrandButton>
                  </form>
                </Form>
              </motion.div>
            ) : (
              <motion.div
                key="code"
                initial={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(8px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                transition={{ duration: DURATION.ui, ease: EASE_OUT }}
              >
                <Form {...codeForm}>
                  <form className="space-y-4" onSubmit={codeForm.handleSubmit(verifyCode)}>
                    <Typography variant="caption" className="block">
                      Código enviado a {email}
                    </Typography>
                    <FormInputField<CodeValues>
                      name="code"
                      label="Código de 8 dígitos"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                    />
                    {apiError && (
                      <p className="text-sm text-destructive" role="alert">
                        {apiError}
                      </p>
                    )}
                    <BrandButton type="submit" fullWidth loading={codeForm.formState.isSubmitting}>
                      Entrar
                    </BrandButton>
                    <BrandButton
                      type="button"
                      variant="ghost"
                      fullWidth
                      onClick={() => {
                        setStep('email')
                        setApiError(undefined)
                      }}
                    >
                      Usar otro correo
                    </BrandButton>
                  </form>
                </Form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-muted lg:block">
        <Image
          src="/login-hero.jpg"
          alt="Mujer sonriendo mientras gestiona su inmueble desde el celular"
          fill
          priority
          sizes="50vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/10" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <p className="text-3xl font-semibold leading-tight">
            Publica gratis.
            <br />
            Gestiona tú mismo.
          </p>
          <p className="mt-4 max-w-sm text-sm text-white/80">
            Datos, fotos, visitas, interesados y seguimiento — en un solo lugar, sin comisión porcentual.
          </p>
        </div>
      </div>
    </div>
  )
}
