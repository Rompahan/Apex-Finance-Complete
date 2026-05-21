// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/core/PoolFactory.sol";
import "../src/core/ApexPair.sol";

contract PoolFactoryTest is Test {
    function testCreatePool() public {
        PoolFactory factory = new PoolFactory();
        ApexPair pair = factory.createPool(address(1), address(2));
        assertEq(pair.token0(), address(1));
        assertEq(pair.token1(), address(2));
    }
}
