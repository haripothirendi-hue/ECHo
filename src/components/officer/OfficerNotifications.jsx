import React from 'react';
import { Bell, AlertOctagon, WifiOff, ShieldBan, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export function OfficerNotifications({
  alerts,
  acknowledgedAlerts,
  onAcknowledgeAlert,
  onAcknowledgeAll,
}) {
  const { t } = useLanguage();
  const unackCount = alerts.filter((a) => !acknowledgedAlerts.includes(a.id)).length;

  const iconFor = (type) => {
    if (type === 'missed') return <AlertOctagon size={16} color="var(--critical-600)" />;
    if (type === 'offline') return <WifiOff size={16} color="var(--amber-600)" />;
    if (type === 'restricted') return <ShieldBan size={16} color="var(--critical-600)" />;
    return <Bell size={16} color="var(--critical-600)" />;
  };

  return (
    <section className="o-panel">
      <div className="o-panel-head">
        <div>
          <h2 className="o-panel-title">
            <Bell size={17} color="var(--amber-600)" />
            {t('notifications.title')} ({unackCount})
          </h2>
          <p className="o-panel-sub">{t('notifications.sub')}</p>
        </div>
        {unackCount > 0 && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onAcknowledgeAll(alerts.map((a) => a.id))}
          >
            <CheckCircle2 size={14} />
            {t('notifications.markAllBtn')}
          </button>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="o-empty">{t('notifications.empty')}</div>
      ) : (
        <div className="incident-card-list">
          {alerts.map((alert) => {
            const isAck = acknowledgedAlerts.includes(alert.id);
            return (
              <article
                key={alert.id}
                className={`incident-row-card${!isAck && alert.severity === 'critical' ? ' is-critical' : ''}`}
              >
                <div className="incident-row-top">
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ marginTop: 2 }}>{iconFor(alert.type)}</div>
                    <div>
                      <div className="incident-row-title">{alert.title}</div>
                      <p className="incident-row-desc" style={{ marginTop: 3 }}>
                        {alert.message}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className={`status-pill ${isAck ? 'safe' : alert.severity === 'critical' ? 'critical' : 'active-amber'}`}>
                      <span className="dot" />
                      {isAck ? t('notifications.acknowledgedBadge') : t('notifications.pendingBadge')}
                    </span>
                    {!isAck && (
                      <button
                        type="button"
                        className="btn btn-steel btn-sm"
                        onClick={() => onAcknowledgeAlert(alert.id)}
                      >
                        {t('notifications.ackBtn')}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
