export default function AgentPanel() {
  return (
    <div className="container">
      <div className="card">
        <h1 className="form-title">Agent Operations Panel</h1>
        <p className="form-subtitle">
          Restricted to authenticated delivery agents (`role: agent`).
        </p>
        <div className="alert alert-success" style={{ marginBottom: 0 }}>
          Parcel status update controls and hub operational toggles will appear here.
          Agents can advance parcel statuses sequentially (`booked` → `in-transit` →
          `out-for-delivery` → `delivered`) via `PATCH /api/v1/parcels/:id/status`.
        </div>
      </div>
    </div>
  );
}
