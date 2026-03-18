export const MODE_LABELS: Record<string, string> = {
	byod: "BYOD",
	kiosk: "Kiosk",
	"on-demand": "On-Demand",
	"single-control": "Single Control",
};

export const MODE_DESCRIPTIONS: Record<string, string> = {
	byod: "Players scan a QR code and play on their own device",
	kiosk: "Single device with the game running full-screen",
	"on-demand": "Each player gets their own independent game session",
	"single-control": "Big screen display with a separate control device",
};

export const ENGINE_LABELS: Record<string, string> = {
	phaser: "Phaser.js",
	react: "React",
};

export const GAME_LABELS: Record<string, string> = {
	"prize-wheel": "Prize Wheel",
};

export const LEAD_FIELD_LABELS: Record<string, string> = {
	company: "Company",
	email: "Email",
	name: "Name",
	phone: "Phone",
};

export const LEAD_FIELD_PLACEHOLDERS: Record<string, string> = {
	company: "Acme Corp",
	email: "you@example.com",
	name: "John Doe",
	phone: "+1 (555) 000-0000",
};
