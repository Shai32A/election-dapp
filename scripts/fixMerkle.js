const { ethers } = require("hardhat");
const { MerkleTree } = require("merkletreejs");
const keccak256 = require("keccak256");

async function main() {
  // הוסף לפחות 2 כתובות – עץ מרקל עובד טוב עם 2+
  const voters = [
    "0x25f4e8f0bff27dab53bdb2cfc15d110d7c13d029",
    "0x1234567890123456789012345678901234567890", // כתובת dummy שניה
  ];

  const ELECTION = "0xAAa39cCcFFea2d3FC52c4676778799A42290a0D9";

  const leaves = voters.map(v => keccak256(Buffer.from(v.slice(2), 'hex')));
  const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
  const root = "0x" + tree.getRoot().toString("hex");

  // בדוק proof לכתובת שלך
  const myLeaf = keccak256(Buffer.from(voters[0].slice(2), 'hex'));
  const proof = tree.getHexProof(myLeaf);

  console.log("Root:", root);
  console.log("Proof לכתובת שלך:", proof);
  console.log("Proof ריק?", proof.length === 0 ? "כן – בעיה!" : "לא – תקין!");

  // עדכן בחוזה
  const [signer] = await ethers.getSigners();
  const abi = ["function setMerkleRoot(bytes32) external"];
  const contract = new ethers.Contract(ELECTION, abi, signer);
  const tx = await contract.setMerkleRoot(root);
  await tx.wait();
  console.log("✅ Root עודכן בחוזה!");

  // עדכן קובץ JSON
  const fs = require("fs");
  const data = { voters };
  fs.writeFileSync(
    "./frontend/src/merkleData.json",
    JSON.stringify(data, null, 2)
  );
  console.log("✅ merkleData.json עודכן!");
}

main().catch(console.error);