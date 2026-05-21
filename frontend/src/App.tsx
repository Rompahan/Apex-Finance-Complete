import { useState, useEffect } from "react";
import { ethers } from "ethers";

declare global {
  interface Window {
    ethereum: any;
  }
}

const TOKEN_ADDRESS = "0xa567ed32e9797CCf099771F17Ee0527212121151";
const GOVERNOR_ADDRESS = "0x887E07AEc1577a784a5BeC563a1e9CA912efcD4f";

const TOKEN_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function getVotes(address) view returns (uint256)",
  "function delegate(address) returns ()"
];

const GOVERNOR_ABI = [
  "function castVote(uint256, uint8) returns (uint256)",
  "function propose(address[],uint256[],bytes[],string) returns (uint256)",
  "function proposalCount() view returns (uint256)"
];

function App() {
  const [account, setAccount] = useState<string | null>(null);
  const [tokenBalance, setTokenBalance] = useState("0");
  const [votingPower, setVotingPower] = useState("0");
  const [loading, setLoading] = useState(false);
  const [proposalCount, setProposalCount] = useState(0);
  const [chainId, setChainId] = useState<number | null>(null);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Установите MetaMask!");
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const chain = await window.ethereum.request({ method: 'eth_chainId' });
      setChainId(parseInt(chain, 16));
      setAccount(accounts[0]);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (!account || !window.ethereum) return;

    const loadData = async () => {
      try {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const token = new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, provider);
        const balance = await token.balanceOf(account);
        setTokenBalance(ethers.utils.formatEther(balance));
        let votes = await token.getVotes(account);
        setVotingPower(ethers.utils.formatEther(votes));
        
        if (votes.eq(0) && balance.gt(0)) {
          const signer = provider.getSigner();
          const tokenWithSigner = token.connect(signer);
          const tx = await tokenWithSigner.delegate(account);
          await tx.wait();
          votes = await token.getVotes(account);
          setVotingPower(ethers.utils.formatEther(votes));
        }

        const governor = new ethers.Contract(GOVERNOR_ADDRESS, GOVERNOR_ABI, provider);
        try {
          const count = await governor.proposalCount();
          setProposalCount(count.toNumber());
        } catch (e) {
          console.log("proposalCount не поддерживается");
        }
      } catch (error) {
        console.error("Ошибка:", error);
      }
    };

    loadData();
  }, [account]);

  const createProposal = async () => {
  if (!window.ethereum) return;
  setLoading(true);
  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const governor = new ethers.Contract(GOVERNOR_ADDRESS, GOVERNOR_ABI, signer);
    const tx = await governor.propose(
      ["0x0000000000000000000000000000000000000000"],
      [0],
      ["0x"],
      "Test Proposal",
      { gasLimit: 3000000 }
    );
    await tx.wait();
    alert("✅ Предложение создано!");
  } catch (e: any) {
    alert("❌ Ошибка: " + e?.message?.slice(0, 150));
  } finally {
    setLoading(false);
  }
};

  const castVote = async (support: number) => {
    if (!window.ethereum) return;
    setLoading(true);
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const governor = new ethers.Contract(GOVERNOR_ADDRESS, GOVERNOR_ABI, signer);
      const tx = await governor.castVote(0, support);
      await tx.wait();
      alert("Голос принят!");
    } catch (e: any) {
      alert("Ошибка: " + e?.message?.slice(0, 100));
    } finally {
      setLoading(false);
    }
  };

  const switchToArbitrum = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: '0x66eee',
          chainName: 'Arbitrum Sepolia',
          rpcUrls: ['https://sepolia-rollup.arbitrum.io/rpc'],
          nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
          blockExplorerUrls: ['https://sepolia.arbiscan.io']
        }]
      });
      await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0x66eee' }] });
      window.location.reload();
    } catch (e) {
      console.error(e);
    }
  };

  const isWrongNetwork = chainId !== 421614 && chainId !== null;

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
      <h1>Apex Finance</h1>
      {!account ? (
        <button onClick={connectWallet}>Connect MetaMask</button>
      ) : isWrongNetwork ? (
        <div>
          <p>Wrong network! Chain ID: {chainId}, need 421614 (Arbitrum Sepolia)</p>
          <button onClick={switchToArbitrum}>Switch to Arbitrum Sepolia</button>
        </div>
      ) : (
        <>
          <p>Account: {account.slice(0, 6)}...{account.slice(-4)}</p>
          <p>APEX: {tokenBalance}</p>
          <p>Voting power: {votingPower}</p>
          <p>Proposals: {proposalCount}</p>
          <button onClick={createProposal} disabled={loading}> Create proposal</button>
          <button onClick={() => castVote(1)} disabled={loading}>Vote FOR</button>
          <button onClick={() => castVote(0)} disabled={loading}>Vote AGAINST</button>
        </>
      )}
    </div>
  );
}

export default App;