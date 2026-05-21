// Адреса контрактов (после деплоя)
export const TOKEN_ADDRESS = "0xa567ed32e9797CCf099771F17Ee0527212121151";
export const GOVERNOR_ADDRESS = "0x887E07AEc1577a784a5BeC563a1e9CA912efcD4f";

// ABI для токена
export const TOKEN_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function getVotes(address) view returns (uint256)",
  "function delegate(address) returns ()"
];

// ABI для Governor
export const GOVERNOR_ABI = [
  "function castVote(uint256, uint8) returns (uint256)",
  "function propose(address[],uint256[],bytes[],string) returns (uint256)",
  "function proposalCount() view returns (uint256)"
];