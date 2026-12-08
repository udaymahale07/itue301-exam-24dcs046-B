import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Boxes, CheckCircle2, Clock, PlusCircle, Truck } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const FILTER_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

/**
 * Displays the authenticated customer's parcels fetched from /api/v1/parcels/my,
 * with client-side status filtering and optimistic-free state update on cancellation.
 */
function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let isActive = true;

    const fetchMyParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await apiFetch('/parcels/my', { token });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to fetch parcels');
        }

        const data = await response.json();
        const parcelList = Array.isArray(data) ? data : data.parcels || [];
        if (isActive) {
          setParcels(parcelList);
        }
      } catch {
        if (isActive) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchMyParcels();
    return () => {
      isActive = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    const parcelId = target?._id || trackingId;

    try {
      const response = await apiFetch(`/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        token,
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        setError(errData.message || errData.error || 'Unable to cancel parcel.');
        return;
      }

      const data = await response.json();
      const updatedParcel = data.parcel || data;

      setParcels((prev) =>
        prev.map((parcel) =>
          parcel._id === updatedParcel._id || parcel.trackingId === trackingId
            ? updatedParcel
            : parcel
        )
      );
    } catch {
      setError('Unable to cancel parcel. Please try again.');
    }
  };

  // Derived at render time without mutating or duplicating state
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="muted">Track your active shipments and cancel booked orders.</p>
        </div>

        <div className="button-row">
          <div className="filter-group">
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="status-filter"
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {FILTER_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status === 'All' ? 'All Statuses' : status}
                </option>
              ))}
            </select>
          </div>

          <Link to="/book" className="btn btn-primary">
            <PlusCircle size={16} />
            <span>Book New Parcel</span>
          </Link>
        </div>
      </div>

      {!loading && !error && parcels.length > 0 && (
        <div className="stats-grid">
          <div className="stat-card">
            <Boxes size={18} className="stat-icon blue" />
            <div>
              <span className="stat-value">{parcels.length}</span>
              <span className="stat-label">Total Shipments</span>
            </div>
          </div>
          <div className="stat-card">
            <Clock size={18} className="stat-icon purple" />
            <div>
              <span className="stat-value">
                {parcels.filter((p) => p.status === 'booked').length}
              </span>
              <span className="stat-label">Booked</span>
            </div>
          </div>
          <div className="stat-card">
            <Truck size={18} className="stat-icon orange" />
            <div>
              <span className="stat-value">
                {parcels.filter((p) => p.status === 'in-transit' || p.status === 'out-for-delivery').length}
              </span>
              <span className="stat-label">In Transit</span>
            </div>
          </div>
          <div className="stat-card">
            <CheckCircle2 size={18} className="stat-icon green" />
            <div>
              <span className="stat-value">
                {parcels.filter((p) => p.status === 'delivered').length}
              </span>
              <span className="stat-label">Delivered</span>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="card loading-state" role="status">
          Loading your parcels…
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card empty-state">
          <p>
            {parcels.length === 0
              ? 'No parcels found yet.'
              : `No parcels with status "${statusFilter}".`}
          </p>
          {parcels.length === 0 && (
            <Link to="/book" className="btn btn-primary">
              Book your first parcel
            </Link>
          )}
        </div>
      )}

      {!loading && filteredParcels.length > 0 && (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyParcelsPage;
