import React from 'react';
import { useScannerStatus } from './useScannerStatus';
import './ScannerStatusIndicator.css';

/**
 * Drop this anywhere persistent in the layout (header/navbar/sidebar) so
 * operators can see the scanner app is down BEFORE they hit "اسکن" and get
 * an error mid-task. Deliberately uses green/red here rather than the
 * amber "active" accent used elsewhere in the theme — online/offline
 * connectivity is a different kind of status (is a background service
 * reachable) than "this field needs your attention", and green/red is the
 * convention operators already know from every other connected-device
 * indicator they deal with.
 */
export const ScannerStatusIndicator: React.FC = () => {
    const status = useScannerStatus();
    const isOnline = status === 'online';

    return (
        <div
            className={`wh-scanner-status ${isOnline ? 'is-online' : 'is-offline'}`}
            role="status"
            title={isOnline ? 'برنامه اسکنر متصل است' : 'برنامه خاموش است'}
        >
            <span className="wh-scanner-status-dot" />
            <span className="wh-scanner-status-label">{isOnline ? 'اسکنر آنلاین' : 'اسکنر آفلاین'}</span>
        </div>
    );
};
