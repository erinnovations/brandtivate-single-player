export const CREDIT_PACKS = [
	{
		credits: 100,
		displayPrice: "$5",
		id: "prod_U9SQRirMIDlPQx",
		label: "100 Credits",
		priceInCents: 500,
	},
	{
		credits: 500,
		displayPrice: "$40",
		id: "prod_U9SRvK1zpuhQsr",
		label: "500 Credits",
		priceInCents: 4000,
	},
	{
		credits: 1000,
		displayPrice: "$70",
		id: "prod_U9SRMLC76WEM5y",
		label: "1,000 Credits",
		priceInCents: 7000,
	},
] as const;

export type CreditPackId = (typeof CREDIT_PACKS)[number]["id"];

export function getCreditPack(packId: string) {
	return CREDIT_PACKS.find((p) => p.id === packId);
}
