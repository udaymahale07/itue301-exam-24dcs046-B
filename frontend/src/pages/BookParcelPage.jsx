import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

/**
 * Controlled parcel booking form with live render-derived charge estimation and API submission.
 */
function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let isActive = true;

    const loadHubs = async () => {
      setHubsLoading(true);
      try {
        const response = await apiFetch('/hubs', { token });
        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (!response.ok) {
          throw new Error('Failed to load hubs');
        }
        const data = await response.json();
        const hubList = Array.isArray(data) ? data : data.hubs || [];
        if (isActive) {
          setHubs(hubList);
          if (hubList.length > 0) {
            setOriginHubId(hubList[0]._id);
          }
        }
      } catch {
        if (isActive) {
          setFeedback({ type: 'error', message: 'Unable to load origin hubs. Please try again.' });
        }
      } finally {
        if (isActive) {
          setHubsLoading(false);
        }
      }
    };

    loadHubs();
    return () => {
      isActive = false;
    };
  }, [token, logout, navigate]);

  // Derived directly during render from weightKg and serviceType (no separate state)
  const parsedWeight = parseFloat(weightKg);
  const estimatedCharge =
    !Number.isNaN(parsedWeight) && parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!originHubId || !destinationCity.trim() || Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      setFeedback({ type: 'error', message: 'Please select an origin hub and enter valid parcel details.' });
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiFetch('/parcels', {
        method: 'POST',
        token,
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setFeedback({
          type: 'error',
          message: data.message || data.error || 'Failed to book parcel.',
        });
        return;
      }

      const createdParcel = data.parcel || data;
      const trackingId = createdParcel.trackingId;
      const serverCharge = createdParcel.charge ?? estimatedCharge;

      setFeedback({
        type: 'success',
        message: `Parcel booked successfully! Tracking ID: ${trackingId} (₹${serverCharge})`,
        trackingId,
      });
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch {
      setFeedback({ type: 'error', message: 'Network error while booking parcel. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container narrow">
      <div className="card">
        <div className="card-header">
          <h1>Book a Parcel</h1>
          <p className="muted">Enter shipment details for instant fare calculation.</p>
        </div>

        {feedback && (
          <div
            className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
            role="status"
          >
            <span>{feedback.message}</span>
            {feedback.type === 'success' && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => navigate('/my-parcels')}
              >
                View My Parcels
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="origin-hub">Origin Hub</label>
            <select
              id="origin-hub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading || hubs.length === 0}
              required
            >
              {hubsLoading ? (
                <option value="">Loading hubs...</option>
              ) : hubs.length === 0 ? (
                <option value="">No operational hubs available</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} ({hub.city} - {hub.pincode})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destination-city">Destination City</label>
            <input
              id="destination-city"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g., Surat"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weight-kg">Weight (kg)</label>
              <input
                id="weight-kg"
                type="number"
                min="0.1"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="e.g., 2"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="service-type">Service Type</label>
              <select
                id="service-type"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </div>
          </div>

          <div className="estimate-banner" aria-live="polite">
            <span className="estimate-label">Estimated charge: ₹{estimatedCharge}</span>
            <span className="estimate-formula">
              Base ₹50 + ₹20/kg{serviceType === 'express' ? ' × 1.5 Express' : ''}
            </span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting || hubsLoading || hubs.length === 0}
          >
            {submitting ? 'Booking Parcel...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default BookParcelPage;
