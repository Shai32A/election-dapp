require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: "0.8.20",
  networks: {
   // hardhat.config.js
sepolia: {
  // וודא שכתוב eth-sepolia ולא opt-mainnet
  url: `https://eth-sepolia.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`,
  accounts: [process.env.SEPOLIA_PRIVATE_KEY]
}
  }
};