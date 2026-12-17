import { useEffect, useState } from 'react';
import { BackendSearchResult, catalogApi } from '../services/catalogApi';

interface SmartSearchState {
  settledQuery: string;
  results: BackendSearchResult[];
  isFallback: boolean;
}

export function useSmartSearch(query: string, debounceMs = 280) {
  const trimmed = query.trim();
  const isActive = trimmed.length >= 2;

  const [state, setState] = useState<SmartSearchState>({
    settledQuery: '',
    results: [],
    isFallback: false,
  });

  useEffect(() => {
    if (!isActive) return;

    let active = true;
    const timer = setTimeout(() => {
      catalogApi
        .smartSearch(trimmed)
        .then((res) => {
          if (!active) return;
          setState({
            settledQuery: trimmed,
            results: res.results,
            isFallback: res.isFallback,
          });
        })
        .catch(() => {
          if (!active) return;
          setState({
            settledQuery: trimmed,
            results: [],
            isFallback: false,
          });
        });
    }, debounceMs);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [debounceMs, isActive, trimmed]);

  const isSettled = isActive && state.settledQuery === trimmed;

  return {
    smartResults: isSettled ? state.results : [],
    isFallback: isSettled ? state.isFallback : false,
    smartLoading: isActive && !isSettled,
  };
}
