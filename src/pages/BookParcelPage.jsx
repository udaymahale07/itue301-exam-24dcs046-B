import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SAMPLE_HUBS = [
  { id: 'hub-amd', name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001' },
  { id: 'hub-brd', name: 'Vadodara Express Hub', city: 'Vadodara', pincode: '390001' },
  { id: 'hub-srt', name: 'Surat South Hub', city: 'Surat', pincode: '395003' },
  { id: 'hub-rjk', name: 'Rajkot West Hub', city: 'Rajkot', pincode: '360001' },
];

/**
 * Controlled parcel booking form with live render-derived charge estimation.
 */
function BookParcelPage() {
  const navigate = useNavigate();

  const [originHub, setOriginHub] = useState(SAMPLE_HUBS[0].id);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [feedback, setFeedback] = useState(null);

  // Derived directly during render from weightKg and serviceType (no separate state)
  const parsedWeight = parseFloat(weightKg);
  const estimatedCharge =
    !Number.isNaN(parsedWeight) && parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!destinationCity.trim() || Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      setFeedback({ type: 'error', message: 'Please enter a valid destination city and weight.' });
      return;
    }

    const trackingId = `SP-${Math.floor(100000 + Math.random() * 900000)}`;
    const newParcel = {
      trackingId,
      originHub,
      destinationCity: destinationCity.trim(),
      weightKg: parsedWeight,
      serviceType,
      status: 'booked',
      charge: estimatedCharge,
    };

    try {
      const existing = JSON.parse(localStorage.getItem('swiftparcel_local_parcels') || '[]');
      localStorage.setItem('swiftparcel_local_parcels', JSON.stringify([newParcel, ...existing]));
    } catch {
      // Ignore storage errors
    }

    setFeedback({
      type: 'success',
      message: `Parcel ${trackingId} booked for ₹${estimatedCharge}.`,
    });
    setDestinationCity('');
    setWeightKg('');
    setServiceType('standard');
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
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
            >
              {SAMPLE_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.name} ({hub.city} - {hub.pincode})
                </option>
              ))}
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

          <button type="submit" className="btn btn-primary btn-full">
            Confirm Booking
          </button>
        </form>
      </div>
    </section>
  );
}

export default BookParcelPage;
