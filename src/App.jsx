import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import AuctionStatus from './components/AuctionStatus';
import BidForm from './components/BidForm';
import BidHistory from './components/BidHistory';
import PreviousAuctions from './components/PreviousAuctions';

const BACKEND_URL = 'http://localhost:5000';
// Initialize outside component to prevent multiple connections
const socket = io(BACKEND_URL);

function App() {
  const [status, setStatus] = useState({
    isActive: true,
    remainingTime: 0,
    endTime: null,
    highestBid: { amount: 0, username: null }
  });
  const [bids, setBids] = useState([]);

  useEffect(() => {
    // Fetch initial active bids on load
    axios.get(`${BACKEND_URL}/api/bids`)
      .then(res => setBids(res.data))
      .catch(err => console.error('Failed to fetch initial bids', err));

    // Listen for regular status updates (timer)
    socket.on('status_update', (data) => {
      setStatus(prev => ({
        ...prev,
        ...data
      }));
    });

    // Listen for exciting new bids instantly
    socket.on('new_bid', (bidData) => {
      setStatus(prev => ({ ...prev, highestBid: bidData }));
      setBids(prev => {
        const remainingBids = prev.filter(bid => bid.username !== bidData.username);
        return [bidData, ...remainingBids];
      });
    });

    // Listen for auction reset
    socket.on('auction_reset', () => {
      setBids([]);
    });

    return () => {
      socket.off('status_update');
      socket.off('new_bid');
      socket.off('auction_reset');
    };
  }, []);

  const handlePlaceBid = async (username, amount) => {
    try {
      await axios.post(`${BACKEND_URL}/api/bid`, { username, amount });
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.error || 'Failed to place bid' 
      };
    }
  };

  const handleStartAuction = async (details) => {
    try {
      await axios.post(`${BACKEND_URL}/api/reset-auction`, details);
    } catch (error) {
      console.error('Failed to reset/start auction', error);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Exclusive Auction</h1>
        <p className="subtitle">Bid on the highly coveted premium mystery item</p>
      </header>

      <div className="dashboard">
        <div className="main-panel">
          <AuctionStatus status={status} onReset={handleStartAuction} />
          
          <div className="panel">
            <h2>Place Your Bid</h2>
            <BidForm 
              onPlaceBid={handlePlaceBid} 
              isActive={status.isActive} 
              minBid={status.highestBid.amount} 
            />
          </div>
        </div>

        <div className="side-panel">
          <BidHistory bids={bids} highestBidAmount={status.highestBid.amount} />
        </div>
      </div>

      <PreviousAuctions />
    </div>
  );
}

export default App;
