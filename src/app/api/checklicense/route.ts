import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {

    const { searchParams } = new URL(req.url);

    const license = searchParams.get("license");
    const ea = searchParams.get("ea");
    const account = searchParams.get("account");

    console.log("License:", license);
    console.log("EA:", ea);
    console.log("Account:", account);

    // =========================
    // TEST LICENSE VALIDATION
    // =========================

    const allowed =
        license === "TEST123" &&
        ea === "SMC_MASTER" &&
        account === "14591448";

    return NextResponse.json({
        allowed
    });
}