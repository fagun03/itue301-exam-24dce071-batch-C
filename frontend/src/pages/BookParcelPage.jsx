import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Derived during render from weightKg and serviceType (not stored in state)
  const numericWeight = Number(weightKg);
  const validWeight = !Number.isNaN(numericWeight) && numericWeight > 0 ? numericWeight : 0;
  const baseCharge = 50 + 20 * validWeight;
  const estimatedCharge =
    validWeight > 0
      ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
      : 0;

  useEffect(() => {
    let active = true;

    async function loadHubs() {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        if (!res.ok) return;
        const data = await res.json();
        const hubList = data.hubs || [];
        if (active) {
          setHubs(hubList);
          const firstOperational = hubList.find((h) => h.isOperational) || hubList[0];
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch {
        // Hubs dropdown remains empty if server is unreachable
      }
    }

    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to book parcel.');
      }

      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message || 'Unable to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '560px', margin: '0 auto' }}>
        <h1 className="form-title">Book a Parcel</h1>
        <p className="form-subtitle">
          Enter shipment details to calculate your estimate and generate a tracking ID.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {bookedTrackingId && (
          <div className="alert alert-success">
            Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="originHub">
              Origin Hub
            </label>
            <select
              id="originHub"
              className="form-select"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              <option value="">-- Select an Origin Hub --</option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city} - {hub.pincode})
                  {!hub.isOperational ? ' [Non-Operational]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="destinationCity">
              Destination City
            </label>
            <input
              id="destinationCity"
              type="text"
              className="form-input"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Ahmedabad"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="weightKg">
              Weight (kg)
            </label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              className="form-input"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="serviceType">
              Service Type
            </label>
            <select
              id="serviceType"
              className="form-select"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </div>

          <div className="estimate-box">
            Estimated charge: ₹{estimatedCharge}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Booking Parcel…' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}
