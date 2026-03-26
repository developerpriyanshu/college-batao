// src/hooks/useApi.js
import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../lib/api';
import { getCached, setCached } from '../lib/apiCache';

// ── useFetch: cached GET with loading/error state ──────────────
export function useFetch(url, params = {}, options = {}) {
    const { enabled = true, cacheKey, ttl } = options;
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const abortRef = useRef(null);

    const key = cacheKey || (url + JSON.stringify(params));

    const fetch = useCallback(async () => {
        if (!enabled || !url) return;

        // Check cache first
        const cached = getCached(key);
        if (cached) { setData(cached); return; }

        // Abort previous request
        if (abortRef.current) abortRef.current.abort();
        abortRef.current = new AbortController();

        setLoading(true);
        setError(null);

        try {
            const { data: res } = await api.get(url, {
                params,
                signal: abortRef.current.signal,
            });
            if (res.success) {
                setCached(key, res);
                setData(res);
            }
        } catch (err) {
            if (err.name !== 'CanceledError' && err.name !== 'AbortError') {
                setError(err.message);
            }
        } finally {
            setLoading(false);
        }
    }, [url, key, enabled]);

    useEffect(() => {
        fetch();
        return () => abortRef.current?.abort();
    }, [fetch]);

    return { data, loading, error, refetch: fetch };
}

// ── useDebounce: debounce a value ──────────────────────────────
export function useDebounce(value, delay = 400) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debounced;
}

// ── useIntersection: lazy-load trigger ────────────────────────
export function useIntersection(ref, options = {}) {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        if (!ref.current) return;
        const obs = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
            { threshold: 0.1, rootMargin: '0px 0px 200px 0px', ...options }
        );
        obs.observe(ref.current);
        return () => obs.disconnect();
    }, [ref]);
    return visible;
}

// ── useOutsideClick ────────────────────────────────────────────
export function useOutsideClick(ref, callback) {
    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) callback();
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [ref, callback]);
}

// ── useLocalStorage ────────────────────────────────────────────
export function useLocalStorage(key, defaultValue) {
    const [value, setValue] = useState(() => {
        try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : defaultValue; }
        catch { return defaultValue; }
    });

    const set = useCallback((v) => {
        try {
            const next = typeof v === 'function' ? v(value) : v;
            localStorage.setItem(key, JSON.stringify(next));
            setValue(next);
        } catch { }
    }, [key, value]);

    return [value, set];
}