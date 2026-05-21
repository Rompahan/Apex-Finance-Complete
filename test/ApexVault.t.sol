// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/core/ApexVault.sol";

contract ApexVaultTest is Test {
    function testVaultInitializes() public {
        ApexVault vault = new ApexVault(address(1));
        assertEq(vault.asset(), address(1));
    }
}
