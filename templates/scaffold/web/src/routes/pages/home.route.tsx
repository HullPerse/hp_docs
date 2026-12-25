{{#if api}}
import { useHealth } from "@/hooks/health.hook";

function HomeRoute() {
  const health = useHealth();

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-4 px-6">
      <h1 className="text-3xl font-semibold tracking-tight">{{PROJECT_NAME}}</h1>
      <p className="text-muted">{{PROJECT_DESCRIPTION}}</p>
      <section className="rounded-lg border border-border p-4" aria-live="polite">
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted">API</h2>
        {health.isPending && <p className="mt-2">Loading API status...</p>}
        {health.isError && (
          <p className="mt-2" role="alert">
            API is unavailable.
          </p>
        )}
        {health.data && <p className="mt-2">API status: {health.data.status}</p>}
      </section>
    </main>
  );
}

export default HomeRoute;
{{else}}
function HomeRoute() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-4 px-6">
      <h1 className="text-3xl font-semibold tracking-tight">{{PROJECT_NAME}}</h1>
      <p className="text-muted">{{PROJECT_DESCRIPTION}}</p>
    </main>
  );
}

export default HomeRoute;
{{/if}}
