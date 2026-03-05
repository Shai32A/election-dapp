import React, { useState } from 'react';

function AdminPanel({ contract, refreshData }) {
  const [candidateName, setCandidateName] = useState("");
  const [pos0, setPos0] = useState(0);
  const [pos1, setPos1] = useState(0);
  const [pos2, setPos2] = useState(0);
  const [merkleRoot, setMerkleRoot] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState("");

  const addCandidate = async () => {
    if (!candidateName) return alert("הכנס שם מועמד!");
    try {
      setLoading("מוסיף מועמד...");
      const positions = [
        parseInt(pos0), parseInt(pos1), parseInt(pos2)
      ];
      const tx = await contract.addCandidate(candidateName, positions);
      await tx.wait();
      alert("✅ מועמד נוסף בהצלחה!");
      setCandidateName("");
      if (refreshData) refreshData();
    } catch (err) {
      console.error(err);
      alert("❌ שגיאה: " + err.message);
    } finally { setLoading(""); }
  };

  const uploadMerkleRoot = async () => {
    if (!merkleRoot.startsWith("0x")) return alert("Root חייב להתחיל ב-0x");
    try {
      setLoading("מעלה Merkle Root...");
      const tx = await contract.setMerkleRoot(merkleRoot);
      await tx.wait();
      alert("✅ ספר הבוחרים עודכן!");
    } catch (err) {
      console.error(err);
      alert("❌ שגיאה: " + err.message);
    } finally { setLoading(""); }
  };

  const setElectionTime = async () => {
    if (!startDate || !endDate) return alert("בחר תאריך התחלה וסיום!");
    try {
      setLoading("מגדיר זמן בחירות...");
      const startTs = Math.floor(new Date(startDate).getTime() / 1000);
      const endTs = Math.floor(new Date(endDate).getTime() / 1000);
      if (endTs <= startTs) return alert("זמן הסיום חייב להיות אחרי ההתחלה!");
      const tx = await contract.setElectionTime(startTs, endTs);
      await tx.wait();
      alert("✅ זמן הבחירות נקבע!");
    } catch (err) {
      console.error(err);
      alert("❌ שגיאה: " + err.message);
    } finally { setLoading(""); }
  };

  const inputStyle = {
    padding: '8px', margin: '5px',
    borderRadius: '5px', border: '1px solid #ccc',
    backgroundColor: '#333', color: 'white'
  };
  const btnStyle = {
    padding: '8px 16px', margin: '5px',
    backgroundColor: '#007bff', color: 'white',
    border: 'none', borderRadius: '5px', cursor: 'pointer'
  };
  const sectionStyle = {
    border: '1px solid #555', padding: '15px',
    margin: '10px 0', borderRadius: '8px'
  };

  return (
    <div style={{ border: '2px solid #ffd700', padding: '20px', borderRadius: '10px' }}>
      <h2>👑 פאנל ניהול (Admin)</h2>
      {loading && <p style={{ color: 'yellow' }}>⏳ {loading}</p>}

      {/* הוספת מועמד */}
      <div style={sectionStyle}>
        <h3>➕ הוספת מועמד</h3>
        <input
          placeholder="שם המועמד"
          value={candidateName}
          onChange={(e) => setCandidateName(e.target.value)}
          style={inputStyle}
        />
        <br />
        <label>עמדה בנושא 1 (-5 עד 5): </label>
        <input type="number" min="-5" max="5" value={pos0}
          onChange={(e) => setPos0(e.target.value)} style={{...inputStyle, width:'60px'}} />
        <label> נושא 2: </label>
        <input type="number" min="-5" max="5" value={pos1}
          onChange={(e) => setPos1(e.target.value)} style={{...inputStyle, width:'60px'}} />
        <label> נושא 3: </label>
        <input type="number" min="-5" max="5" value={pos2}
          onChange={(e) => setPos2(e.target.value)} style={{...inputStyle, width:'60px'}} />
        <br />
        <button onClick={addCandidate} style={btnStyle}>הוסף מועמד</button>
      </div>

      {/* זמן בחירות */}
      <div style={sectionStyle}>
        <h3>⏰ קביעת חלון זמן לבחירות</h3>
        <label>מ: </label>
        <input type="datetime-local" onChange={(e) => setStartDate(e.target.value)} style={inputStyle} />
        <label> עד: </label>
        <input type="datetime-local" onChange={(e) => setEndDate(e.target.value)} style={inputStyle} />
        <br />
        <button onClick={setElectionTime} style={btnStyle}>קבע זמן בחירות</button>
      </div>

      {/* Merkle Root */}
      <div style={sectionStyle}>
        <h3>📋 ספר בוחרים (Merkle Root)</h3>
        <input
          placeholder="0x..."
          onChange={(e) => setMerkleRoot(e.target.value)}
          style={{...inputStyle, width: '400px'}}
        />
        <button onClick={uploadMerkleRoot} style={btnStyle}>עדכן Root</button>
      </div>
    </div>
  );
}

export default AdminPanel;