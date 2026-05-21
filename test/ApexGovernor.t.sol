// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/ApexToken.sol";
import "../src/ApexGovernor.sol";
import "@openzeppelin/contracts/governance/TimelockController.sol";

contract ApexGovernorTest is Test {
    ApexToken token;
    TimelockController timelock;
    ApexGovernor governor;
    address deployer = address(1);

    function setUp() public {
        vm.deal(deployer, 1 ether);
        token = new ApexToken(deployer);
        address[] memory proposers = new address[](1);
        proposers[0] = deployer;
        address[] memory executors = new address[](1);
        executors[0] = address(0);
        timelock = new TimelockController(1 days, proposers, executors, deployer);
        governor = new ApexGovernor(IVotes(address(token)), timelock, 1, 10, 1, 4);
    }

    function testGovernorName() public {
        assertEq(governor.name(), "ApexGovernor");
    }
}
