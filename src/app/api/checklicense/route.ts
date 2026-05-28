import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {

    const { searchParams } = new URL(req.url);

    const ea = searchParams.get("ea");
    const account = searchParams.get("account");

    console.log("EA:", ea);
    console.log("Account:", account);

    return NextResponse.json({
        allowed: true,
        ea,
        account
    });
}