const hre = require("hardhat");

async function main() {
  const electionAddress = "0x214D1d6f3e35b318E371ca61398edfE7d2E69564";
  const Election = await hre.ethers.getContractAt("Election", electionAddress);

  const startTime = Math.floor(Date.now() / 1000) - 3600; // לפני שעה
  const endTime = Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60); // בעוד שבוע

  console.log("Setting election times...");
  const tx = await Election.setElectionTime(startTime, endTime);
  await tx.wait();
  console.log("Election times set successfully!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});