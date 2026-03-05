// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import "./BALToken.sol";

contract Election {
    struct Candidate {
        string name;
        uint256 voteCount;
        int256[3] positions;
    }

    event VoteCast(address indexed voter, uint256 indexed candidateId, uint256 timestamp);

    address public admin;
    Candidate[] public candidates;
    uint256 public electionStart;
    uint256 public electionEnd;
    bytes32 public merkleRoot;
    mapping(address => bool) public hasVoted;
    BALToken public balToken;
    uint256 public constant REWARD = 100 * 10**18;

    modifier onlyAdmin() { 
        require(msg.sender == admin, "Not admin"); 
        _; 
    }

    constructor(address _balToken) {
        admin = msg.sender;
        balToken = BALToken(_balToken);
    }

    function addCandidate(string memory name, int256[3] memory positions) external onlyAdmin {
        candidates.push(Candidate(name, 0, positions));
    }

    function setElectionTime(uint256 start, uint256 end) external onlyAdmin {
        electionStart = start;
        electionEnd = end;
    }

    function setMerkleRoot(bytes32 root) external onlyAdmin {
        merkleRoot = root;
    }

    // אלגוריתם קירבה: מוצא את המועמד שהכי קרוב לעמדות הבוחר 
    function findClosestCandidate(int256[3] memory userPrefs) public view returns (uint256) {
        uint256 closestId = 0;
        int256 minDistance = -1;

        for (uint256 i = 0; i < candidates.length; i++) {
            int256 currentDistance = 0;
            for (uint256 j = 0; j < 3; j++) {
                int256 diff = userPrefs[j] - candidates[i].positions[j];
                currentDistance += (diff < 0) ? -diff : diff;
            }

            if (minDistance == -1 || currentDistance < minDistance) {
                minDistance = currentDistance;
                closestId = i;
            }
        }
        return closestId;
    }

    function vote(uint256 candidateId, bytes32[] calldata proof) public {
        require(block.timestamp >= electionStart, "Not started yet"); // 
        require(block.timestamp <= electionEnd, "Voting ended"); // 
        require(!hasVoted[msg.sender], "Already voted");
        require(candidateId < candidates.length, "Invalid candidate");

        bytes32 leaf = keccak256(abi.encodePacked(msg.sender));
        require(MerkleProof.verify(proof, merkleRoot, leaf), "Not registered"); // 

        candidates[candidateId].voteCount++;
        hasVoted[msg.sender] = true;
        
        emit VoteCast(msg.sender, candidateId, block.timestamp);
        
        balToken.mint(msg.sender, REWARD); // 
    }

    function getCandidates() external view returns (Candidate[] memory) {
        return candidates;
    }

    function getWinner() external view returns (string memory name, uint256 votes) {
        require(block.timestamp > electionEnd, "Election not ended");
        uint256 maxVotes = 0;
        uint256 winnerId = 0;
        for (uint i = 0; i < candidates.length; i++) {
            if (candidates[i].voteCount > maxVotes) {
                maxVotes = candidates[i].voteCount;
                winnerId = i;
            }
        }
        return (candidates[winnerId].name, maxVotes);
    }
}