function PresupuestoPage() {
  const presupuestoBase = 12500
  const igvAplicado = 0.18

  return (
    <>
      <h1 className="view-title investigation-title">Presupuesto e IGV</h1>
      <div className="card-calculo investigation-calculation">
        <p><strong>Presupuesto asignado al área:</strong> S/ {presupuestoBase.toFixed(2)}</p>
        <p><strong>Monto estimado por IGV (18%):</strong> S/ {(presupuestoBase * igvAplicado).toFixed(2)}</p>
      </div>
    </>
  )
}

export default PresupuestoPage
