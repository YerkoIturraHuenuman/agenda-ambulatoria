'use client';

import { CalendarX2 } from 'lucide-react';
import { ActiveFilters } from '@/components/ui/active-filters';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { ChipsStatus } from './_components/chips-status';
import { DateBar } from './_components/date-bar';
import { ScheduleFilters } from './_components/schedule-filters';
import { ScheduleFiltersSkeleton, ScheduleGridSkeleton } from './_components/schedule-skeletons';
import { SlotsNotice } from './_components/slots-notice';
import { LoadMore } from './_containers/load-more';
import { RoomCard } from './_containers/room-card';
import { useSchedulePage } from './_hooks/use-schedule-page';

export default function SchedulePage() {
  const schedule = useSchedulePage();

  return (
    <>
      <PageHeader title="Agenda del día" description="Citas por profesional y box, con el estado de cada una." />
      <DateBar
        date={schedule.date}
        isToday={schedule.isToday}
        onPrevious={schedule.previous}
        onNext={schedule.next}
        onToday={schedule.today}
        onDate={schedule.goTo}
        professionalId={schedule.professionalId}
        professionalOptions={schedule.professionalOptions}
        onProfessional={schedule.setProfessionalId}
      >
        <ScheduleFilters hour={schedule.hour} hourOptions={schedule.hourOptions} onHour={schedule.setHour} />
      </DateBar>

      {schedule.error ? (
        <Card>
          <ErrorState message="No pudimos cargar la agenda de este día." onRetry={schedule.retry} />
        </Card>
      ) : schedule.loading ? (
        <div className="anim-fade">
          <ScheduleFiltersSkeleton />
          <ScheduleGridSkeleton count={6} />
        </div>
      ) : (
        <>
          {schedule.warnings.map((warning) => (
            <p key={warning} role="status" className="mb-4 rounded-control bg-warn-50 px-4 py-2.5 text-sm text-warn-600">
              {warning}
            </p>
          ))}
          {schedule.professionalTotal > 0 && (
            <div className="mb-4">
              <ChipsStatus count={schedule.count} total={schedule.professionalTotal} selected={schedule.status} onToggle={schedule.toggleStatus} riskOnly={schedule.riskOnly} onToggleRisk={schedule.toggleRisk} />
            </div>
          )}
          <ActiveFilters filters={schedule.activeFilters} className="mb-4" />
          {schedule.openSlots && schedule.openSlots.total > 0 && <SlotsNotice total={schedule.openSlots.total} />}
          {schedule.rooms.length === 0 ? (
            <Card>
              <EmptyState icon={CalendarX2} title={schedule.emptyState.title} description={schedule.emptyState.description} />
            </Card>
          ) : (
            <>
              <div className="anim-fade grid items-start gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,25rem),1fr))]">
                {schedule.rooms.map((room) => (
                  <RoomCard
                    key={`${room.room}-${room.professional.id}`}
                    room={room}
                    centerName={schedule.centerName}
                    date={schedule.date}
                    inProcessId={schedule.statusChange.inProcessId}
                    onAction={schedule.statusChange.choose}
                  />
                ))}
              </div>
              <LoadMore hasMore={schedule.hasNextPage} loading={schedule.fetchingNextPage} sentinelRef={schedule.loadMoreRef} />
            </>
          )}
        </>
      )}
      <ConfirmDialog
        open={schedule.statusChange.openDialog}
        title={schedule.statusChange.dialog.title}
        description={schedule.statusChange.dialog.description}
        confirm={schedule.statusChange.dialog.confirm}
        danger
        loading={schedule.statusChange.sending}
        onConfirm={schedule.statusChange.confirm}
        onCancel={schedule.statusChange.discard}
      />
    </>
  );
}
