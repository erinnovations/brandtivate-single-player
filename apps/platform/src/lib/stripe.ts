import Stripe from "stripe";

import {
	CREDIT_PACKS,
	type CreditPackId,
	getCreditPack,
} from "./constants/credit-packs";

function getStripeInstance(): Stripe {
	const key = process.env.STRIPE_SECRET_KEY;
	if (!key) {
		throw new Error("STRIPE_SECRET_KEY environment variable is not set");
	}
	return new Stripe(key);
}

export { CREDIT_PACKS, type CreditPackId, getCreditPack, getStripeInstance };
