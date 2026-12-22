'use client';

import { MessageSquareText, SearchX } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { Paginator } from '@/components/ui/paginator';
import { SearchBox } from '@/components/ui/search-box';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs } from '@/components/ui/tabs';
import { ReminderRow, ReminderRowSkeleton } from './_components/reminder-row';
import { useRemindersPage } from './_hooks/use-reminders-page';
import { DELIVERY_OPTIONS, REMINDERS_SEARCH_PLACEHOLDER } from '../../_constants/reminders.constants';

export default function RemindersPage() {
  const reminders = useRemindersPage();

  return (
    <>
      <PageHeader
        title="Recordatorios"
        description="Citas agendadas de personas con inasistencias registradas, de más a menos. La 1 se contacta primero."
        actions={
          <>
            <label htmlFor="reminders-date" className="sr-only">
              Fecha de las citas
            </label>
            <Input id="reminders-date" type="date" value={reminders.date} onChange={(event) => reminders.changeDate(event.target.value)} className="w-40" />
          </>
        }
      />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Filtrar recordatorios" value={reminders.filter} onChange={reminders.changeFilter} tabs={DELIVERY_OPTIONS} />
        <SearchBox value={reminders.search} onChange={reminders.changeSearch} label="Buscar recordatorios" placeholder={REMINDERS_SEARCH_PLACEHOLDER} className="w-full sm:w-80" />
      </div>

      <Card className="overflow-hidden">
        {reminders.error ? (
          <ErrorState message="No pudimos cargar los recordatorios." onRetry={reminders.retry} />
        ) : reminders.loading || !reminders.data ? (
          <div aria-busy="true">
            <span className="sr-only">Cargando recordatorios…</span>
            <div className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-x-4 border-b border-line bg-surface-2 px-5 py-2.5">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-3 w-14 justify-self-end" />
            </div>
            <ul className="divide-y divide-line">
              {[0, 1, 2, 3, 4].map((position) => (
                <ReminderRowSkeleton key={position} />
              ))}
            </ul>
          </div>
        ) : reminders.data.items.length === 0 ? (
          <EmptyState icon={reminders.searching ? SearchX : MessageSquareText} title={reminders.emptyState.title} description={reminders.emptyState.description} />
        ) : (
          <>
            <div className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-x-4 border-b border-line bg-surface-2 px-5 py-2.5 text-xs font-medium text-ink-3">
              <span>Prioridad</span>
              <span>Paciente y cita</span>
              <span className="text-right">Acción</span>
            </div>
            <ol className="divide-y divide-line">
              {reminders.data.items.map((item) => (
                <ReminderRow key={item.id} reminder={item} sending={reminders.isSending(item.id)} onSend={reminders.send} />
              ))}
            </ol>
            <Paginator total={reminders.data.total} singular="recordatorio" plural="recordatorios" page={reminders.page} pages={reminders.pages} onPrevious={reminders.previous} onNext={reminders.next} />
          </>
        )}
      </Card>
      <ConfirmDialog
        open={reminders.toSend !== null}
        title="¿Enviar el recordatorio?"
        description={reminders.dialogDescription}
        confirm="Sí, enviar"
        loading={reminders.sendingToSend}
        onConfirm={reminders.confirmSend}
        onCancel={reminders.cancelSend}
      />
    </>
  );
}
