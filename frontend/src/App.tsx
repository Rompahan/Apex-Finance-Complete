import { useState, useEffect } from "react";
import { ethers } from "ethers";

declare global {
  interface Window {
    ethereum: any;
  }
}

// АДРЕСА КОНТРАКТОВ
const TOKEN_ADDRESS = "0xa567ed32e9797CCf099771F17Ee0527212121151";
const GOVERNOR_ADDRESS = "0x887E07AEc1577a784a5BeC563a1e9CA912efcD4f";
const PAIR_ADDRESS = "0x2d49b97ed35d70f8f2fced92116c0df18c5fd29b";
const VAULT_ADDRESS = "0x6a6e295D796e31a3d952B8954F8B6047Aae7d50A";

// ABI
const TOKEN_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function getVotes(address) view returns (uint256)",
  "function delegate(address) returns ()",
  "function approve(address, uint256) returns (bool)"
];

const GOVERNOR_ABI = [
  "function castVote(uint256, uint8) returns (uint256)",
  "function propose(address[],uint256[],bytes[],string) returns (uint256)",
  "function proposalCount() view returns (uint256)"
];

const PAIR_ABI = [
  "function getReserves() view returns (uint112, uint112, uint32)",
  "function swap(uint256, uint256, address, bytes) returns ()"
];

const VAULT_ABI = [
  "function totalAssets() view returns (uint256)",
  "function deposit(uint256, address) returns (uint256)",
  "function shares(address) view returns (uint256)"
];

function App() {
  const [account, setAccount] = useState<string | null>(null);
  const [tokenBalance, setTokenBalance] = useState("0");
  const [votingPower, setVotingPower] = useState("0");
  const [loading, setLoading] = useState(false);
  const [reserve0, setReserve0] = useState("0");
  const [reserve1, setReserve1] = useState("0");
  const [swapAmount, setSwapAmount] = useState("");
  const [swapToken, setSwapToken] = useState<0 | 1>(0);
  const [totalAssets, setTotalAssets] = useState("0");
  const [depositAmount, setDepositAmount] = useState("");
  const [shares, setShares] = useState("0");

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Установите MetaMask!");
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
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
        
        // Token data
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

        // AMM reserves
        const pair = new ethers.Contract(PAIR_ADDRESS, PAIR_ABI, provider);
        const reserves = await pair.getReserves();
        setReserve0(ethers.utils.formatEther(reserves[0]));
        setReserve1(ethers.utils.formatEther(reserves[1]));

        // Vault data
        const vault = new ethers.Contract(VAULT_ADDRESS, VAULT_ABI, provider);
        const assets = await vault.totalAssets();
        setTotalAssets(ethers.utils.formatEther(assets));
        const userShares = await vault.shares(account);
        setShares(ethers.utils.formatEther(userShares));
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
      alert("❌ Ошибка: " + e?.message?.slice(0, 100));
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
      alert("✅ Голос принят!");
    } catch (e: any) {
      alert("❌ Ошибка: " + e?.message?.slice(0, 100));
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = async () => {
  if (!window.ethereum || !swapAmount) return;
  setLoading(true);
  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const pair = new ethers.Contract(PAIR_ADDRESS, PAIR_ABI, signer);
    
    const amountIn = ethers.utils.parseEther(swapAmount);
    let amount0Out = 0, amount1Out = 0;
    if (swapToken === 0) {
      amount1Out = amountIn.toNumber();
    } else {
      amount0Out = amountIn.toNumber();
    }
    
    const tx = await pair.swap(amount0Out, amount1Out, account, "0x", { gasLimit: 500000 });
    await tx.wait();
    alert("Свап выполнен!");
    setSwapAmount("");
  } catch (e: any) {
    alert("Ошибка: " + e?.message?.slice(0, 100));
  } finally {
    setLoading(false);
  }
};

  const handleDeposit = async () => {
    if (!window.ethereum || !depositAmount) return;
    setLoading(true);
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const token = new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, signer);
      const amount = ethers.utils.parseEther(depositAmount);
      
      await token.approve(VAULT_ADDRESS, amount);
      
      const vault = new ethers.Contract(VAULT_ADDRESS, VAULT_ABI, signer);
      const tx = await vault.deposit(amount, account);
      await tx.wait();
      alert("Депозит выполнен!");
      setDepositAmount("");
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

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
      <h1>Apex Finance</h1>
      {!account ? (
        <button onClick={connectWallet}>🔌 Connect MetaMask</button>
      ) : (
        <>
          <h2>Портфель</h2>
          <p>Account: {account.slice(0, 6)}...{account.slice(-4)}</p>
          <p>APEX: {tokenBalance}</p>
          <p>Voting power: {votingPower}</p>

          <h2>DAO</h2>
          <button onClick={createProposal} disabled={loading}>Create proposal</button>
          <button onClick={() => castVote(1)} disabled={loading}>Vote FOR</button>
          <button onClick={() => castVote(0)} disabled={loading}>Vote AGAINST</button>

          <h2>AMM Swap</h2>
          <p>Reserves: {reserve0} / {reserve1}</p>
          <select value={swapToken} onChange={(e) => setSwapToken(Number(e.target.value) as 0 | 1)}>
            <option value={0}>Token0 → Token1</option>
            <option value={1}>Token1 → Token0</option>
          </select>
          <input
            type="text"
            placeholder="Amount"
            value={swapAmount}
            onChange={(e) => setSwapAmount(e.target.value)}
          />
          <button onClick={handleSwap} disabled={loading}>Swap</button>

          <h2>Yield Vault (ERC-4626)</h2>
          <p>Total Assets: {totalAssets} APEX</p>
          <p>Your Shares: {shares}</p>
          <input
            type="text"
            placeholder="Deposit amount"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
          />
          <button onClick={handleDeposit} disabled={loading}>Deposit</button>

          <button onClick={switchToArbitrum}>Switch to Arbitrum Sepolia</button>
        </>
      )}
    </div>
  );
}

export default App;