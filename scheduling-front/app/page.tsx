'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { useHomePage } from '@/hooks/use-home-page';

export default function HomePage() {
  const { ready, panels } = useHomePage();
  if (!ready) return null;

  return (
    <>
      <PageHeader title="¿A qué panel quieres entrar?" description="Elige el panel según tu rol." />
      <div className="grid gap-4 sm:grid-cols-2">
        {panels.map((panel) => (
          <Link key={panel.href} href={panel.href} className="group">
            <Card className="flex h-full flex-col gap-3 p-5 transition-[border-color,transform] duration-150 group-active:scale-[0.98] [@media(hover:hover)]:group-hover:-translate-y-0.5 [@media(hover:hover)]:group-hover:border-brand-300">
              <span className="grid size-10 place-items-center rounded-control bg-brand-100 text-brand-800">
                <panel.icon className="size-5" aria-hidden />
              </span>
              <span className="block">
                <span className="block text-base font-semibold text-ink">{panel.title}</span>
                <span className="mt-1 block text-sm text-ink-2">{panel.description}</span>
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
