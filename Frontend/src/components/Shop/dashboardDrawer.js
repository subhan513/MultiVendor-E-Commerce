/**
 * Tiny module-scoped store for the dashboard mobile drawer.
 *
 * The hamburger lives in the header and the drawer lives in the sidebar, and
 * the two are rendered as siblings (no common provider), so the open state is
 * kept here and read through `useSyncExternalStore`. This keeps every existing
 * page composition working without adding a context provider around them.
 */
import { useSyncExternalStore } from "react";

let drawerOpen = false;
const listeners = new Set();

const emit = () => {
  listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => drawerOpen;

export const setDrawerOpen = (next) => {
  if (drawerOpen === next) return;
  drawerOpen = next;
  emit();
};

export const openDrawer = () => setDrawerOpen(true);
export const closeDrawer = () => setDrawerOpen(false);
export const toggleDrawer = () => setDrawerOpen(!drawerOpen);

export const useDrawerOpen = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
