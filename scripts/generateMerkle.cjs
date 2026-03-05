const { MerkleTree } = require('merkletreejs');
const keccak256 = require('keccak256');
const fs = require('fs');

// רשימת הכתובות המורשות להצביע - וודא שהכתובת שלך כאן!
const voters = [
  "0x25f4E...3D029", // הכתובת שלך מה-MetaMask
  "0x1234567890123456789012345678901234567890" // כתובת דוגמה נוספת
];

// יצירת ה-Merkle Tree
const leaves = voters.map(v => keccak256(v.toLowerCase()));
const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
const root = tree.getHexRoot();

console.log("------------------------------------------");
console.log("Merkle Root (העתק את זה לאתר שלך):");
console.log(root);
console.log("------------------------------------------");

const merkleData = {
  root: root,
  voters: voters
};


fs.writeFileSync('./frontend/src/merkleData.json', JSON.stringify(merkleData, null, 2));
console.log("File saved to frontend/src/merkleData.json");