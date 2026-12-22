'use client';

import { Accessibility, Minus, Plus } from 'lucide-react';
import { useAccessibilityMenu } from '@/hooks/use-accessibility-menu';
import { cn } from '@/utils/cn';
import { Button } from '../ui/button';

interface SwitchProps {
  label: string;
  hint: string;
  checked: boolean;
  onToggle: () => void;
}

function Switch({ label, hint, checked, onToggle }: SwitchProps) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={onToggle} className="flex w-full items-center justify-between gap-4 rounded-control px-1 py-2 text-left">
      <span className="min-w-0">
        <span className="block text-sm font-medium text-ink">{label}</span>
        <span className="block text-xs text-ink-3">{hint}</span>
      </span>
      <span className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors duration-150', checked ? 'bg-brand-600' : 'bg-line-strong')} aria-hidden>
        <span className={cn('absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform duration-150', checked && 'translate-x-5')} />
      </span>
    </button>
  );
}

export function AccessibilityMenu() {
  const menu = useAccessibilityMenu();

  return (
    <div ref={menu.container} className="fixed right-4 bottom-20 z-[70]">
      {menu.open && (
        <section
          aria-label="Opciones de accesibilidad"
          className="anim-pop absolute right-14 bottom-0 w-[min(20rem,calc(100vw-5.5rem))] origin-bottom-right rounded-card border border-line bg-surface p-4 shadow-pop"
        >
          <h2 className="text-sm font-semibold text-ink">Accesibilidad</h2>
          <div className="mt-3 rounded-control border border-line p-3">
            <p className="text-sm font-medium text-ink">Tamaño del texto</p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <Button variant="secondary" size="icon" onClick={menu.shrink} disabled={!menu.canShrink} aria-label="Achicar texto">
                <Minus className="size-4" aria-hidden />
              </Button>
              <p className="text-center" aria-live="polite">
                <span className="block text-sm font-semibold text-ink">{menu.textLabel}</span>
                <span className="block text-xs text-ink-3">{menu.percent} %</span>
              </p>
              <Button variant="secondary" size="icon" onClick={menu.grow} disabled={!menu.canGrow} aria-label="Agrandar texto">
                <Plus className="size-4" aria-hidden />
              </Button>
            </div>
          </div>
          <div className="mt-2">
            <Switch label="Alto contraste" hint="Textos y bordes más marcados" checked={menu.highContrast} onToggle={menu.toggleContrast} />
            <Switch label="Reducir movimiento" hint="Sin animaciones ni desplazamientos" checked={menu.reduceMotion} onToggle={menu.toggleMotion} />
          </div>
          {menu.modified && (
            <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={menu.reset}>
              Restablecer
            </Button>
          )}
        </section>
      )}
      <button
        type="button"
        onClick={menu.toggle}
        aria-expanded={menu.open}
        aria-label="Opciones de accesibilidad"
        className={cn(
          'relative grid size-11 place-items-center rounded-full border border-line bg-surface text-ink-2 shadow-pop transition-[transform,border-color] duration-150 active:scale-[0.97] [@media(hover:hover)]:hover:border-brand-300',
          menu.open && 'border-brand-400 text-ink',
        )}
      >
        <Accessibility className="size-5" aria-hidden />
        {menu.modified && <span className="absolute top-0.5 right-0.5 size-2.5 rounded-full bg-sky-600 ring-2 ring-surface" aria-hidden />}
      </button>
    </div>
  );
}
