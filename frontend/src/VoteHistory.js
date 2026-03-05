import React, { useState, useEffect } from 'react';

function VoteHistory({ contract }) {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    if (!contract) return;
    const fetchEvents = async () => {
      const filter = contract.filters.VoteCast();
      const logs = await contract.queryFilter(filter, -1000);
      setEvents(logs.map(l => ({
        voter: l.args.voter,
        candidateId: l.args.candidateId.toString(),
        time: new Date(Number(l.args.timestamp) * 1000).toLocaleString()
      })).reverse());
    };
    fetchEvents();
  }, [contract]);

  return (
    <div className="history-container">
      <h3>📜 היסטוריית הצבעות (On-Chain Events)</h3>
      <div className="history-list">
        {events.map((e, i) => (
          <div key={i} className="history-item">
            <span>👤 {e.voter.substring(0,6)}... הצביע למועמד {e.candidateId}</span>
            <small>{e.time}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
export default VoteHistory;