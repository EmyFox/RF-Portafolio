import React from 'react';

export default function ReservationsDemo() {
  return (
    <div className="p-6">
      <h4 className="text-lg font-bold mb-2">Demo base: Reservas y citas</h4>
      <p className="mb-4 text-sm rf-muted">Placeholder para reservas: calendario simple, selección de horario y confirmación.</p>
      <div className="rounded-md border border-base-300/60 p-4">
        <div className="h-40 bg-base-200 rounded mb-3 flex items-center justify-center">Calendario (placeholder)</div>
        <div className="flex gap-2">
          <div className="h-8 w-24 btn">Reservar</div>
          <div className="h-8 w-24 btn btn-ghost">Cancelar</div>
        </div>
      </div>
    </div>
  );
}
