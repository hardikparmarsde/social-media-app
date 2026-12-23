import { lazy, Suspense, type ComponentType } from "react";
import { createBrowserRouter, Outlet, RouterProvider, ScrollRestoration } from "react-router";
import { AuthPromptProvider } from "./components/AuthPrompt";
import { GuestOnly, OnboardingGate, RequireAuth } from "./components/guards";
import { Layout } from "./components/Layout";
import { Spinner } from "./components/ui";
import { Home } from "./pages/Home";

// The home feed loads with the app; other pages load when first opened.
const page = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) =>
  lazy(async () => ({ default: (await load())[name] }));
const Login = page(() => import("./pages/Auth"), "Login");
const Signup = page(() => import("./pages/Auth"), "Signup");
const Onboarding = page(() => import("./pages/Onboarding"), "Onboarding");
const Notifications = page(() => import("./pages/Notifications"), "Notifications");
const PostPage = page(() => import("./pages/PostPage"), "PostPage");
const ProfilePage = page(() => import("./pages/ProfilePage"), "ProfilePage");
const Search = page(() => import("./pages/Search"), "Search");
const Settings = page(() => import("./pages/Settings"), "Settings");
const Tag = page(() => import("./pages/Tag"), "Tag");
const NotFound = page(() => import("./pages/NotFound"), "NotFound");
const Privacy = page(() => import("./pages/Legal"), "Privacy");
const Terms = page(() => import("./pages/Legal"), "Terms");

function Root() {
  return (
    <AuthPromptProvider>
      <ScrollRestoration />
      <Suspense
        fallback={
          <div className="grid min-h-[50vh] place-items-center">
            <Spinner className="size-7" />
          </div>
        }
      >
        <Outlet />
      </Suspense>
    </AuthPromptProvider>
  );
}

const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      { path: "/login", element: <GuestOnly><Login /></GuestOnly> },
      { path: "/signup", element: <GuestOnly><Signup /></GuestOnly> },
      { path: "/onboarding", element: <RequireAuth allowOnboarding><Onboarding /></RequireAuth> },
      {
        element: <OnboardingGate><Layout /></OnboardingGate>,
        children: [
          { path: "/", element: <Home /> },
          { path: "/search", element: <Search /> },
          { path: "/tag/:tag", element: <Tag /> },
          { path: "/p/:id", element: <PostPage /> },
          { path: "/u/:username", element: <ProfilePage /> },
          { path: "/notifications", element: <RequireAuth><Notifications /></RequireAuth> },
          { path: "/settings", element: <RequireAuth><Settings /></RequireAuth> },
          { path: "/privacy", element: <Privacy /> },
          { path: "/terms", element: <Terms /> },
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
