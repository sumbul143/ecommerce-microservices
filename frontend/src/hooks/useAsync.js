import { useState, useCallback } from 'react';

export const useLoading = (initialState = false) => {
  const [isLoading, setIsLoading] = useState(initialState);

  const startLoading = useCallback(() => setIsLoading(true), []);
  const stopLoading = useCallback(() => setIsLoading(false), []);

  return { isLoading, startLoading, stopLoading };
};

export const useError = () => {
  const [error, setError] = useState(null);

  const setErrorMsg = useCallback((msg) => setError(msg), []);
  const clearError = useCallback(() => setError(null), []);

  return { error, setError: setErrorMsg, clearError };
};

export const useFetch = (asyncFunction, immediate = true) => {
  const [data, setData] = useState(null);
  const { isLoading, startLoading, stopLoading } = useLoading(immediate);
  const { error, setError, clearError } = useError();

  const execute = useCallback(async (...args) => {
    startLoading();
    clearError();
    try {
      const result = await asyncFunction(...args);
      setData(result?.data || result);
      return result?.data || result;
    } catch (err) {
      const errorMsg = err?.response?.data?.message || err.message || 'An error occurred';
      setError(errorMsg);
      throw err;
    } finally {
      stopLoading();
    }
  }, [asyncFunction, startLoading, stopLoading, setError, clearError]);

  return { data, isLoading, error, execute };
};
