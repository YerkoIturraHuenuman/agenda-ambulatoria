import { useUserPicker } from '@/hooks/use-user-picker';
import { Button } from '../ui/button';
import { Field } from '../ui/field';
import { Input } from '../ui/input';
import { Logo } from '../ui/logo';
import { CoverVideo } from './cover-video';

interface Props {
  onSignIn: (code: string, captchaToken?: string) => void;
  pending: boolean;
  error: string;
}

export function UserPicker({ onSignIn, pending, error }: Props) {
  const picker = useUserPicker(onSignIn, error);

  return (
    <main className="grid min-h-dvh grid-rows-[38dvh_1fr] bg-surface lg:grid-cols-[minmax(0,65fr)_minmax(26rem,35fr)] lg:grid-rows-1">
      <CoverVideo />
      <section className="relative flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-brand-50),transparent_60%)]" />
        <div className="anim-pop relative w-full max-w-sm">
          <Logo className="mb-10 h-11 w-auto" />
          <form onSubmit={picker.submit} className="flex flex-col gap-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-brand-600 uppercase">Agenda ambulatoria</p>
              <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-ink">Ingresa tu código de personal</h1>
              <p className="mt-2 text-sm text-ink-2">Escribe tu código para acceder a la agenda.</p>
            </div>
            <Field label="Código de personal" htmlFor="staff-code" error={error}>
              <Input
                id="staff-code"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                maxLength={32}
                value={picker.code}
                onChange={(event) => picker.setCode(event.target.value)}
                aria-invalid={Boolean(error)}
                className="h-12 text-lg tracking-[0.3em]"
              />
            </Field>
            {picker.hasCaptcha && <div ref={picker.captchaRef} className="min-h-[65px]" />}
            <Button type="submit" variant="primary" size="lg" loading={pending} disabled={!picker.canSubmit}>
              Ingresar
            </Button>
          </form>
          <p className="mt-10 border-t border-line pt-5 text-xs text-ink-3">Acceso exclusivo para el personal del centro.</p>
        </div>
      </section>
    </main>
  );
}
