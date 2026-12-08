const STATUS_COLOR_MAP = {
  booked: { bg: '#dbeafe', text: '#1d4ed8', border: '#93c5fd', label: 'Booked' },
  'in-transit': { bg: '#ffedd5', text: '#c2410c', border: '#fdba74', label: 'In Transit' },
  'out-for-delivery': { bg: '#f3e8ff', text: '#7e22ce', border: '#d8b4fe', label: 'Out for Delivery' },
  delivered: { bg: '#dcfce7', text: '#15803d', border: '#86efac', label: 'Delivered' },
  cancelled: { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1', label: 'Cancelled' },
};

/**
 * Presentational card displaying a parcel's details, status badge, express tag, and cancel action.
 */
function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div className="parcel-id-group">
          <span className="parcel-tracking-id">{trackingId}</span>
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        </div>

        <span
          className="status-pill"
          style={{
            backgroundColor: statusStyle.bg,
            color: statusStyle.text,
            borderColor: statusStyle.border,
          }}
        >
          {statusStyle.label || status}
        </span>
      </div>

      <div className="parcel-details-grid">
        <div className="parcel-detail">
          <span className="detail-label">Destination City</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Service Type</span>
          <span className="detail-value capitalize">{serviceType}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Charge</span>
          <span className="detail-value price">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel && onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

export default ParcelCard;
