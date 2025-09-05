import React from 'react';

export default function CatalogDemo() {
  return (
    <div className="p-6">
      <h4 className="text-lg font-bold mb-2">Demo base: Catálogo sin carrito</h4>
      <p className="mb-4 text-sm rf-muted">Placeholder para catálogo: galería, filtros simples y fichas de producto (sin carrito).</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-md border border-base-300/60 p-3">
          <div className="h-28 bg-base-200 rounded mb-2" />
          <div className="h-4 w-3/4 bg-base-200 rounded mb-1" />
          <div className="h-3 w-1/2 bg-base-200 rounded" />
        </div>
        <div className="rounded-md border border-base-300/60 p-3">
          <div className="h-28 bg-base-200 rounded mb-2" />
          <div className="h-4 w-3/4 bg-base-200 rounded mb-1" />
          <div className="h-3 w-1/2 bg-base-200 rounded" />
        </div>
      </div>
    </div>
  );
}
