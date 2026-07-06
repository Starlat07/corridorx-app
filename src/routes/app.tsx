import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";

export const Route = createFileRoute("/app")({
  component: AppLayout,
  head: () => ({
    meta: [
      { title: "CorridorX — App" },
      { name: "description", content: "Route, send, and track cross-border transfers with CorridorX." },
    ],
  }),
});

function AppLayout() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container-page py-8">
        <Outlet />
      </main>
    </div>
  );
}
