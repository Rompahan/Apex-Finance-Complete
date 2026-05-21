# apex-complete

ѕолный проект Apex Finance с контрактами, frontend, скриптами и документацией.

## —труктура

- `src/` Ч Solidity контракты
- `script/` Ч Forge deploy-скрипты
- `test/` Ч Forge тесты
- `frontend/` Ч React frontend
- `subgraph/` Ч шаблон subgraph
- `docs/` Ч документаци€

## «апуск

1. ”станови зависимости OpenZeppelin и forge-std:

```bash
cd apex-complete
forge install OpenZeppelin/openzeppelin-contracts
forge install foundry-rs/forge-std
```

2. «апусти тесты:

```bash
forge test
```

3. «апусти фронтенд:

```bash
cd frontend
npm install
npm start
```

## ƒеплой

```bash
export PRIVATE_KEY="..."
forge script script/DeployEverything.s.sol:DeployEverything --rpc-url https://arbitrum-sepolia.publicnode.com --broadcast
```
