// src/pages/ComposeEmail.tsx
import React, { useState } from "react";
import EmailComposer from "./ContentEditor";

const ComposeEmailPage: React.FC = () => {
	const [payload, setPayload] = useState<{
		subject: string;
		html: string;
		text: string;
	}>({
		subject: "",
		html: "",
		text: "",
	});

	return (
		<div className="mx-auto flex max-w-5xl flex-col gap-4 p-4">
			<EmailComposer onChange={setPayload} />

			{/* Debug / save area */}
			<div className="grid gap-4 md:grid-cols-3">
				<div className="rounded-xl border p-3 text-xs">
					<div className="mb-1 font-semibold text-[11px] uppercase text-muted-foreground">
						Subject
					</div>
					<div>{payload.subject}</div>
				</div>

				<div className="rounded-xl border p-3 text-xs">
					<div className="mb-1 font-semibold text-[11px] uppercase text-muted-foreground">
						HTML length
					</div>
					<div>{payload.html.length} chars</div>
				</div>

				<div className="rounded-xl border p-3 text-xs">
					<div className="mb-1 font-semibold text-[11px] uppercase text-muted-foreground">
						Text length
					</div>
					<div>{payload.text.length} chars</div>
				</div>
			</div>
		</div>
	);
};

export default ComposeEmailPage;
