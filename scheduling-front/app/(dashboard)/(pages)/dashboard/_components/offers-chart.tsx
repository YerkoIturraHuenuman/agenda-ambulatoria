'use client';

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { percentage } from '@/utils/dates';
import type { DashboardSummary } from '../../../_types/dashboard.types';
import { offersData } from '../../../_utils/dashboard';
import { COLOR } from '../../../_constants/offers-chart.constants';

export function OffersChart({ offers }: { offers: DashboardSummary['offers'] }) {
  const data = offersData(offers);
  return (
    <Card className="p-5">
      <h2 className="font-semibold text-ink">Respuestas a las ofertas</h2>
      <p className="mt-0.5 text-sm text-ink-2">
        {offers.total === 0
          ? 'Todavía no se ha ofrecido ningún cupo en este período.'
          : `${offers.total} ofertas hechas · ${percentage(offers.acceptanceRate)} fue aceptada.`}
      </p>
      <div className="mt-4 h-52" role="img" aria-label={data.map((bar) => `${bar.label}: ${bar.value}`).join('. ')}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 28 }}>
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis type="category" dataKey="label" width={110} tickLine={false} axisLine={false} tick={{ fill: '#51445f', fontSize: 13 }} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={22} isAnimationActive={false} background={{ fill: '#f6f3fa', radius: 6 }}>
              {data.map((bar) => (
                <Cell key={bar.key} fill={COLOR[bar.key]} />
              ))}
              <LabelList dataKey="value" position="right" fill="#251a30" fontSize={13} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export function OffersChartSkeleton() {
  return (
    <Card className="p-5" aria-busy="true">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="mt-2 h-4 w-64 max-w-full" />
      <div className="mt-5 flex h-52 flex-col justify-between gap-3">
        {[0, 1, 2, 3].map((position) => (
          <div key={position} className="flex items-center gap-3">
            <Skeleton className="h-4 w-24 shrink-0" />
            <Skeleton className="h-6 rounded-md" style={{ width: `${75 - position * 15}%` }} />
          </div>
        ))}
      </div>
    </Card>
  );
}
