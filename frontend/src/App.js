import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { Buffer } from 'buffer';
import './App.css';
import AdminPanel from './adminPanel';
import VoterPanel from './VoterPanel';
import Results from './Results';
import { ELECTION_ABI, ELECTION_CONTRACT_ADDRESS } from './contractConfig';

window.Buffer = window.Buffer || Buffer;

function App() {
  const [walletAddress, setWalletAddress] = useState("");
  const [contract, setContract] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState("vote");

  const fetchCandidates = async (electionContract) => {
    const c = electionContract || contract;
    if (!c) return;
    try {
      const list = [];
      let i = 0;
      while (true) {
        try {
          const cand = await c.candidates(i);
          list.push({
            id: i,
            name: cand.name,
            voteCount: cand.voteCount,
            positions: cand.positions
          });
          i++;
        } catch { break; }
      }
      setCandidates(list);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (contract) fetchCandidates(contract);
  }, [contract]);

  const connectWallet = async () => {
    if (!window.ethereum) return alert('התקן MetaMask!');
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const electionContract = new ethers.Contract(
        ELECTION_CONTRACT_ADDRESS, ELECTION_ABI, signer
      );
      setWalletAddress(address);
      setContract(electionContract);
      const adminAddr = await electionContract.admin();
      setIsAdmin(adminAddr.toLowerCase() === address.toLowerCase());
    } catch (err) {
      console.error(err);
      alert("שגיאה בחיבור: " + err.message);
    }
  };

  const tabStyle = (tab) => ({
    padding: '10px 25px', margin: '5px',
    backgroundColor: activeTab === tab ? '#007bff' : '#333',
    color: 'white', border: 'none', borderRadius: '8px',
    cursor: 'pointer', fontSize: '16px'
  });

  return (
    <div className="App">
      <header className="App-header">
        <h1>🗳️ DApp בחירות 2025</h1>

        <button onClick={connectWallet} style={{
          padding: '12px 24px',
          backgroundColor: walletAddress ? '#28a745' : '#ff6600',
          color: 'white', border: 'none', borderRadius: '8px',
          cursor: 'pointer', fontSize: '16px', marginBottom: '20px'
        }}>
          {walletAddress
            ? `✅ מחובר: ${walletAddress.substring(0,6)}...${walletAddress.slice(-4)}`
            : "🦊 התחבר למטאמאסק"}
        </button>

        {walletAddress && contract && (
          <div style={{ width: '100%', maxWidth: '900px' }}>

            <div style={{ marginBottom: '20px' }}>
              <button onClick={() => setActiveTab("vote")} style={tabStyle("vote")}>
                🗳️ הצבעה
              </button>
              <button onClick={() => setActiveTab("results")} style={tabStyle("results")}>
                📊 תוצאות
              </button>
              {isAdmin && (
                <button onClick={() => setActiveTab("admin")} style={tabStyle("admin")}>
                  👑 ניהול (Admin)
                </button>
              )}
            </div>

            {activeTab === "vote" && (
              <VoterPanel
                contract={contract}
                walletAddress={walletAddress}
                candidates={candidates}
                refreshData={() => fetchCandidates(contract)}
              />
            )}
            {activeTab === "results" && (
              <Results contract={contract} />
            )}
            {activeTab === "admin" && isAdmin && (
              <AdminPanel
                contract={contract}
                refreshData={() => fetchCandidates(contract)}
              />
            )}
          </div>
        )}
      </header>
    </div>
  );
}

export default App;