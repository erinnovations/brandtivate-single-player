import { addCredits } from "@brandtivate/credits/credits";
import { connectDb } from "@brandtivate/db/connection";
import { Organization } from "@brandtivate/db/schemas/organization";
import type { Model } from "mongoose";
import { type NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";

import { getStripeInstance } from "../../../../lib/stripe";

export async function POST(request: NextRequest) {
  const stripe = getStripeInstance();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const metadata = session.metadata;

    if (!(metadata?.orgId && metadata?.credits)) {
      return NextResponse.json({ error: "Missing metadata" }, { status: 400 });
    }

    const credits = Number.parseInt(metadata.credits, 10);
    if (Number.isNaN(credits) || credits <= 0) {
      return NextResponse.json(
        { error: "Invalid credits amount" },
        { status: 400 }
      );
    }

    await connectDb();

    // Resolve Clerk org ID to MongoDB _id
    // biome-ignore lint/suspicious/noExplicitAny: Mongoose model union type
    const Org = Organization as Model<any>;
    const org = await Org.findOne({ clerkOrgId: metadata.orgId })
      .select("_id")
      .lean();

    if (!org) {
      return NextResponse.json({ error: "Org not found" }, { status: 404 });
    }

    const mongoOrgId = String((org as { _id: { toString(): string } })._id);

    await addCredits({
      amount: credits,
      description: `Purchased ${credits} credits (${metadata.packId ?? "unknown"} pack)`,
      orgId: mongoOrgId,
      referenceId: session.id,
      type: "purchase",
    });
  }

  return NextResponse.json({ received: true });
}
