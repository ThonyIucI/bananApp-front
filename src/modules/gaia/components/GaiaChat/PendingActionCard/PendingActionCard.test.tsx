import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockCreateHandler = vi.fn();

vi.mock('@/modules/field-tasks/hooks/useCreateFieldTask', () => ({
  useCreateFieldTask: () => ({ loading: false, handler: mockCreateHandler }),
}));

// Lucide icons stub — avoid SVG rendering issues in jsdom
vi.mock('lucide-react', () => ({
  CheckCircle: () => null,
  XCircle: () => null,
  Leaf: () => null,
}));

import { PendingActionCard } from './index';
import type { IPendingAction } from '../../../types/gaia-live.types';

const mockAction: IPendingAction = {
  tool: 'register_field_task',
  humanSummary: 'Registrar: Riego · 31/05/2025 07:00',
  payload: {
    plotId: 'plot-abc',
    taskTypeKey: 'irrigation',
    performedAt: '2025-05-31T07:00:00',
    notes: null,
    details: [],
    performedByUserId: 'user-1',
  },
};

describe('PendingActionCard', () => {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();

  beforeEach(() => {
    mockCreateHandler.mockClear();
    onConfirm.mockClear();
    onCancel.mockClear();
  });

  it('muestra el humanSummary de la acción', () => {
    render(<PendingActionCard action={mockAction} onConfirm={onConfirm} onCancel={onCancel} />);
    expect(screen.getByText('Registrar: Riego · 31/05/2025 07:00')).toBeInTheDocument();
  });

  it('al confirmar llama a useCreateFieldTask.handler con plotId y el resto del payload', async () => {
    mockCreateHandler.mockResolvedValue({ id: 'ft-1' });
    render(<PendingActionCard action={mockAction} onConfirm={onConfirm} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole('button', { name: /confirmar/i }));

    await waitFor(() => {
      expect(mockCreateHandler).toHaveBeenCalledWith(
        'plot-abc',
        expect.objectContaining({ taskTypeKey: 'irrigation', performedAt: '2025-05-31T07:00:00' }),
      );
    });
  });

  it('llama a onConfirm tras una creación exitosa', async () => {
    mockCreateHandler.mockResolvedValue({ id: 'ft-1' });
    render(<PendingActionCard action={mockAction} onConfirm={onConfirm} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole('button', { name: /confirmar/i }));

    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
  });

  it('no llama a onConfirm si el handler retorna null (error)', async () => {
    mockCreateHandler.mockResolvedValue(null);
    render(<PendingActionCard action={mockAction} onConfirm={onConfirm} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole('button', { name: /confirmar/i }));

    await waitFor(() => expect(mockCreateHandler).toHaveBeenCalled());
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('al cancelar llama a onCancel sin llamar al handler', () => {
    render(<PendingActionCard action={mockAction} onConfirm={onConfirm} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole('button', { name: /cancelar/i }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(mockCreateHandler).not.toHaveBeenCalled();
  });
});
