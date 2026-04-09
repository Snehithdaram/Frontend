import React from 'react';
import { Activity } from 'lucide-react';

function BidHistory({ bids, highestBidAmount }) {
  return (
    <div className="panel" style={{ height: '100%' }}>
      <h2><Activity size={24} color="#3b82f6" /> Live Bid Stream</h2>
      
      {bids.length === 0 ? (
        <div style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '2rem' }}>
          Waiting for the first bid...
        </div>
      ) : (
        <div className="bid-stream">
          {bids.map((bid, i) => (
            <div 
              key={i} 
              className="bid-item" 
              style={{
                borderColor: parseFloat(bid.amount) === parseFloat(highestBidAmount) && i === 0 
                  ? 'rgba(139, 92, 246, 0.5)' 
                  : 'rgba(255,255,255,0.05)'
              }}
            >
              <div className="user">{bid.username}</div>
              <div className="amount">${parseFloat(bid.amount).toFixed(2)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BidHistory;
