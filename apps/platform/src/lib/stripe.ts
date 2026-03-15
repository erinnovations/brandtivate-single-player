import Stripe from "stripe";

function getStripeInstance(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY environment variable is not set");
  }
  return new Stripe(key);
}

export const CREDIT_PACKS = [
  { credits: 100, id: "prod_U9SQRirMIDlPQx", name: "100 Credits", priceInCents: 500 },
  { credits: 500, id: "prod_U9SRvK1zpuhQsr", name: "500 Credits", priceInCents: 4000 },
  {
    credits: 1000,
    id: "prod_U9SRMLC76WEM5y",
    name: "1,000 Credits",
    priceInCents: 7000,
  },
] as const;

export type CreditPackId = (typeof CREDIT_PACKS)[number]["id"];

export function getCreditPack(packId: string) {
  return CREDIT_PACKS.find((p) => p.id === packId);
}

export { getStripeInstance };
