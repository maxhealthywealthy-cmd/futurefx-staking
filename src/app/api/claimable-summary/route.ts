import { NextResponse } from "next/server";

import { createPublicClient, http } from "viem";
import { base } from "viem/chains";

import {
  STAKING_CONTRACT,
  VESTING_CONTRACT
} from "@/contracts/constants";

import { stakingAbi } from "@/contracts/stakingAbi";
import { vestingAbi } from "@/contracts/vestingAbi";

const publicClient = createPublicClient({
  chain: base,
  transport: http(
    "https://base-mainnet.g.alchemy.com/v2/D8VsZrtnXxPm5EB9vWnXl"
  ),
});

export async function GET(req: Request) {

  try {

    const { searchParams } =
      new URL(req.url);

    const wallet =
      searchParams.get("wallet");

    if (!wallet) {

      return NextResponse.json({
        success: false,
        error: "Wallet required"
      });

    }

    // ================================
    // STAKING CLAIMABLE
    // ================================

    const stakeCount =
      await publicClient.readContract({
        address: STAKING_CONTRACT,
        abi: stakingAbi,
        functionName: "getStakeCount",
        args: [wallet],
      });

    let stakingClaimable = 0;

    for (
      let i = 0;
      i < Number(stakeCount);
      i++
    ) {

      const reward =
        await publicClient.readContract({
          address: STAKING_CONTRACT,
          abi: stakingAbi,
          functionName: "pendingReward",
          args: [wallet, BigInt(i)],
        });

      stakingClaimable +=
        Number(reward) / 1e18;

    }

    // ================================
    // VESTING CLAIMABLE
    // ================================

    const vestingIds =
      await publicClient.readContract({
        address: VESTING_CONTRACT,
        abi: vestingAbi,
        functionName: "getMemberVestings",
        args: [wallet],
      });

    let vestingClaimable = 0;
    let totalUnvested = 0;

    for (
      const vestingId
      of vestingIds as bigint[]
    ) {

      const claimable =
        await publicClient.readContract({
          address: VESTING_CONTRACT,
          abi: vestingAbi,
          functionName: "claimable",
          args: [vestingId],
        });

      vestingClaimable +=
        Number(claimable) / 1e18;

        const vestingData =
          await publicClient.readContract({
              address: VESTING_CONTRACT,
              abi: vestingAbi,
              functionName: "getVesting",
              args: [vestingId],
          });

      const remainingUnvested =
          (
              Number(
                  (vestingData as any).totalAmount
              )
              -
              Number(
                  (vestingData as any).claimedAmount
              )
          ) / 1e18;

      totalUnvested += remainingUnvested;

    }

    // ================================
    // TOTAL
    // ================================

    const totalClaimable =
      stakingClaimable +
      vestingClaimable;

    return NextResponse.json({

      success: true,

      stakingClaimable,
      vestingClaimable,
      totalClaimable,
      totalUnvested

    });

  } catch (err: any) {

    console.error(err);

    return NextResponse.json({

      success: false,
      error: err.message

    });

  }

}