// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ApexVault {
    address public asset;

    constructor(address _asset) {
        asset = _asset;
    }
}
