const STATUS_COLOURS = {
  booked: { background: '#dbeafe', color: '#1d4ed8' },
  'in-transit': { background: '#ffedd5', color: '#c2410c' },
  'out-for-delivery': { background: '#f3e8ff', color: '#7e22ce' },
  delivered: { background: '#dcfce7', color: '#15803d' },
  cancelled: { background: '#f1f5f9', color: '#475569' },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const pillStyle = STATUS_COLOURS[status] || STATUS_COLOURS.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>
        <div className="badges">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={pillStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div>
          <span className="parcel-detail-label">Destination</span>
          <span className="parcel-detail-value">{destinationCity}</span>
        </div>
        <div>
          <span className="parcel-detail-label">Weight</span>
          <span className="parcel-detail-value">{weightKg} kg</span>
        </div>
        <div>
          <span className="parcel-detail-label">Service</span>
          <span className="parcel-detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div>
          <span className="parcel-detail-label">Charge</span>
          <span className="parcel-detail-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </article>
  );
}
