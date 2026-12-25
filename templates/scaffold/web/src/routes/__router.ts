import { createRoute, createRouter } from "@tanstack/react-router";
import { rootRoute } from "./__root";
import HomeRoute from "./pages/home.route";

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomeRoute,
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([homeRoute]),
  defaultPreload: "intent",
});
