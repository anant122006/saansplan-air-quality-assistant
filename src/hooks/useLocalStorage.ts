/**
 * @file useLocalStorage.ts
 * @description Type-safe custom React hook for persistent localStorage state management.
 * Handles serialization, deserialization, and cross-tab synchronization via StorageEvent.
 * Falls back gracefully when localStorage is unavailable (SSR, private mode, quota exceeded).
 */
import { useState, useEffect, useCallback, Dispatch, SetStateAction } from 'react';

type SetValue<T> = Dispatch<SetStateAction<T>>;

/**
 * A type-safe wrapper around useState that persists state to localStorage.
 *
 * @param key - The localStorage key to persist under
 * @param initialValue - Default value when no persisted value exists
 * @returns [storedValue, setValue] tuple, identical API to useState
 *
 * @example
 * ```tsx
 * const [prefs, setPrefs] = useLocalStorage<HouseholdPlanRequest>(
 *   'saansplan_household_prefs_v1',
 *   DEFAULT_GHAZIABAD_REQUEST
 * );
 * ```
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, SetValue<T>] {
  const readValue = useCallback((): T => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  const setValue: SetValue<T> = useCallback(
    (value) => {
      try {
        const newValue = value instanceof Function ? value(storedValue) : value;
        window.localStorage.setItem(key, JSON.stringify(newValue));
        setStoredValue(newValue);
        // Dispatch storage event for cross-tab synchronization
        window.dispatchEvent(new Event('local-storage'));
      } catch {
        // Silently fail: quota exceeded or private browsing
      }
    },
    [key, storedValue]
  );

  // Listen for cross-tab changes
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent): void => {
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(JSON.parse(e.newValue) as T);
        } catch {
          // Ignore parse errors from other tabs
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [storedValue, setValue];
}
