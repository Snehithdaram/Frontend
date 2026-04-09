import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { History, Trophy, Users, Trash2 } from 'lucide-react';

function PreviousAuctions() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/history');
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch history', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation(); // prevent trigger if we had card clicks
    try {
      await axios.delete(`http://localhost:5000/api/history/${id}`);
      fetchHistory();
    } catch (error) {
      console.error('Failed to delete history', error);
    }
  };

  useEffect(() => {
    fetchHistory();
    
    // Automatically poll every 5 seconds to stay updated
    const interval = setInterval(fetchHistory, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading && history.length === 0) return null;

  return (
    <div className="panel" style={{ marginTop: '2rem' }}>
      <h2><History size={24} color="#8b5cf6" /> Previous Auctions History</h2>
      
      {history.length === 0 ? (
        <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
          No auctions have ended yet.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
          {history.map((auction) => (
            <div key={auction.id} className="auction-card" style={{ 
              background: 'rgba(15, 23, 42, 0.6)', 
              border: '1px solid var(--border-color)', 
              borderRadius: '12px', 
              display: 'flex',
              flexDirection: 'column'
            }}>
              <button 
                onClick={(e) => handleDelete(e, auction.id)}
                style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  background: 'rgba(239, 68, 68, 0.8)',
                  backdropFilter: 'blur(4px)',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.4rem',
                  cursor: 'pointer',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 20
                }}
                className="delete-hover-btn"
                title="Delete this history record"
              >
                <Trash2 size={16} />
              </button>

              {/* Hover Overlay */}
              <div className="bidders-overlay">
                <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Users size={18} color="#8b5cf6" /> Bids ({auction.total_bids})
                </h4>
                {auction.bids_list && auction.total_bids > 0 ? (
                  <div className="bidders-list" style={{ flexDirection: 'column' }}>
                    {(() => {
                      try {
                        const parsedBids = JSON.parse(auction.bids_list);
                        return parsedBids.map((bid, idx) => (
                          <div key={idx} style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between',
                            padding: '0.5rem',
                            background: 'rgba(255,255,255,0.05)',
                            borderRadius: '6px',
                            fontSize: '0.9rem'
                          }}>
                            <span>{bid.username}</span>
                            <span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>${parseFloat(bid.amount).toFixed(2)}</span>
                          </div>
                        ));
                      } catch (e) {
                        return <div style={{ color: 'var(--danger-color)' }}>Error parsing bids</div>;
                      }
                    })()}
                  </div>
                ) : (
                  <div style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>No bids were placed.</div>
                )}
              </div>

              {auction.photo_url && (
                <div style={{ height: '150px', width: '100%', overflow: 'hidden' }}>
                  <img src={auction.photo_url} alt={auction.item_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <div style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{auction.item_name}</h3>
                
                {auction.winner_username ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', marginBottom: '0.5rem' }}>
                      <Trophy size={16} /> <strong>{auction.winner_username}</strong> won!
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-color)', marginBottom: '1rem' }}>
                      ${parseFloat(auction.winning_amount).toFixed(2)}
                    </div>
                  </>
                ) : (
                  <div style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    Ended with no bids.
                  </div>
                )}
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                  <Users size={16} /> {auction.total_bids} total bids
                  <span style={{ marginLeft: 'auto' }}>
                    ID: #{auction.auction_id}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PreviousAuctions;
