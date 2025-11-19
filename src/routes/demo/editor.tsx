import { createFileRoute } from "@tanstack/react-router";
import ComposeContentPage from "@/components/editor-page";

export const Route = createFileRoute("/demo/editor")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div>
			<ComposeContentPage />
		</div>
	);
}
