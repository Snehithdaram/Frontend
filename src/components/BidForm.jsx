import React, { useState } from 'react';
import { Gavel } from 'lucide-react';

function BidForm({ onPlaceBid, isActive, minBid }) {
  const [username, setUsername] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      return setError('Username is required');
    }

    const bidAmt = parseFloat(amount);
    if (isNaN(bidAmt) || bidAmt <= 0) {
      return setError('Please enter a valid amount');
    }

    if (bidAmt <= minBid) {
      return setError(`Bid must be greater than $${minBid}`);
    }

    setLoading(true);
    const result = await onPlaceBid(username.trim(), bidAmt);
    setLoading(false);

    if (result.success) {
      setAmount('');
      setUsername('');
    } else {
      setError(result.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="username">Username</label>
        <input
          type="text"
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={!isActive || loading}
          placeholder="Enter your alias..."
          maxLength={30}
        />
      </div>

      <div className="form-group">
        <label htmlFor="amount">Bid Amount ($)</label>
        <input
          type="number"
          id="amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={!isActive || loading}
          placeholder={`Min: $${(parseFloat(minBid) + 1).toFixed(2)}`}
          step="0.01"
          min={parseFloat(minBid) + 0.01}
        />
      </div>

      <button type="submit" className="btn" disabled={!isActive || loading}>
        <Gavel size={20} />
        {loading ? 'Processing...' : 'Place Bid'}
      </button>

      <div className="error-message">
        {error}
      </div>
    </form>
  );
}

export default BidForm;
