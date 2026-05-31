import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {

    try {

        // =========================
        // GET QUERY PARAMETERS
        // =========================

        const { searchParams } = new URL(req.url);

        const license = searchParams.get("license");
        const ea = searchParams.get("ea");
        const account = searchParams.get("account");

        console.log("License:", license);
        console.log("EA:", ea);
        console.log("Account:", account);

        // =========================
        // CALL WIX VALIDATION API
        // =========================

        const wixUrl =
            `https://futurefx.tech/_functions/checkLicenseData` +
            `?license=${license}` +
            `&ea=${ea}` +
            `&account=${account}`;

        console.log("Calling Wix:", wixUrl);

        const wixResponse = await fetch(wixUrl);

        const wixData = await wixResponse.json();

        console.log("Wix Response:", wixData);

        // =========================
        // RETURN FINAL RESPONSE
        // =========================

        return NextResponse.json({
            allowed: wixData.allowed === true,
            reason: wixData.reason || ""
        });

    } catch(error: any) {

        console.error("API ERROR:", error);

        return NextResponse.json({
            allowed: false,
            error: error.message
        });
    }
}