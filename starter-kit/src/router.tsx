import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router"

import { Shell } from "./components/shell.tsx"
import { Overview } from "./pages/overview.tsx"
import { Projects } from "./pages/projects.tsx"
import { Settings } from "./pages/settings.tsx"

const rootRoute = createRootRoute({ component: Shell })

const overviewRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: Overview })

// The search box lives in the URL, so a shared link opens the same list (rule 8).
const projectsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/projects",
  validateSearch: (search: Record<string, unknown>): { q?: string } =>
    typeof search.q === "string" && search.q !== "" ? { q: search.q } : {},
  component: Projects,
})

const settingsRoute = createRoute({ getParentRoute: () => rootRoute, path: "/settings", component: Settings })

export const router = createRouter({
  routeTree: rootRoute.addChildren([overviewRoute, projectsRoute, settingsRoute]),
  basepath: import.meta.env.BASE_URL,
})

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

