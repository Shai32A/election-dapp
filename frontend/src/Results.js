import React, { useState, useEffect } from 'react';

function Results({ contract }) {
  const [winner, setWinner] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [electionEnded, setElectionEnded] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    if (contract) {
      checkElectionStatus();
      fetchCandidates();
    }
  }, [contract]);

  // ספירה לאחור
  useEffect(() => {
    const timer = setInterval(() => checkElectionStatus(), 1000);
    return () => clearInterval(timer);
  }, [contract]);

  const checkElectionStatus = async () => {
    if (!contract) return;
    try {
      const start = await contract.electionStart();
      const end = await contract.electionEnd();
      const now = Math.floor(Date.now() / 1000);
      const startNum = Number(start);
      const endNum = Number(end);

      if (startNum === 0) {
        setTimeLeft("⏳ זמן הבחירות טרם נקבע");
        return;
      }
      if (now < startNum) {
        const diff = startNum - now;
        setTimeLeft(`🟡 הבחירות יפתחו בעוד ${formatTime(diff)}`);
        setElectionEnded(false);
      } else if (now >= startNum && now <= endNum) {
        const diff = endNum - now;
        setTimeLeft(`🟢 הבחירות פתוחות! נסגרות בעוד ${formatTime(diff)}`);
        setElectionEnded(false);
      } else {
        setTimeLeft("🔴 הבחירות הסתיימו");
        setElectionEnded(true);
        fetchWinner();
      }
    } catch (err) { console.error(err); }
  };

  const fetchWinner = async () => {
    try {
      const result = await contract.getWinner();
      setWinner({ name: result[0], votes: result[1].toString() });
    } catch (err) { console.error("לא ניתן לקבל מנצח:", err); }
  };

  const fetchCandidates = async () => {
    try {
      const list = [];
      let i = 0;
      while (true) {
        try {
          const c = await contract.candidates(i);
          list.push({ name: c.name, voteCount: c.voteCount.toString() });
          i++;
        } catch { break; }
      }
      // מיון לפי קולות מהגבוה לנמוך
      list.sort((a, b) => Number(b.voteCount) - Number(a.voteCount));
      setCandidates(list);
    } catch (err) { console.error(err); }
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  };

  return (
    <div style={{ border: '2px solid #17a2b8', padding: '20px', borderRadius: '10px', margin: '20px 0' }}>
      <h2>📊 תוצאות ומצב הבחירות</h2>

      {/* טיימר */}
      <div style={{
        fontSize: '20px', padding: '15px',
        backgroundColor: '#222', borderRadius: '8px', marginBottom: '20px'
      }}>
        {timeLeft || "טוען..."}
      </div>

      {/* מנצח */}
      {electionEnded && winner && (
        <div style={{
          backgroundColor: '#ffd700', color: '#000',
          padding: '20px', borderRadius: '10px', marginBottom: '20px',
          textAlign: 'center'
        }}>
          <h2>🏆 המנצח: {winner.name}</h2>
          <p>קיבל {winner.votes} קולות</p>
        </div>
      )}

      {/* דירוג כל המועמדים */}
      <h3>דירוג מועמדים:</h3>
      {candidates.map((c, i) => (
        <div key={i} style={{
          display: 'flex', justifyContent: 'space-between',
          padding: '10px', margin: '5px 0',
          backgroundColor: i === 0 ? '#2a4a2a' : '#222',
          borderRadius: '5px', border: '1px solid #444'
        }}>
          <span>{i + 1}. {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : ''} {c.name}</span>
          <span>{c.voteCount} קולות</span>
        </div>
      ))}

      <button
        onClick={() => { fetchCandidates(); checkElectionStatus(); }}
        style={{ padding: '8px 16px', marginTop: '10px', backgroundColor: '#17a2b8',
          color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
        🔄 רענן תוצאות
      </button>
    </div>
  );
}

export default Results;