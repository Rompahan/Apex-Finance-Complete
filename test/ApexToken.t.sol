// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/ApexToken.sol";

contract ApexTokenTest is Test {
    ApexToken token;
    address owner = address(1);

    function setUp() public {
        vm.deal(owner, 1 ether);
        token = new ApexToken(owner);
    }

    function testInitialSupply() public {
        assertEq(token.balanceOf(owner), 100_000 * 10 ** token.decimals());
    }
}
