import { Outlet } from "@tanstack/react-router";

function App() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <Outlet />
    </div>
  );
}

export default App;
