import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Session, Speaker } from '../data/conferenceData';
import {
  EMPTY_TEXT_OVERRIDES,
  resetAllTextOverrides as resetAllTextOverridesInStore,
  saveTextOverrides as saveTextOverridesInStore,
  subscribeTextOverrides,
  TextOverridesData,
  TextOverridesMap,
} from '../services/firestoreService';
import {
  getMergedBrandConfig,
  getMergedSessions,
  getMergedSpeakers,
  pruneDefaultOverrides,
  resolveText,
} from './textRegistry';
import { useBrand } from './BrandContext';
import { BrandConfig } from './brandConfig';

interface TextOverridesContextValue {
  overrides: TextOverridesMap;
  updatedAt: number | null;
  syncError: string | null;
  getText: (key: string, fallback?: string) => string;
  effectiveBrand: BrandConfig;
  sessions: Session[];
  speakers: Speaker[];
  saveOverrides: (
    next: TextOverridesMap
  ) => Promise<{ syncedToCloud: boolean; syncReason?: string }>;
  resetAllOverrides: () => Promise<{ syncedToCloud: boolean; syncReason?: string }>;
}

const TextOverridesContext = createContext<TextOverridesContextValue | undefined>(undefined);

export const TextOverridesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { config: brandConfig } = useBrand();
  const [data, setData] = useState<TextOverridesData>(EMPTY_TEXT_OVERRIDES);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeTextOverrides(
      (nextData) => {
        setData(nextData);
        setSyncError(null);
      },
      (errMessage) => {
        setSyncError(errMessage);
      }
    );
    return () => unsubscribe();
  }, []);

  const overrides = data.overrides;

  const effectiveBrand = useMemo(
    () => getMergedBrandConfig(brandConfig, overrides),
    [brandConfig, overrides]
  );

  const sessions = useMemo(() => getMergedSessions(overrides), [overrides]);
  const speakers = useMemo(() => getMergedSpeakers(overrides), [overrides]);

  const getText = useMemo(
    () => (key: string, fallback?: string) => resolveText(overrides, key, fallback),
    [overrides]
  );

  const saveOverrides = async (next: TextOverridesMap) => {
    const cleaned = pruneDefaultOverrides(next);
    const result = await saveTextOverridesInStore(cleaned);
    setData(result.data);
    if (result.syncedToCloud) {
      setSyncError(null);
    }
    return {
      syncedToCloud: result.syncedToCloud,
      syncReason: result.syncReason,
    };
  };

  const resetAllOverrides = async () => {
    const result = await resetAllTextOverridesInStore();
    setData(result.data);
    if (result.syncedToCloud) {
      setSyncError(null);
    }
    return {
      syncedToCloud: result.syncedToCloud,
      syncReason: result.syncReason,
    };
  };

  return (
    <TextOverridesContext.Provider
      value={{
        overrides,
        updatedAt: data.updatedAt,
        syncError,
        getText,
        effectiveBrand,
        sessions,
        speakers,
        saveOverrides,
        resetAllOverrides,
      }}
    >
      {children}
    </TextOverridesContext.Provider>
  );
};

export function useTextOverrides(): TextOverridesContextValue {
  const ctx = useContext(TextOverridesContext);
  if (!ctx) {
    throw new Error('useTextOverrides must be used within a TextOverridesProvider');
  }
  return ctx;
}
