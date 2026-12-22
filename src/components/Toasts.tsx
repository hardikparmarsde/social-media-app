import { useSyncExternalStore } from "react";
import { Toaster } from "sonner";

const root = document.documentElement;
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(root, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};
const isDark = () => root.classList.contains("dark");

/** Toasts at the top, so they never cover the mobile bottom menu, in the same theme as the page. */
export function Toasts() {
  const dark = useSyncExternalStore(subscribe, isDark);
  return <Toaster position="top-center" theme={dark ? "dark" : "light"} richColors closeButton toastOptions={{ className: "!rounded-xl" }} />;
}
