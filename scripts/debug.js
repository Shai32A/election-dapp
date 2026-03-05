const { ethers } = require("hardhat");
const { MerkleTree } = require("merkletreejs");
const keccak256 = require("keccak256");

async function main() {
  const VOTER = "0x25f4e8f0bff27dab53bdb2cfc15d110d7c13d029";
  const ELECTION = "0xAAa39cCcFFea2d3FC52c4676778799A42290a0D9";

  // חשב Root
  const leaves = [keccak256(VOTER)];
  const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
  const root = "0x" + tree.getRoot().toString("hex");
  const proof = tree.getHexProof(keccak256(VOTER));

  console.log("Root שמחשבים:", root);
  console.log("Proof:", proof);

  // מה יש בחוזה
  const abi = ["function merkleRoot() view returns (bytes32)"];
  const [signer] = await ethers.getSigners();
  const contract = new ethers.Contract(ELECTION, abi, signer);
  const contractRoot = await contract.merkleRoot();
  console.log("Root בחוזה:", contractRoot);
  console.log("תואמים?", root === contractRoot);
}

main().catch(console.error);