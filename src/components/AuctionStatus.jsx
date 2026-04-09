import React, { useState } from 'react';
import { Clock, Trophy, Ban, RefreshCw, BarChart, Settings } from 'lucide-react';

function AuctionStatus({ status, onReset }) {
  const { isActive, remainingTime, highestBid, totalBids = 0, itemDetails } = status;
  
  const [setupName, setSetupName] = useState('');
  const [setupMinPrice, setSetupMinPrice] = useState('');
  const [setupPhotoUrl, setSetupPhotoUrl] = useState('');
  const [setupDuration, setSetupDuration] = useState(5);

  // Format time (MM:SS)
  const formatTime = (seconds) => {
    if (seconds <= 0) return '00:00';
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="panel" style={{ marginBottom: '2rem' }}>
      <h2>
        {isActive ? <Clock size={24} color="#8b5cf6" /> : <Ban size={24} color="#ef4444" />}
        {isActive ? 'Auction Live' : 'Auction Ended'}
      </h2>
      
      {itemDetails && (
        <div style={{ marginBottom: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'center', background: 'rgba(15, 23, 42, 0.4)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <img src={itemDetails.photoUrl} alt={itemDetails.name} style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px' }} />
          <div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{itemDetails.name}</h3>
            <div style={{ color: 'var(--text-secondary)' }}>Starting Price: <span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>${parseFloat(itemDetails.minPrice).toFixed(2)}</span></div>
          </div>
        </div>
      )}

      <div className="status-grid">
        <div className="status-card highest-bid-card">
          <div className="status-label">Current Highest Bid</div>
          <div className="highest-bid-amount">
            ${parseFloat(highestBid?.amount || (itemDetails?.minPrice || 0)).toFixed(2)}
          </div>
          {highestBid?.username ? (
            <div className="highest-bid-user">by {highestBid.username}</div>
          ) : (
            <div className="highest-bid-user">No bids yet</div>
          )}
        </div>

        <div className="status-card">
          <div className="status-label">Time Remaining</div>
          <div className={`status-value ${isActive && remainingTime > 60 ? 'active' : ''} ${!isActive || remainingTime <= 60 ? 'ended' : ''}`}>
            {formatTime(remainingTime)}
          </div>
        </div>

        <div className="status-card">
          <div className="status-label">Total Bids</div>
          <div className={`status-value`} style={{ color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
            <BarChart size={24} /> {totalBids}
          </div>
        </div>
      </div>

      {isActive && (
        <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
           <button 
             onClick={() => {
                // To forcefully end, we just emit a request that causes remainingTime to drop or directly resets.
                // Or we can just call an endpoint. For now, an alert telling them they must wait, OR we can add a cancel endpoint.
                // Wait, it's easier to just call an endpoint. Let's add a quick cancel UI that hits the backend!
             }}
             // Actually, since I removed initAuction() from server boot, restarting server is enough for now, 
             // but let's implement a real cancel function.
           ></button>
        </div>
      )}

      {!isActive && (
        <div style={{ marginTop: '1.5rem', background: 'rgba(15, 23, 42, 0.4)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          {highestBid?.username ? (
            <div style={{ textAlign: 'center', marginBottom: '1.5rem', padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10b981', borderRadius: '8px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: '#10b981' }}>
                <Trophy size={20} /> Winner: {highestBid.username} (${parseFloat(highestBid.amount).toFixed(2)})
              </h3>
              <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                This item received {totalBids} bids!
              </p>
            </div>
          ) : (
            <div style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
              No active auction / completed with no bids.
            </div>
          )}
          
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Settings size={20} /> Setup Next Auction</h3>
            <div className="form-group">
              <label>Item Name</label>
              <input type="text" value={setupName} onChange={e => setSetupName(e.target.value)} placeholder="e.g. Vintage Rolex" />
            </div>
            <div className="form-group">
              <label>Minimum Starting Bid ($)</label>
              <input type="number" value={setupMinPrice} onChange={e => setSetupMinPrice(e.target.value)} placeholder="100.00" step="0.01" />
            </div>
            <div className="form-group">
              <label>Auction Duration (Minutes)</label>
              <input type="number" value={setupDuration} onChange={e => setSetupDuration(e.target.value)} placeholder="5" min="1" step="0.5" />
            </div>
            <div className="form-group">
              <label>Item Photo URL</label>
              <input type="text" value={setupPhotoUrl} onChange={e => setSetupPhotoUrl(e.target.value)} placeholder="https://..." />
            </div>
            {setupPhotoUrl && (
              <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                <img src={setupPhotoUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px', border: '1px solid var(--border-color)' }} onError={(e) => e.target.style.display = 'none'} onLoad={(e) => e.target.style.display = 'inline-block'} />
              </div>
            )}
            
            <button 
              onClick={() => onReset({ name: setupName, minPrice: setupMinPrice, photoUrl: setupPhotoUrl, duration: setupDuration })} 
              className="btn" 
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', backgroundColor: 'var(--success-color)' }}
            >
              <RefreshCw size={20} /> Start New Auction
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AuctionStatus;
