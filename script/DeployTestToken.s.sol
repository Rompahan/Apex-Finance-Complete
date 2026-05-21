// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/ApexToken.sol";

contract DeployTestToken is Script {
    function run() external {
        uint256 pk = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(pk);

        vm.startBroadcast(pk);
        ApexToken token = new ApexToken(deployer);
        token.mint(deployer, 1_000_000 * 10 ** token.decimals());
        vm.stopBroadcast();
    }
}
