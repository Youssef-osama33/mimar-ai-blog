import { NextResponse } from "next/server";
import { z } from "zod";
import { addSubscriber, getSubscriberCount } from "@/lib/store";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(180),
});

export async function GET() {
  return NextResponse.json({ count: getSubscriberCount() });
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = newsletterSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    const result = addSubscriber(parsed.data.email);
    return NextResponse.json(result, {
      status: result.status === "subscribed" ? 201 : 200,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not subscribe right now." },
      { status: 500 }
    );
  }
}
