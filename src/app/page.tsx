import { LogsView } from "@/components/logs/templates/logs-view";
import { Providers } from "@/providers/app-providers";

export default function HomePage() {
  return (
    <Providers>
      <main className="min-h-screen">
        <LogsView />
      </main>
    </Providers>
  );
}
