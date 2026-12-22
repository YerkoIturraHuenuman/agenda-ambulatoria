'use client';

import { Lock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { OffersChart, OffersChartSkeleton } from './_components/offers-chart';
import { PeriodFilters } from './_components/period-filters';
import { LostDetail } from './_containers/lost-detail';
import { LostHours, LostHoursSkeleton } from './_containers/lost-hours';
import { OffersTable } from './_containers/offers-table';
import { SummaryCards, SummaryCardsSkeleton } from './_containers/summary-cards';
import { useDashboardPage } from './_hooks/use-dashboard-page';
import { useLostDetail } from './_hooks/use-lost-detail';

export default function DashboardPage() {
  const dashboard = useDashboardPage();
  const lost = useLostDetail(dashboard.detail?.reason ?? null, dashboard.period);

  if (!dashboard.isManager) {
    return (
      <Card>
        <EmptyState icon={Lock} title="Este panel es para la jefatura del centro" description="Cierra sesión y entra con el código de jefatura si necesitas verlo." />
      </Card>
    );
  }

  return (
    <>
      <PageHeader title="Panel de recuperación" description="Cuántas horas se liberan, cuántas se recuperan con la lista de espera y qué respondió cada persona." />
      <PeriodFilters
        from={dashboard.period.from}
        to={dashboard.period.to}
        error={dashboard.periodError}
        onFromChange={dashboard.changeFrom}
        onToChange={dashboard.changeTo}
        onToday={dashboard.todayOnly}
        onThreeDays={dashboard.threeDays}
      />

      {dashboard.periodError ? null : dashboard.detail ? (
        <LostDetail detail={lost} reason={dashboard.detail.reason} label={dashboard.detail.label} period={dashboard.period} onBack={dashboard.closeDetail} />
      ) : dashboard.summary.error ? (
        <Card>
          <ErrorState message="No pudimos cargar el resumen del período." onRetry={dashboard.summary.retry} />
        </Card>
      ) : dashboard.summary.loading || !dashboard.summary.data ? (
        <div className="flex flex-col gap-6" aria-busy="true">
          <span className="sr-only">Cargando resumen del período…</span>
          <SummaryCardsSkeleton />
          <div className="grid gap-6 grid-cols-[repeat(auto-fill,minmax(min(100%,26rem),1fr))]">
            <OffersChartSkeleton />
            <LostHoursSkeleton />
          </div>
        </div>
      ) : (
        <div className="anim-fade flex flex-col gap-6">
          <SummaryCards summary={dashboard.summary.data} />
          <div className="grid gap-6 grid-cols-[repeat(auto-fill,minmax(min(100%,26rem),1fr))]">
            <OffersChart offers={dashboard.summary.data.offers} />
            <LostHours summary={dashboard.summary.data} onOpenDetail={dashboard.openDetail} />
          </div>
        </div>
      )}

      {!dashboard.periodError && !dashboard.detail && (
        <div className="mt-6">
          <OffersTable
            data={dashboard.offers.data}
            loading={dashboard.offers.loading}
            error={dashboard.offers.error}
            response={dashboard.offers.response}
            activeFilters={dashboard.offers.activeFilters}
            search={dashboard.offers.search}
            searching={dashboard.offers.searching}
            onSearch={dashboard.offers.changeSearch}
            page={dashboard.offers.page}
            pages={dashboard.offers.pages}
            onRetry={dashboard.offers.retry}
            onResponse={dashboard.offers.changeResponse}
            onPrevious={dashboard.offers.previous}
            onNext={dashboard.offers.next}
          />
        </div>
      )}
    </>
  );
}
