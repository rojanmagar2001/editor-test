// src/config/templateVariables.ts

export type TemplateVariable = {
	label: string;
	token: string;
	description?: string;
	category: string;
};

export const templateVariables: TemplateVariable[] = [
	// Recipient
	{
		label: "First name",
		token: "{{first_name}}",
		description: "Recipient's first name",
		category: "Recipient",
	},
	{
		label: "Last name",
		token: "{{last_name}}",
		description: "Recipient's last name",
		category: "Recipient",
	},
	{
		label: "Full name",
		token: "{{full_name}}",
		description: "Recipient's full name",
		category: "Recipient",
	},

	// Company
	{
		label: "Company name",
		token: "{{company_name}}",
		description: "Your or their company name",
		category: "Company",
	},
	{
		label: "Company address",
		token: "{{company_address}}",
		description: "Mailing address shown in the footer",
		category: "Company",
	},

	// Email meta
	{
		label: "Unsubscribe link",
		token: "{{unsubscribe_link}}",
		description: "Required link for marketing emails",
		category: "Email",
	},
	{
		label: "Browser view link",
		token: "{{view_in_browser_link}}",
		description: "Link to view email in browser",
		category: "Email",
	},

	// Account
	{
		label: "Account ID",
		token: "{{account_id}}",
		description: "Internal account identifier",
		category: "Account",
	},
	{
		label: "Plan name",
		token: "{{plan_name}}",
		description: "User's current plan",
		category: "Account",
	},

	// Order / Billing
	{
		label: "Order ID",
		token: "{{order_id}}",
		description: "Order identifier",
		category: "Order",
	},
	{
		label: "Order total",
		token: "{{order_total}}",
		description: "Total amount for order",
		category: "Order",
	},
	{
		label: "Invoice URL",
		token: "{{invoice_url}}",
		description: "Link to view invoice",
		category: "Billing",
	},

	// Dates
	{
		label: "Current date",
		token: "{{current_date}}",
		description: "Today’s date in preferred format",
		category: "Dates",
	},
	{
		label: "Trial end date",
		token: "{{trial_end_date}}",
		description: "When the trial ends",
		category: "Dates",
	},

	// Add as many as you want…
];
