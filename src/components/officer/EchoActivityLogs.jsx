import React, { useState } from 'react';
import { Mic, MessageSquareText } from 'lucide-react';
import { PrototypeBanner } from '../PrototypeBanner';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatDateTime } from '../../utils/format';

export function EchoActivityLogs({ logs = [] }) {
  const { t, getSeverityLabel } = useLanguage();
  const [ruleFilter, setRuleFilter] = useState('all');

  const uniqueRules = Array.from(new Set(logs.map((l) => l.ruleId).filter(Boolean)));
  const filtered = ruleFilter === 'all' ? logs : logs.filter((l) => l.ruleId === ruleFilter);

  const sevClass = (sev) =>
    sev === 'critical' ? 'critical' : sev === 'warning' ? 'active-amber' : 'steel';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PrototypeBanner tone="steel" title={t('echoExtra.simulatedAiBadge')}>
        {t('echoExtra.simulatedBanner')}
      </PrototypeBanner>

      <section className="o-panel">
        <div className="o-panel-head">
          <div>
            <h2 className="o-panel-title">
              {t('echoLogs.title')} ({filtered.length})
            </h2>
            <p className="o-panel-sub">{t('echoLogs.sub')}</p>
          </div>
          <div className="o-filter-bar" role="group" aria-label={t('officer.filterAria')}>
            <button
              type="button"
              className={`o-filter-btn${ruleFilter === 'all' ? ' active' : ''}`}
              onClick={() => setRuleFilter('all')}
            >
              {t('echoLogs.filterAll')}
            </button>
            {uniqueRules.map((rule) => (
              <button
                key={rule}
                type="button"
                className={`o-filter-btn${ruleFilter === rule ? ' active' : ''}`}
                onClick={() => setRuleFilter(rule)}
              >
                {t(`echoLogs.rules.${rule}`) !== `echoLogs.rules.${rule}`
                  ? t(`echoLogs.rules.${rule}`)
                  : rule}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="o-empty">{t('echoLogs.empty')}</div>
        ) : (
          <div className="o-table-wrap">
            <table className="o-table">
              <thead>
                <tr>
                  <th>{t('echoLogs.thTime')}</th>
                  <th>{t('echoLogs.thWorker')}</th>
                  <th>{t('echoLogs.thMode')}</th>
                  <th>{t('echoLogs.thLang')}</th>
                  <th>{t('echoLogs.thQuery')}</th>
                  <th>{t('echoLogs.thMatchedRule')}</th>
                  <th>{t('echoLogs.thSeverity')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id}>
                    <td className="mono" style={{ fontSize: '0.78rem' }}>
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{log.workerName}</div>
                      <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--slate-500)' }}>
                        {log.workerId}
                      </div>
                    </td>
                    <td>
                      <span className="status-pill neutral">
                        {log.inputMode === 'voice' ? <Mic size={11} /> : <MessageSquareText size={11} />}
                        {log.inputMode === 'voice'
                          ? t('echoExtra.inputVoice')
                          : t('echoExtra.inputText')}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>
                      {log.language === 'te' ? 'తెలుగు' : log.language === 'tenglish' ? 'Tenglish' : 'English'}
                    </td>
                    <td style={{ maxWidth: 280, fontSize: '0.85rem' }}>{log.query}</td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>
                        {t(`echoLogs.rules.${log.ruleId}`) !== `echoLogs.rules.${log.ruleId}`
                          ? t(`echoLogs.rules.${log.ruleId}`)
                          : log.ruleId}
                      </div>
                      <div className="mono" style={{ fontSize: '0.68rem', color: log.simulatedAI === false ? 'var(--safe-700)' : 'var(--slate-500)' }}>
                        {log.simulatedAI === false
                          ? t('echoExtra.liveAiBadge')
                          : t('echoLogs.simBadge')}
                      </div>
                    </td>
                    <td>
                      <span className={`status-pill ${sevClass(log.severity)}`}>
                        {log.severity === 'warning'
                          ? getSeverityLabel('high')
                          : log.severity === 'critical'
                          ? getSeverityLabel('critical')
                          : getSeverityLabel('low')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
