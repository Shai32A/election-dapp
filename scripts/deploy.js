const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting deployment on Sepolia (Version 5 Compatible)...");

  // 1. פריסת מטבע ה-BAL
  const BALToken = await hre.ethers.getContractFactory("BALToken");
  const bal = await BALToken.deploy();
  await bal.deployed(); // תיקון השגיאה לגרסה 5
  console.log("🪙 BALToken deployed to:", bal.address);

  // 2. פריסת חוזה הבחירות (Election) עם כתובת המטבע
  const Election = await hre.ethers.getContractFactory("Election");
  const election = await Election.deploy(bal.address);
  await election.deployed(); // תיקון השגיאה לגרסה 5
  console.log("🗳️ Election contract deployed to:", election.address);

  // 3. העברת בעלות על המטבע לחוזה הבחירות (לצורך הנפקת מטבעות למצביעים)
  console.log("🔗 Transferring ownership of BALToken to Election contract...");
  const tx = await bal.transferOwnership(election.address);
  await tx.wait(); // 
  
  console.log("✅ Ownership transferred successfully.");
  console.log("------------------------------------------");
  console.log("Final Election Address:", election.address);
  console.log("Final BALToken Address:", bal.address);
  console.log("------------------------------------------");
  console.log("💡 Don't forget to update ELECTION_CONTRACT_ADDRESS in contractConfig.js");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});