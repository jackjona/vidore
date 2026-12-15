import { useSyncExternalStore } from "react";

const STORAGE_KEY = "vidore-watchlist";
const listeners = new Set();
const EMPTY_ITEMS = [];
let items = [];
let initialized = false;

function readItems() {
  if (!initialized && typeof window !== "undefined") {
    try {
      items = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch (error) {
      console.error("Unable to read watchlist:", error);
      items = [];
    }
    initialized = true;
  }

  return items;
}

function updateItems(nextItems) {
  items = nextItems;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Unable to save watchlist:", error);
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY) {
      items = JSON.parse(event.newValue || "[]");
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function useWatchlist() {
  const watchlist = useSyncExternalStore(
    subscribe,
    readItems,
    () => EMPTY_ITEMS,
  );

  const toggleItem = (item) => {
    const saved = items.some(
      (savedItem) =>
        savedItem.id === item.id && savedItem.mediaType === item.mediaType,
    );
    const nextItems = saved
      ? items.filter(
          (savedItem) =>
            savedItem.id !== item.id ||
            savedItem.mediaType !== item.mediaType,
        )
      : [...items, item];

    updateItems(nextItems);
  };

  const isSaved = (id, mediaType) =>
    watchlist.some(
      (item) => item.id === id && item.mediaType === mediaType,
    );

  return { watchlist, toggleItem, isSaved };
}
