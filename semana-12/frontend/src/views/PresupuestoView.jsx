function PresupuestoView() {
  const presupuestoBase = 12500
  const igvAplicado = 0.18

  return (
    <>
      <header className="app-header">
        <h1 className="view-title investigation-title">
          Sistema de Gestión de Inventario — Investigación Propia
        </h1>
      </header>
      <div className="card-calculo investigation-calculation">
        <p><strong>Presupuesto asignado al área:</strong> S/ {presupuestoBase.toFixed(2)}</p>
        <p><strong>Monto estimado por IGV (18%):</strong> S/ {(presupuestoBase * igvAplicado).toFixed(2)}</p>
      </div>
    </>
  )
}

export default PresupuestoView
