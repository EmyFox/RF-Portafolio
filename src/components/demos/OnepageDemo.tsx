import React from 'react';

export default function OnepageDemo() {
  return (
    <div className="p-6">
      <h4 className="text-lg font-bold mb-2">Demo base: Tarjeta de presentación</h4>
      <p className="mb-4 text-sm rf-muted">Componente placeholder para construir la tarjeta de presentación (onepage). Aquí puedes empezar a añadir el layout móvil/desktop, datos y CTA a WhatsApp.</p>
      <div className="rounded-lg border border-base-300/60 bg-base-100 p-4">
        <div className="h-40 bg-base-200 rounded-md mb-3 flex items-center justify-center text-xs rf-subtle">Preview 16:9</div>
        <div className="space-y-2">
          <div className="h-4 w-3/4 bg-base-200 rounded" />
          <div className="h-3 w-1/2 bg-base-200 rounded" />
          <div className="h-8 w-32 btn btn-primary">Botón WhatsApp</div>
        </div>
      </div>
    </div>
  );
}
