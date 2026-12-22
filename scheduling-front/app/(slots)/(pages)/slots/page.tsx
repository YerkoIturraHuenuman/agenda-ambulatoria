'use client';

import { Ticket } from 'lucide-react';
import { ActiveFilters } from '@/components/ui/active-filters';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { Sheet } from '@/components/ui/sheet';
import { Tabs } from '@/components/ui/tabs';
import { SlotCard, SlotCardSkeleton } from './_components/slot-card';
import { SlotsFilters } from './_components/slots-filters';
import { SlotDetail } from './_containers/slot-detail';
import { SlotsLoadMore } from './_containers/slots-load-more';
import { useSlotsPage } from './_hooks/use-slots-page';
import { TABS } from '../../_constants/slots-view.constants';

export default function SlotsPage() {
  const slotsPage = useSlotsPage();

  return (
    <>
      <PageHeader title="Cupos liberados" description="Horas que quedaron libres por una cancelación. Elige una para ver a quién ofrecérsela." />
      <div className="mb-5">
        <Tabs label="Filtrar cupos" value={slotsPage.filter} onChange={slotsPage.setFilter} tabs={TABS} />
      </div>
      <SlotsFilters
        professionals={slotsPage.professionals}
        professionalId={slotsPage.professionalId}
        onProfessional={slotsPage.setProfessionalId}
        date={slotsPage.date}
        onDate={slotsPage.setDate}
        hour={slotsPage.hour}
        onHour={slotsPage.setHour}
        order={slotsPage.order}
        onOrder={slotsPage.setOrder}
      />
      <ActiveFilters filters={slotsPage.activeFilters} className="mb-5 -mt-2" />

      {slotsPage.error ? (
        <Card>
          <ErrorState message="No pudimos cargar los cupos." onRetry={slotsPage.retry} />
        </Card>
      ) : slotsPage.loading ? (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))]" aria-busy="true">
          <span className="sr-only">Cargando cupos liberados…</span>
          {[0, 1, 2, 3, 4, 5].map((position) => (
            <SlotCardSkeleton key={position} />
          ))}
        </div>
      ) : slotsPage.slots.length === 0 ? (
        <Card>
          <EmptyState icon={Ticket} title={slotsPage.emptyState.title} description={slotsPage.emptyState.description} />
        </Card>
      ) : (
        <>
          <p className="mb-3 text-sm text-ink-2" aria-live="polite">
            {slotsPage.total} {slotsPage.total === 1 ? 'cupo' : 'cupos'}
          </p>
          <div className="anim-fade grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))]">
            {slotsPage.slots.map((slot) => (
              <SlotCard key={slot.id} slot={slot} centerName={slotsPage.centerName(slot.centerId)} onOpen={slotsPage.open} />
            ))}
          </div>
          <SlotsLoadMore hasMore={slotsPage.hasMore} loading={slotsPage.loadingMore} sentinelRef={slotsPage.loadMoreRef} />
        </>
      )}

      <Sheet
        open={slotsPage.slotId !== null}
        onClose={slotsPage.close}
        title={slotsPage.sheetTitle}
        description={slotsPage.sheetDescription}
      >
        <SlotDetail
          userName={slotsPage.userName}
          fallbackSlot={slotsPage.viewSlot}
          candidates={slotsPage.candidates}
          offers={{
            list: slotsPage.offers.offers,
            pending: slotsPage.offers.pending,
            loading: slotsPage.offers.loading,
            offering: slotsPage.offers.offering,
            answering: slotsPage.offers.answering,
            offer: slotsPage.offers.offer,
            respond: slotsPage.offers.respond,
          }}
        />
      </Sheet>
      <ConfirmDialog
        open={slotsPage.offers.confirmation !== null}
        title={slotsPage.offers.dialog.title}
        description={slotsPage.offers.dialog.description}
        confirm={slotsPage.offers.dialog.confirm}
        danger={slotsPage.offers.dialog.danger}
        loading={slotsPage.offers.confirming}
        onConfirm={slotsPage.offers.confirm}
        onCancel={slotsPage.offers.discard}
      />
    </>
  );
}
