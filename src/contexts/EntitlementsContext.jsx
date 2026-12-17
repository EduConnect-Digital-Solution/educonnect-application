import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { getEntitlements } from '../services/entitlementAPIs.js';

/**
 * EntitlementsContext — the signed-in school user's AI entitlements (CP1).
 *
 * Read-only and advisory: it only hides or explains UI. The backend enforces every feature itself.
 * Reloads in place when the signed-in identity changes, and never blocks rendering.
 */
const EntitlementsContext = createContext(null);
const SCHOOL_ROLES = ['admin', 'teacher', 'student', 'parent'];

export function EntitlementsProvider({ children }) {
    const { user } = useAuth();
    const role = user?.role ?? null;
    const identity = user ? JSON.stringify([user.id ?? user.userId ?? user.email, user.schoolId, role]) : null;
    const eligible = Boolean(identity && SCHOOL_ROLES.includes(role) && user?.schoolId);

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const generationRef = useRef(0);

    const load = useCallback(async () => {
        const generation = ++generationRef.current;
        setLoading(true);
        setError(null);
        try {
            const result = await getEntitlements();
            if (generationRef.current === generation) setData(result);
        } catch (err) {
            if (generationRef.current === generation) setError(err);
        } finally {
            if (generationRef.current === generation) setLoading(false);
        }
    }, []);

    useEffect(() => {
        setData(null);
        setError(null);
        if (!eligible) {
            generationRef.current += 1;
            setLoading(false);
            return;
        }
        load();
    }, [identity, eligible, load]);

    const value = useMemo(() => {
        const features = data?.features ?? [];
        const getFeature = (key) => features.find((f) => f.key === key) ?? null;
        return {
            data,
            tier: data?.tier ?? null,
            stage: data?.stage ?? null,
            period: data?.period ?? null,
            features,
            loading,
            error,
            refresh: load,
            getFeature,
            hasFeature: (key) => Boolean(getFeature(key)?.enabled),
        };
    }, [data, loading, error, load]);

    return <EntitlementsContext.Provider value={value}>{children}</EntitlementsContext.Provider>;
}

export function useEntitlements() {
    const ctx = useContext(EntitlementsContext);
    if (!ctx) throw new Error('useEntitlements must be used inside EntitlementsProvider');
    return ctx;
}
