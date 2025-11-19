// src/lib/emailHtml.ts

export type EmailComposerPayload = {
	subject: string;

	headerHtml: string;
	headerText: string;

	bodyHtml: string;
	bodyText: string;

	footerHtml: string;
	footerText: string;
};

export type BuildEmailHtmlOptions = {
	includeSubjectInTitle?: boolean;
	brandBackgroundColor?: string;
	contentBackgroundColor?: string;
	textColor?: string;
	fontFamily?: string;
	maxWidth?: number;
};

export function buildEmailHtml(
	payload: EmailComposerPayload,
	options: BuildEmailHtmlOptions = {},
): string {
	const { subject, headerHtml, bodyHtml, footerHtml } = payload;

	const {
		includeSubjectInTitle = true,
		brandBackgroundColor = "#f3f4f6",
		contentBackgroundColor = "#ffffff",
		textColor = "#111827",
		fontFamily = "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
		maxWidth = 600,
	} = options;

	const escapedTitle = (includeSubjectInTitle ? subject : "Email") || "Email";

	return [
		"<!doctype html>",
		`<html lang="en">`,
		"<head>",
		`<meta http-equiv="Content-Type" content="text/html; charset=utf-8" />`,
		`<meta name="viewport" content="width=device-width, initial-scale=1" />`,
		`<title>${escapeHtml(escapedTitle)}</title>`,
		`<style type="text/css">
      body {
        margin: 0;
        padding: 0;
        background-color: ${brandBackgroundColor};
        -webkit-font-smoothing: antialiased;
      }
      table {
        border-spacing: 0;
        border-collapse: collapse;
      }
      img {
        border: 0;
        max-width: 100%;
        display: block;
      }
      .wrapper {
        width: 100%;
        background-color: ${brandBackgroundColor};
        padding: 24px 0;
      }
      .main {
        width: 100%;
        max-width: ${maxWidth}px;
        margin: 0 auto;
        background-color: ${contentBackgroundColor};
        color: ${textColor};
        font-family: ${fontFamily};
      }
      .section {
        padding: 16px 24px;
      }
      .footer {
        font-size: 12px;
        color: #6b7280;
      }
      @media (max-width: 640px) {
        .main {
          width: 100% !important;
          border-radius: 0 !important;
        }
        .section {
          padding: 16px 16px !important;
        }
      }
    </style>`,
		"</head>",
		`<body style="margin:0;padding:0;background-color:${brandBackgroundColor};">`,
		`<center class="wrapper" style="width:100%;background-color:${brandBackgroundColor};padding:24px 0;">`,
		`<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">`,
		"<tr>",
		`<td align="center">`,
		`<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="main" width="100%" style="max-width:${maxWidth}px;margin:0 auto;background-color:${contentBackgroundColor};border-radius:12px;overflow:hidden;">`,

		// HEADER
		headerHtml
			? [
					"<tr>",
					`<td class="section" style="padding:16px 24px;border-bottom:1px solid #e5e7eb;">`,
					headerHtml,
					"</td>",
					"</tr>",
				].join("")
			: "",

		// BODY
		[
			"<tr>",
			`<td class="section" style="padding:24px;">`,
			bodyHtml,
			"</td>",
			"</tr>",
		].join(""),

		// FOOTER
		footerHtml
			? [
					"<tr>",
					`<td class="section footer" style="padding:16px 24px;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">`,
					footerHtml,
					"</td>",
					"</tr>",
				].join("")
			: "",

		"</table>",
		"</td>",
		"</tr>",
		"</table>",
		"</center>",
		"</body>",
		"</html>",
	].join("");
}

export type BuildContentHtmlOptions = {
	wrapperClassName?: string;
	headerClassName?: string;
	bodyClassName?: string;
	footerClassName?: string;
};

export function buildContentHtml(
	payload: EmailComposerPayload,
	options: BuildContentHtmlOptions = {},
): string {
	const { headerHtml, bodyHtml, footerHtml } = payload;

	const {
		wrapperClassName = "content-wrapper",
		headerClassName = "content-header",
		bodyClassName = "content-body",
		footerClassName = "content-footer",
	} = options;

	return [
		`<div class="${wrapperClassName}">`,
		headerHtml
			? `<header class="${headerClassName}">${headerHtml}</header>`
			: "",
		`<main class="${bodyClassName}">${bodyHtml}</main>`,
		footerHtml
			? `<footer class="${footerClassName}">${footerHtml}</footer>`
			: "",
		"</div>",
	].join("");
}

function escapeHtml(str: string): string {
	return str
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#039;");
}
