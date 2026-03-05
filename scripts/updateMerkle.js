const { ethers } = require("hardhat");
const { MerkleTree } = require("merkletreejs");
const keccak256 = require("keccak256");

async function main() {
  const voters = [
    "0x25f4e8f0bff27dab53bdb2cfc15d110d7c13d029",
    // הוסף כתובות נוספות כאן
  ];

  const ELECTION = "0xAAa39cCcFFea2d3FC52c4676778799A42290a0D9";

  const leaves = voters.map(v => keccak256(v.toLowerCase()));
  const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
  const root = "0x" + tree.getRoot().toString("hex");
  console.log("Root:", root);

  const abi = ["function setMerkleRoot(bytes32) external"];
  const [signer] = await ethers.getSigners();
  const contract = new ethers.Contract(ELECTION, abi, signer);
  const tx = await contract.setMerkleRoot(root);
  await tx.wait();
  console.log("✅ Root עודכן!");
}

main().catch(console.error);