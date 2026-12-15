# SwiftCash

**Decentralized Monetary Governance · Stake-Driven Interest Rates · Non-Custodial Yield**

[Website](https://swiftcash.cc) · [Whitepaper](https://swiftcash.cc/assets/whitepaper.pdf) · [GitHub](https://github.com/swiftcashproject)

SwiftCash is a decentralized cryptocurrency featuring 100% Proof-of-Stake, community-governed monetary policy and non-custodial yield.

Originally launched in 2018, SwiftCash has evolved into an EVM-native token ecosystem on the BNB Smart Chain, bringing its original monetary mechanics into a modern smart contract architecture.

The project is built around a simple principle: **100% of ongoing monetary issuance belongs to participating stakeholders.** There are no permanent development allocations, miner subsidies or protocol treasury taxes.

## Overview

SwiftCash combines decentralized monetary governance with a flexible, interest-bearing deposit mechanism.

Its monetary policy is controlled directly by stakeholders through their active deposits. The annual interest rate is adjustable between 1% and 10%, with each participant's influence proportional to their share of total active deposits.

Rather than relying on centralized decision-making or fixed emission schedules, monetary policy evolves through on-chain participation.

### Key Features

- **100% Proof-of-Stake:** All ongoing monetary issuance is distributed to participating stakeholders.
- **Decentralized Monetary Governance:** Stakeholders directly influence the network's interest rate through their deposits.
- **Dynamic Interest Rates:** Community-controlled annual interest rates between 1% and 10%.
- **Non-Custodial Deposits:** Stakeholders retain control of their funds without mandatory long-term lockups.
- **EVM-Native:** Deployed on BNB Smart Chain with standard BEP-20 compatibility.
- **No Team or Developer Allocations:** No permanent team, developer or protocol treasury emission.
- **Transparent Monetary Policy:** Supply expansion depends on both the interest rate and the proportion of supply participating in deposits.

## Monetary Governance

SwiftCash introduces a stake-weighted monetary governance mechanism that allows stakeholders to influence the network's interest rate directly on-chain.

Each participant's influence is proportional to their share of total active deposits. Individual rate adjustments interact continuously, allowing opposing decisions to offset one another.

The protocol enforces several safeguards:

- Interest rates cannot fall below 1% or exceed 10%.
- Total net interest rate movements are limited to one percentage point per calendar month.
- Newly established deposits cannot influence the interest rate until the following calendar month.
- Each account can execute only one rate increase or decrease per calendar month.

This creates a monetary system governed by economic participation rather than centralized authorities.

## Proof-of-Stake and Yield

SwiftCash distributes 100% of its ongoing monetary expansion to active deposit holders.

Unlike conventional cryptocurrency emission models, where newly issued coins are primarily allocated to miners or infrastructure operators, SwiftCash directs all protocol issuance to participating stakeholders.

Deposits are non-custodial and flexible, without mandatory multi-year lockups or early withdrawal penalties.

The network's effective monetary expansion depends on two factors:

1. The community-governed annual interest rate.
2. The percentage of the total supply participating in deposits.

For example, with a 5% annual interest rate and 80% deposit participation, the effective network-wide monetary expansion is 4% annually.

Deposit holders receive the full 5% yield, while the network-wide supply expands by only 4%.

## Migration to BNB Smart Chain

SwiftCash transitioned from its original UTXO-based blockchain and wrapped BEP-20 token (wSWIFT) to a unified EVM-native token on BNB Smart Chain.

The migration preserves the original ownership distribution through a 1:1 conversion mechanism.

Legacy SwiftCash and wSWIFT holders can migrate their balances through a dedicated non-custodial migration contract.

The migration is designed to be:

- **1:1:** Eligible legacy balances receive an equivalent amount of native SWIFT.
- **Non-custodial:** Users retain control throughout the migration process.
- **Permissionless:** No centralized approval is required.
- **Open-ended:** There is no migration deadline.

## Protocol-Owned Liquidity

SwiftCash incorporates protocol-managed liquidity to support decentralized trading and long-term market accessibility.

Liquidity positions are designed to be permanently secured through irreversible LP token burning or permanent protocol-level locking.

Once permanently secured, the underlying liquidity cannot be withdrawn by developers, deployers or external parties.

Accumulated trading fees may also support long-term ecosystem sustainability through liquidity compounding, token burns or a combination of both.

## Technology

- **Blockchain:** BNB Smart Chain
- **Token Standard:** BEP-20
- **Smart Contracts:** Solidity
- **Consensus Model:** Proof-of-Stake monetary participation
- **Monetary Policy:** Stake-weighted, community-governed interest rates
- **Migration:** Non-custodial 1:1 migration from legacy SwiftCash and wSWIFT

## Smart Contract Addresses

All contracts are deployed on BNB Smart Chain.

| Contract | Address |
|---|---|
| SWIFT Protocol | `0x5549Ed1E008fEd5D7F242C60b524509E74DDA5EC` |
| Migration Protocol | `0x68B18cF8cfaFCe135d8c3686c119F7aB6E727Fee` |
| Liquidity Provisioning | `0xBbc6fC2e26dCdf41C6a7bD05ea2D15fdCcF9bDc4` |
| Legacy wSWIFT (Deprecated) | `0x99945f484EBc48F5307cC00cF8dCF8d6D3d4B017` |

## Website

This repository contains the source code for the official SwiftCash website.

The website provides information about the project, its monetary policy, ecosystem, migration and associated resources.

Official website: https://swiftcash.cc

## Documentation

For a detailed explanation of the protocol's architecture, monetary governance, supply dynamics and economic model, refer to the official whitepaper:

[Read the SwiftCash Whitepaper](https://swiftcash.cc/assets/whitepaper.pdf)

## License

See the repository's license file for licensing information.