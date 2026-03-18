import { clerkAdapter } from "@brandtivate/auth/clerk";
import { type NextRequest, NextResponse } from "next/server";

import { getCreditPack, getStripeInstance } from "../../../../lib/stripe";

export async function POST(request: NextRequest) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await clerkAdapter.getUser();

  const body = (await request.json()) as {
    orgId: string;
    orgSlug: string;
    packId: string;
    projectId?: string;
    returnTo?: string;
  };

  const { orgId, orgSlug, packId, projectId, returnTo } = body;

  if (!(orgId && packId && orgSlug)) {
    return NextResponse.json(
      { error: "Missing orgId, orgSlug, or packId" },
      { status: 400 }
    );
  }

  const pack = getCreditPack(packId);
  if (!pack) {
    return NextResponse.json({ error: "Invalid credit pack" }, { status: 400 });
  }

  const stripe = getStripeInstance();

  const origin = request.nextUrl.origin;
  const defaultReturn = `/org/${orgSlug}/settings/billing`;
  const returnPath = returnTo ?? defaultReturn;
  const successUrl = `${origin}${returnPath}?credits_added=true`;
  const cancelUrl = `${origin}${returnPath}?credits_canceled=true`;

  const checkoutSession = await stripe.checkout.sessions.create({
    cancel_url: cancelUrl,
    ...(user?.email ? { customer_email: user.email } : {}),
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            description: `${pack.credits} credits for Brandtivate`,
            name: pack.label,
          },
          unit_amount: pack.priceInCents,
        },
        quantity: 1,
      },
    ],
    metadata: {
      credits: String(pack.credits),
      orgId,
      packId: pack.id,
      ...(projectId ? { projectId } : {}),
    },
    mode: "payment",
    success_url: successUrl,
  });

  return NextResponse.json({ url: checkoutSession.url });
}
