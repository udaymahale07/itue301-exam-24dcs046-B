import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, CheckCircle2, Clock, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const INITIAL_DISPATCH_QUEUE = [
  { trackingId: 'SP-104201', destinationCity: 'Surat', serviceType: 'express', status: 'booked' },
  { trackingId: 'SP-104198', destinationCity: 'Vadodara', serviceType: 'standard', status: 'in-transit' },
  { trackingId: 'SP-104175', destinationCity: 'Rajkot', serviceType: 'express', status: 'out-for-delivery' },
];

const STATUS_OPTIONS = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

/**
 * Lazy-loaded panel for delivery agents to inspect and manage parcel status updates.
 */
function AgentPanel() {
  const { customer } = useAuth();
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
          <p className="muted">
            Welcome, {customer?.name || 'Agent'}. Manage regional hub operations and parcel status updates.
          </p>
        </div>
        <span className="role-chip">Agent Access</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <Package size={18} className="stat-icon blue" />
          <div>
            <span className="stat-value">{queue.length}</span>
            <span className="stat-label">Active Queue</span>
          </div>
        </div>
        <div className="stat-card">
          <Truck size={18} className="stat-icon orange" />
          <div>
            <span className="stat-value">
              {queue.filter((item) => item.status === 'in-transit' || item.status === 'out-for-delivery').length}
            </span>
            <span className="stat-label">In Transit</span>
          </div>
        </div>
        <div className="stat-card">
          <Clock size={18} className="stat-icon purple" />
          <div>
            <span className="stat-value">
              {queue.filter((item) => item.status === 'booked').length}
            </span>
            <span className="stat-label">Awaiting Pickup</span>
          </div>
        </div>
        <div className="stat-card">
          <CheckCircle2 size={18} className="stat-icon green" />
          <div>
            <span className="stat-value">
              {queue.filter((item) => item.status === 'delivered').length}
            </span>
            <span className="stat-label">Delivered</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Status Update Placeholder</h2>
          <p className="muted">
            Use <code>PATCH /api/v1/parcels/:id/status</code> or <code>PATCH /api/v1/hubs/:id</code> via API client, or preview status transitions below.
          </p>
        </div>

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
