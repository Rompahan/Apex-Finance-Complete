// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./ApexVault.sol";
import "./PoolFactory.sol";

contract ApexPlatformV1 {
    ApexVault public vault;
    PoolFactory public factory;

    constructor(ApexVault _vault, PoolFactory _factory) {
        vault = _vault;
        factory = _factory;
    }
}
