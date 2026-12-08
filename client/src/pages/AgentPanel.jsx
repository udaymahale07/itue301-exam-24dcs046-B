import { useState } from 'react';

const INITIAL_DISPATCH_QUEUE = [
  { trackingId: 'SP-104201', destinationCity: 'Surat', serviceType: 'express', status: 'booked' },
  { trackingId: 'SP-104198', destinationCity: 'Vadodara', serviceType: 'standard', status: 'in-transit' },
  { trackingId: 'SP-104175', destinationCity: 'Rajkot', serviceType: 'express', status: 'out-for-delivery' },
];

const STATUS_OPTIONS = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

/**
 * Lazy-loaded panel for delivery agents to inspect and update parcel delivery status.
 */
function AgentPanel() {
  const [queue, setQueue] = useState(INITIAL_DISPATCH_QUEUE);

  const handleStatusChange = (trackingId, nextStatus) => {
    setQueue((prev) =>
      prev.map((item) =>
        item.trackingId === trackingId ? { ...item, status: nextStatus } : item
      )
    );
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Agent Dispatch Panel</h1>
          <p className="muted">Update live parcel transit statuses across regional hubs.</p>
        </div>
        <span className="role-chip">Agent Access</span>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="agent-table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Destination</th>
                <th>Service</th>
                <th>Current Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((item) => (
                <tr key={item.trackingId}>
                  <td className="mono">{item.trackingId}</td>
                  <td>{item.destinationCity}</td>
                  <td className="capitalize">{item.serviceType}</td>
                  <td className="capitalize">{item.status}</td>
                  <td>
                    <select
                      aria-label={`Status for ${item.trackingId}`}
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.trackingId, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default AgentPanel;
