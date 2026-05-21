// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/ApexToken.sol";
import "../src/ApexGovernor.sol";
import "@openzeppelin/contracts/governance/TimelockController.sol";

contract DeployDAO is Script {
    function run() external {
        uint256 pk = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(pk);

        vm.startBroadcast(pk);

        // 1. Деплой токена
        ApexToken token = new ApexToken(deployer);
        console.log("Token:", address(token));

        // 2. Деплой Timelock
        address[] memory proposers = new address[](1);
        proposers[0] = deployer;
        address[] memory executors = new address[](1);
        executors[0] = address(0);

        TimelockController timelock = new TimelockController(
            2 days,
            proposers,
            executors,
            deployer
        );
        console.log("Timelock:", address(timelock));

        // 3. Деплой Governor (votingDelay = 1 минута для тестов)
        ApexGovernor governor = new ApexGovernor(
            IVotes(address(token)),
            timelock,
            1 minutes, // votingDelay
            7 days, // votingPeriod
            1000 * 10 ** 18, // proposalThreshold
            4 // quorumFraction
        );
        console.log("Governor:", address(governor));

        // 4. Делегируем голоса себе
        token.delegate(deployer);

        // 5. Передаём права владельца токена в Timelock
        token.transferOwnership(address(timelock));

        vm.stopBroadcast();

        console.log("=== DEPLOY COMPLETE ===");
        console.log("Token    :", address(token));
        console.log("Timelock :", address(timelock));
        console.log("Governor :", address(governor));
    }
}
