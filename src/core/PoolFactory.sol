// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./ApexPair.sol";

contract PoolFactory {
    ApexPair[] public pools;

    function createPool(address a, address b) external returns (ApexPair) {
        ApexPair pair = new ApexPair(a, b);
        pools.push(pair);
        return pair;
    }
}
