'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useAuthContext } from '@/modules/auth/context/auth.context';
import { useBoolean } from '@/@common/hooks/useBoolean';
import { useListPlots } from '@/modules/plots/hooks/useListPlots';
import { useDeletePlot } from '@/modules/plots/hooks/useDeletePlot';
import { useGetPlot } from '@/modules/plots/hooks/useGetPlot';
import { useListSectors } from '@/modules/sectors/hooks/useListSectors';
import { useListUsers } from '@/modules/users/hooks/useListUsers';
import { useListUserPlots } from '@/modules/users/hooks/useListUserPlots';
import { useConfirmModal } from '@/@common/hooks/useConfirmModal';
import { PlotFormModal } from '@/modules/plots/components/PlotFormModal';
import { PlotDetailPanel } from '@/modules/plots/components/PlotDetailPanel';
import { RowActions } from '@/@common/components/RowActions';
import type { PlotResponse } from '@/modules/plots/services/plot.service';
import { Button } from '@/components/ui/button';

/** Plot list page — admin and independent_farmer can create plots; member sees assigned plots (read-only). */
const ParcelasPage = () => {
  const { user } = useAuthContext();
  const cooperativeId = user?.cooperatives?.[0]?.cooperativeId ?? '';
  const userId = user?.id ?? '';
  const userRoles = user?.cooperatives?.[0]?.roles ?? [];
  const isAdmin = user?.isSuperadmin || userRoles.includes('admin');
  const isIndependentFarmer = user?.userRoles?.includes('independent_farmer') ?? false;
  const canCreatePlot = isAdmin || isIndependentFarmer;


  const ListPlots = useListPlots();
  const ListSectors = useListSectors();
  const ListUsers = useListUsers();
  const DeletePlot = useDeletePlot();
  const ListUserPlots = useListUserPlots();
  const GetPlot = useGetPlot();
  const { confirm, dialog } = useConfirmModal();

  const showForm = useBoolean();
  const showDetailPanel = useBoolean();

  const plotList = ListPlots.data?.items ?? [];
  const sectors = ListSectors.data ?? [];
  const users = ListUsers.data?.items ?? [];

  const [editTarget, setEditTarget] = useState<PlotResponse | undefined>();
  const [detail, setDetail] = useState<PlotResponse | null>(null);
  const [sectorFilter, setSectorFilter] = useState('');

  // ── Load data ────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (isIndependentFarmer) {
      ListPlots.handler({ ownerUserId: userId, limit: 100 });
      return;
    }
    if (!cooperativeId) return;
    if (isAdmin) {
      ListPlots.handler({ cooperativeId, limit: 100 });
      ListSectors.handler(cooperativeId);
      ListUsers.handler();
    } else {
      ListUserPlots.handler({ userId, cooperativeId });
      ListSectors.handler(cooperativeId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cooperativeId, userId, isAdmin, isIndependentFarmer]);

  // ── Data normalization for member view ───────────────────────────────────────

  const displayPlots: PlotResponse[] = isAdmin || isIndependentFarmer
    ? plotList
    : (ListUserPlots.data ?? []).map((up) => ({
      id: up.plot.id,
      name: up.plot.name,
      areaHectares: up.plot.areaHectares,
      cadastralCode: null,
      subPlotsQuantity: 0,
      sector: {
        id: up.plot.sector.id,
        name: up.plot?.sector?.name,
        cooperative: { id: '', name: '' },
      },
      ownerUser: { id: '', fullName: '—', email: '' },
      workerUser: null,
      cropType: null,
      latitude: null,
      longitude: null,
      altitude: null,
      createdAt: up.assignedAt,
    }));

  const filtered = sectorFilter
    ? displayPlots.filter((p) => p.sector?.id === sectorFilter)
    : displayPlots;

  // ── Sector filter chips: only admins in cooperatives ─────────────────────────

  const visibleSectors = isAdmin
    ? sectors
    : (ListUserPlots.data ?? [])
      .map((up) => up.plot.sector)
      .filter((s, idx, arr) => arr.findIndex((x) => x.id === s.id) === idx);

  const showSectorFilter = !isIndependentFarmer && visibleSectors.length > 0;

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleSaved = (p: PlotResponse) => {
    ListPlots.onUpsert(p);
    if (detail?.id === p.id){
      showDetailPanel.on()
      setDetail(p)
      };
  };

  const handleShowDetail = async (plotId: string) => {
    setDetail(null);
    showDetailPanel.on();
    const result = await GetPlot.handler(plotId);
    if (result) setDetail(result);
  };

  const handleCloseDetail = () => {
    showDetailPanel.off();
    setDetail(null);
  };

  const handleDelete = async (p: PlotResponse) => {
    const ok = await confirm({
      title: `¿Eliminar parcela "${p.name}"?`,
      description: 'Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar',
      variant: 'destructive',
    });
    if (!ok) return;
    await DeletePlot.handler(p.id);
    ListPlots.onRemove(p.id);
    if (detail?.id === p.id) setDetail(null);
  };

  const openCreate = () => {
    setEditTarget(undefined);
    showForm.on();
  };

  const openEdit = (p: PlotResponse) => {
    setEditTarget(p);
    showForm.on();
  };

  const rowActions = (p: PlotResponse) => [
    { icon: Pencil, label: 'Editar', onClick: () => openEdit(p), inline: true },
    { icon: Trash2, label: 'Eliminar', onClick: () => handleDelete(p), variant: 'destructive' as const },
  ];

  const isLoading = isAdmin || isIndependentFarmer ? ListPlots.loading : ListUserPlots.loading;
  const totalCount = filtered.length;

  const emptyStateMessage = isAdmin
    ? { main: 'Ninguna parcela registrada', sub: 'Crea la primera usando el botón superior' }
    : isIndependentFarmer
      ? { main: 'Aún no tienes parcelas', sub: 'Crea tu primera parcela usando el botón superior' }
      : { main: 'No tienes parcelas asignadas', sub: 'Contacta al administrador para que te asigne parcelas' };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Parcelas</h1>
            <p className="mt-0.5 text-sm text-gray-500">
              {totalCount} parcela{totalCount !== 1 ? 's' : ''}
              {sectorFilter ? ' en este sector' : isAdmin ? ' registradas' : isIndependentFarmer ? ' registradas' : ' asignadas'}
            </p>
          </div>
          {canCreatePlot && (
            <Button
              onClick={openCreate}
              size={'lg'}
            >
              <Plus className="h-4 w-4" />
              Crear parcela
            </Button>
          )}
        </div>

        {showSectorFilter && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSectorFilter('')}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${!sectorFilter ? 'bg-[#27ae60] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              Todos
            </button>
            {visibleSectors.map((s) => (
              <button
                key={s.id}
                onClick={() => setSectorFilter(s.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${sectorFilter === s.id ? 'bg-[#27ae60] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        {isLoading && displayPlots.length === 0 && (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#27ae60] border-t-transparent" />
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-16">
            <p className="text-sm font-medium text-gray-500">{emptyStateMessage.main}</p>
            <p className="mt-1 text-xs text-gray-400">{emptyStateMessage.sub}</p>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="hidden overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Parcela</th>
                  {isAdmin && (
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Sector</th>
                  )}
                  {isAdmin && (
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Propietario</th>
                  )}
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Área</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Lotes</th>
                  {canCreatePlot && <th className="px-3 py-3" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => handleShowDetail(p.id)}
                    className="cursor-pointer transition-colors hover:bg-gray-50"
                  >
                    <td className="px-5 py-3 font-medium text-gray-900">{p.name}</td>
                    {isAdmin && (
                      <td className="px-5 py-3 text-gray-600">{p.sector?.name}</td>
                    )}
                    {isAdmin && (
                      <td className="px-5 py-3 text-gray-600">{p.ownerUser?.fullName}</td>
                    )}
                    <td className="px-5 py-3 text-gray-500">{p.areaHectares} ha</td>
                    <td className="px-5 py-3 text-gray-400">{p.subPlotsQuantity || '—'}</td>
                    {canCreatePlot && (
                      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                        <RowActions actions={rowActions(p)} />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="space-y-3 md:hidden">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-2 rounded-2xl border border-gray-100 bg-white px-4 py-4 shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => handleShowDetail(p.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate font-semibold text-gray-900">{p.name}</p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {isAdmin && p.sector?.name ? `${p.sector.name} · ` : ''}{p.areaHectares} ha
                  </p>
                  {isAdmin && (
                    <p className="mt-0.5 truncate text-xs text-gray-400">{p.ownerUser?.fullName}</p>
                  )}
                </button>
                {canCreatePlot && <RowActions actions={rowActions(p)} />}
              </div>
            ))}
          </div>
        )}

        {canCreatePlot && (
          <PlotFormModal
            open={showForm.active}
            onClose={showForm.off}
            onSaved={handleSaved}
            plot={editTarget}
            sectors={sectors}
            users={users}
            defaultSectorId={sectorFilter}
            isIndependentFarmer={isIndependentFarmer}
            currentUserId={userId}
          />
        )}
      </div>

      {showDetailPanel.active && (
        <PlotDetailPanel
          isLoading={GetPlot.loading}
          plot={detail}
          canEdit={canCreatePlot}
          onClose={handleCloseDetail}
          onEdit={() => {
            if (canCreatePlot && detail) openEdit(detail);
          }}
          onDelete={() => {
            if (canCreatePlot && detail) handleDelete(detail);
          }}
          onPlotUpdated={handleSaved}
        />
      )}

      {dialog}
    </>
  );
};

export default ParcelasPage;
