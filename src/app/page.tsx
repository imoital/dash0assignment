import { LogsView } from "@/components/logs/logs-view";
import { Providers } from "./providers";

export default function HomePage() {
  return (
    <Providers>
      <main className="min-h-screen">
        <LogsView />
      </main>
    </Providers>
  );
}
