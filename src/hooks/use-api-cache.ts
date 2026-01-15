import { useState, useEffect, useCallback } from 'react';

interface CacheOptions {
    cacheKey: string;
    cacheDuration?: number;
    staleWhileRevalidate?: boolean;
}

interface CacheResult<T> {
    data: T | null;
    isLoading: boolean;
    error: Error | null;
    refresh: () => Promise<void>;
}

export function useApiCache<T>(
    fetchFunction: () => Promise<T>,
    options: CacheOptions
): CacheResult<T> {
    const [data, setData] = useState<T | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<Error | null>(null);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await fetchFunction();
            setData(result);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('An error occurred'));
        } finally {
            setIsLoading(false);
        }
    }, [fetchFunction]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const refresh = async () => {
        await fetchData();
    };

    return { data, isLoading, error, refresh };
}
