import { NextResponse } from "next/server";
import { sendWhatsApp } from "@/lib/whatsapp";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, templateName, parameters } = body as {
      phone: string;
      templateName: string;
      parameters: string[];
    };

    if (!phone || !templateName || !Array.isArray(parameters)) {
      return NextResponse.json(
        { error: "Missing required fields: phone, templateName, parameters" },
        { status: 400 }
      );
    }

    const result = await sendWhatsApp({ phone, templateName, parameters });
    return NextResponse.json(result);
  } catch (err) {
    console.error("[api/send-whatsapp] error:", err);
    return NextResponse.json({ sent: false, error: "Internal error" }, { status: 500 });
  }
}
