import { useState } from 'react';
import { Link } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';

const INITIAL_PARCELS = [
  {
    trackingId: 'SP-104201',
    destinationCity: 'Surat',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
  {
    trackingId: 'SP-104198',
    destinationCity: 'Vadodara',
    weightKg: 3.5,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 120,
  },
  {
    trackingId: 'SP-104175',
    destinationCity: 'Rajkot',
    weightKg: 1.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 120,
  },
  {
    trackingId: 'SP-104112',
    destinationCity: 'Ahmedabad',
    weightKg: 5,
    serviceType: 'standard',
    status: 'delivered',
    charge: 150,
  },
  {
    trackingId: 'SP-104099',
    destinationCity: 'Bhavnagar',
    weightKg: 1,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 70,
  },
];

const loadInitialParcels = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('swiftparcel_local_parcels') || '[]');
    if (Array.isArray(saved) && saved.length > 0) {
      return [...saved, ...INITIAL_PARCELS];
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_PARCELS;
};

/**
 * Displays the authenticated customer's parcels using presentational ParcelCard components.
 */
function MyParcelsPage() {
  const [parcels, setParcels] = useState(loadInitialParcels);

  const handleCancel = (trackingId) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel
      )
    );

    try {
      const saved = JSON.parse(localStorage.getItem('swiftparcel_local_parcels') || '[]');
      const updatedSaved = saved.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel
      );
      localStorage.setItem('swiftparcel_local_parcels', JSON.stringify(updatedSaved));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="muted">Track your active shipments and cancel booked orders.</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Parcel
        </Link>
      </div>

      {parcels.length === 0 ? (
        <div className="card empty-state">
          <p>No parcels found yet.</p>
          <Link to="/book" className="btn btn-primary">
            Book your first parcel
          </Link>
        </div>
      ) : (
        <div className="parcels-grid">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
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
