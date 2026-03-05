const { MerkleTree } = require('merkletreejs');
const keccak256 = require('keccak256');
const fs = require('fs');

// 1. רשימת הבוחרים המעודכנת - הכתובת שלך בפנים!
const voters = [
    '0x25f4E3D7B89F7C2B240B3b1B371Ca61398edfE7D2E69564', // הכתובת שלך מהמטאמאסק
    '0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2'
];

// 2. בניית העץ
const leaves = voters.map(v => keccak256(v));
const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
const root = tree.getHexRoot();

console.log('------------------------------------------');
console.log('ה-Merkle Root החדש שלך:');
console.log(root);
console.log('------------------------------------------');

// 3. שמירת נתונים עבור ה-Frontend (חשוב מאוד להמשך!)
const merkleData = {
    root: root,
    voters: voters
};

// וודא שהנתיב כאן מוביל לתיקיית ה-src שלך
fs.writeFileSync('./src/merkleData.json', JSON.stringify(merkleData, null, 2));
console.log('הקובץ merkleData.json עודכן בהצלחה בתיקיית ה-src!');