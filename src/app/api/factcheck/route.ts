import { NextResponse } from "next/server";

const WEBHOOK = process.env.FACTCHECK_WEBHOOK_URL || '';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const response = await fetch(WEBHOOK, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Backend responded with an error" },
        { status: response.status }
      );
    }

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const data = await response.json();
      return NextResponse.json(data);
    } else {
      const text = await response.text();
      return new Response(text, {
        headers: { "Content-Type": "text/plain" },
      });
    }
  } catch (error) {
    console.error("Fetch error:", error);
    return NextResponse.json(
      { error: "Failed to connect to the backend" },
      { status: 500 }
    );
  }
}
