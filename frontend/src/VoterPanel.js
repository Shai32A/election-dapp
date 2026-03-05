import React, { useState } from 'react';
import { MerkleTree } from 'merkletreejs';
import keccak256 from 'keccak256';
import { Buffer } from 'buffer';
import merkleData from './merkleData.json';

function VoterPanel({ contract, walletAddress, candidates, refreshData }) {
  const [answers, setAnswers] = useState([0, 0, 0]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("direct");

  const getMerkleProof = () => {
    const leaves = merkleData.voters.map(v =>
      keccak256(Buffer.from(v.toLowerCase().slice(2), 'hex'))
    );
    const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
    const myLeaf = keccak256(Buffer.from(walletAddress.toLowerCase().slice(2), 'hex'));
    const proof = tree.getHexProof(myLeaf);
    console.log("Proof:", proof);
    console.log("Wallet:", walletAddress);
    return proof;
  };

  const castVote = async (candidateId) => {
    if (!contract) return alert("התחבר תחילה!");
    try {
      setLoading(true);
      const proof = getMerkleProof();
      const tx = await contract.vote(candidateId, proof);
      await tx.wait();
      alert("✅ הצבעתך התקבלה! טוקני BAL נשלחו לארנקך.");
      if (refreshData) refreshData();
    } catch (err) {
      console.error("Detailed Error:", err);
      if (err.message.includes("Already voted")) alert("❌ כבר הצבעת!");
      else if (err.message.includes("Not registered")) alert("❌ כתובתך לא ברשימת הבוחרים!");
      else if (err.message.includes("Not started")) alert("❌ הבחירות טרם נפתחו!");
      else if (err.message.includes("Voting ended")) alert("❌ הבחירות הסתיימו!");
      else alert("❌ שגיאה: " + err.message);
    } finally { setLoading(false); }
  };

  const castAnonymousVote = async () => {
    if (candidates.length === 0) return alert("אין מועמדים!");
    try {
      setLoading(true);
      let minDist = Infinity;
      let closestId = 0;
      candidates.forEach((c, i) => {
        if (!c.positions) return;
        const dist = c.positions.reduce((sum, pos, j) =>
          sum + Math.pow(Number(pos) - Number(answers[j]), 2), 0
        );
        if (dist < minDist) { minDist = dist; closestId = i; }
      });
      const proof = getMerkleProof();
      const tx = await contract.vote(closestId, proof);
      await tx.wait();
      alert("✅ הצבעתך האנונימית התקבלה! טוקני BAL נשלחו לארנקך.");
      if (refreshData) refreshData();
    } catch (err) {
      console.error("Detailed Error:", err);
      if (err.message.includes("Already voted")) alert("❌ כבר הצבעת!");
      else if (err.message.includes("Not registered")) alert("❌ כתובתך לא ברשימת הבוחרים!");
      else if (err.message.includes("Not started")) alert("❌ הבחירות טרם נפתחו!");
      else if (err.message.includes("Voting ended")) alert("❌ הבחירות הסתיימו!");
      else alert("❌ שגיאה: " + err.message);
    } finally { setLoading(false); }
  };

  const btnStyle = (color) => ({
    padding: '10px 20px', margin: '5px',
    backgroundColor: color, color: 'white',
    border: 'none', borderRadius: '8px',
    cursor: 'pointer', fontSize: '16px'
  });

  const questions = [
    "מה עמדתך בנושא כלכלה? (-5 שמאל, +5 ימין)",
    "מה עמדתך בנושא ביטחון? (-5 פציפיסט, +5 ניצי)",
    "מה עמדתך בנושא דת ומדינה? (-5 חילוני, +5 דתי)"
  ];

  return (
    <div style={{ border: '2px solid #28a745', padding: '20px', borderRadius: '10px', margin: '20px 0' }}>
      <h2>🗳️ פאנל הצבעה</h2>

      <div style={{ marginBottom: '20px' }}>
        <button onClick={() => setMode("direct")}
          style={btnStyle(mode === "direct" ? "#28a745" : "#555")}>
          הצבעה ישירה
        </button>
        <button onClick={() => setMode("anonymous")}
          style={btnStyle(mode === "anonymous" ? "#6f42c1" : "#555")}>
          🔒 הצבעה אנונימית לפי עמדות
        </button>
      </div>

      {mode === "direct" && (
        <div>
          <h3>בחר מועמד:</h3>
          {candidates.length === 0 && <p>אין מועמדים עדיין.</p>}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {candidates.map((cand) => (
              <div key={cand.id} style={{
                border: '1px solid white', padding: '15px',
                borderRadius: '10px', minWidth: '180px', textAlign: 'center'
              }}>
                <h4>{cand.name}</h4>
                <p>קולות: {cand.voteCount?.toString()}</p>
                <button
                  onClick={() => castVote(cand.id)}
                  disabled={loading}
                  style={btnStyle("#28a745")}>
                  {loading ? "⏳..." : "הצבע"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {mode === "anonymous" && (
        <div>
          <h3>🔒 ענה על השאלון – המחשב יבחר עבורך!</h3>
          <p style={{ color: '#aaa' }}>הבוחר לא יודע למי הוא מצביע. המחשב בוחר את המועמד הקרוב ביותר לעמדותיך.</p>
          {questions.map((q, i) => (
            <div key={i} style={{ margin: '15px 0' }}>
              <label>{q}</label>
              <br />
              <input
                type="range" min="-5" max="5" step="1"
                value={answers[i]}
                onChange={(e) => {
                  const newAnswers = [...answers];
                  newAnswers[i] = parseInt(e.target.value);
                  setAnswers(newAnswers);
                }}
                style={{ width: '200px', margin: '5px' }}
              />
              <span style={{ marginRight: '10px', fontWeight: 'bold' }}>
                {answers[i] > 0 ? `+${answers[i]}` : answers[i]}
              </span>
            </div>
          ))}
          <button
            onClick={castAnonymousVote}
            disabled={loading}
            style={btnStyle("#6f42c1")}>
            {loading ? "⏳ מצביע..." : "🔒 הצבע אנונימית"}
          </button>
        </div>
      )}
    </div>
  );
}

export default VoterPanel;