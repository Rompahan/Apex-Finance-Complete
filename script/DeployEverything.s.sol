// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "forge-std/console.sol";
import "../src/ApexToken.sol";
import "../src/ApexGovernor.sol";
import "@openzeppelin/contracts/governance/TimelockController.sol";

contract DeployEverything is Script {
    function run() external {
        uint256 pk = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(pk);

        vm.startBroadcast(pk);

        ApexToken token = new ApexToken(deployer);
        console.log("Token:", address(token));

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

        ApexGovernor governor = new ApexGovernor(
            IVotes(address(token)),
            timelock,
            1 minutes,
            7 days,
            1000 * 10**18,
            4
        );
        console.log("Governor:", address(governor));

        token.delegate(deployer);
        token.transferOwnership(address(timelock));

        vm.stopBroadcast();

        console.log("=== ALL DONE ===");
        console.log("Token    :", address(token));
        console.log("Timelock :", address(timelock));
        console.log("Governor :", address(governor));
    }
}
