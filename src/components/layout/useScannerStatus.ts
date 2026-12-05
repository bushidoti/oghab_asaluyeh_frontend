import { useEffect, useState } from 'react';

export type ScannerStatus = 'online' | 'offline';

/**
 * Polls window.ws (the bridge to the local scanner app) for its connection
 * state, rather than attaching a one-time 'open'/'close' listener. window.ws
 * is created — and reconnected — elsewhere in the app; this hook doesn't
 * control when a new socket instance gets assigned to it, so there's no
 * single listener setup we could trust to stay valid. Polling a plain
 * readyState check is a few bytes of work every couple seconds and stays
 * correct regardless of how the socket lifecycle is managed elsewhere.
 */
export function useScannerStatus(pollMs = 1500): ScannerStatus {
    const [status, setStatus] = useState<ScannerStatus>('offline');

    useEffect(() => {
        const check = () => {
            const isOpen = typeof window.ws !== 'undefined' && window.ws.readyState === WebSocket.OPEN;
            setStatus(isOpen ? 'online' : 'offline');
        };

        check();
        const interval = setInterval(check, pollMs);
        return () => clearInterval(interval);
    }, [pollMs]);

    return status;
}
