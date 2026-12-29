import React from 'react';
import { Mountain, ShieldBan, CheckCircle2, Truck, AlertTriangle } from 'lucide-react';
import { PrototypeBanner } from '../PrototypeBanner';
import { useLanguage } from '../../i18n/LanguageContext';

export function MiningOperations({
  miningZones,
  machineryReports,
  excavationHazards,
  now,
  onToggleZoneRestriction,
  onUpdateMachineryStatus,
  onUpdateExcavationStatus,
}) {
  const {
    t,
    formatRelativeLocalized,
    getZoneLabel,
    getSeverityLabel,
    getStatusLabel,
  } = useLanguage();

  const restrictedCount = miningZones.filter((z) => z.restricted).length;
  const openExcavationCount = excavationHazards.filter((h) => h.status !== 'resolved').length;
  const openMachineryCount = machineryReports.filter((m) => m.status !== 'resolved').length;

  const sevClass = (sev) =>
    sev === 'critical'
      ? 'critical'
      : sev === 'high'
      ? 'active-amber'
      : sev === 'medium'
      ? 'steel'
      : 'neutral';

  const statusClass = (st) =>
    st === 'resolved' ? 'safe' : st === 'acknowledged' ? 'steel' : 'active-amber';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PrototypeBanner tone="steel" title={t('mining.bannerTitle')}>
        {t('mining.bannerBody')}
      </PrototypeBanner>

      {/* Mining Summary KPIs */}
      <section className="officer-kpi-row" aria-label={t('mining.title')}>
        <div className="o-kpi">
          <div className="o-kpi-label">{t('mining.kpiZones')}</div>
          <div className="o-kpi-value">{miningZones.length}</div>
        </div>
        <div className={`o-kpi${restrictedCount > 0 ? ' critical' : ' safe'}`}>
          <div className="o-kpi-label">{t('mining.kpiRestricted')}</div>
          <div className="o-kpi-value">{restrictedCount}</div>
        </div>
        <div className={`o-kpi${openExcavationCount > 0 ? ' amber' : ' safe'}`}>
          <div className="o-kpi-label">{t('mining.kpiExcavation')}</div>
          <div className="o-kpi-value">{openExcavationCount}</div>
        </div>
        <div className={`o-kpi${openMachineryCount > 0 ? ' amber' : ' safe'}`}>
          <div className="o-kpi-label">{t('mining.kpiMachinery')}</div>
          <div className="o-kpi-value">{openMachineryCount}</div>
        </div>
      </section>

      {/* Work Zones & Restricted Access */}
      <section className="o-panel">
        <div className="o-panel-head">
          <div>
            <h2 className="o-panel-title">
              <Mountain size={17} color="var(--amber-600)" />
              {t('mining.zonesTitle', { count: miningZones.length })}
            </h2>
            <p className="o-panel-sub">{t('mining.zonesSub')}</p>
          </div>
        </div>

        <div className="incident-card-list">
          {miningZones.map((zone) => (
            <article
              key={zone.id}
              className={`incident-row-card${zone.restricted ? ' is-critical' : ''}`}
            >
              <div className="incident-row-top">
                <div>
                  <div className="incident-row-title">
                    <span className="mono" style={{ marginRight: 8, color: 'var(--slate-500)' }}>
                      {zone.id}
                    </span>
                    {getZoneLabel(zone.name)}
                  </div>
                  <div className="incident-row-meta" style={{ marginTop: 4 }}>
                    <span>{t(`mining.zoneTypes.${zone.type}`)}</span>
                    <span>{t('mining.workersAssigned', { count: zone.workersAssigned })}</span>
                    <span>
                      {t('mining.lastManualCheck', {
                        time: formatRelativeLocalized(zone.lastInspectedAt, now),
                      })}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className={`status-pill ${sevClass(zone.risk)}`}>
                    {getSeverityLabel(zone.risk)}
                  </span>
                  <span className={`status-pill ${zone.restricted ? 'critical' : 'safe'}`}>
                    <span className="dot" />
                    {zone.restricted ? t('mining.restrictedBadge') : t('mining.openZoneBadge')}
                  </span>
                </div>
              </div>

              <p className="incident-row-desc">{t(`mining.zoneAdvisories.${zone.advisoryKey}`)}</p>

              <div className="incident-actions-bar">
                <button
                  type="button"
                  className={`btn btn-sm ${zone.restricted ? 'btn-secondary' : 'btn-critical'}`}
                  onClick={() => onToggleZoneRestriction(zone.id)}
                >
                  {zone.restricted ? (
                    <>
                      <CheckCircle2 size={14} />
                      {t('mining.clearZoneBtn')}
                    </>
                  ) : (
                    <>
                      <ShieldBan size={14} />
                      {t('mining.restrictBtn')}
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Split: Excavation Hazards & Machinery Reports */}
      <div className="officer-grid-2">
        <section className="o-panel">
          <div className="o-panel-head">
            <div>
              <h2 className="o-panel-title">
                <AlertTriangle size={16} color="var(--critical-600)" />
                {t('mining.excavationTitle', { count: excavationHazards.length })}
              </h2>
              <p className="o-panel-sub">{t('mining.excavationSub')}</p>
            </div>
          </div>

          <div className="incident-card-list">
            {excavationHazards.map((haz) => (
              <article
                key={haz.id}
                className={`incident-row-card${
                  haz.severity === 'critical' && haz.status !== 'resolved' ? ' is-critical' : ''
                }`}
              >
                <div className="incident-row-top">
                  <div>
                    <div className="incident-row-title">
                      <span className="mono" style={{ marginRight: 8, color: 'var(--slate-500)' }}>
                        {haz.id}
                      </span>
                      {getZoneLabel(haz.zone)}
                    </div>
                    <div className="incident-row-meta" style={{ marginTop: 4 }}>
                      <span>{formatRelativeLocalized(haz.reportedAt, now)}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className={`status-pill ${sevClass(haz.severity)}`}>
                      {getSeverityLabel(haz.severity)}
                    </span>
                    <span className={`status-pill ${statusClass(haz.status)}`}>
                      <span className="dot" />
                      {getStatusLabel(haz.status)}
                    </span>
                  </div>
                </div>
                <p className="incident-row-desc">{t(`mining.excavationItems.${haz.hazardKey}`)}</p>
                {haz.status !== 'resolved' && (
                  <div className="incident-actions-bar">
                    {haz.status === 'open' && (
                      <button
                        type="button"
                        className="btn btn-steel btn-sm"
                        onClick={() => onUpdateExcavationStatus(haz.id, 'acknowledged')}
                      >
                        {t('mining.acknowledge')}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onUpdateExcavationStatus(haz.id, 'resolved')}
                    >
                      {t('mining.markResolved')}
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="o-panel">
          <div className="o-panel-head">
            <div>
              <h2 className="o-panel-title">
                <Truck size={16} color="var(--steel-600)" />
                {t('mining.machineryTitle', { count: machineryReports.length })}
              </h2>
              <p className="o-panel-sub">{t('mining.machinerySub')}</p>
            </div>
          </div>

          <div className="o-table-wrap">
            <table className="o-table">
              <thead>
                <tr>
                  <th>{t('mining.thUnit')}</th>
                  <th>{t('mining.thIssue')}</th>
                  <th>{t('mining.thStatus')}</th>
                  <th>{t('mining.thAction')}</th>
                </tr>
              </thead>
              <tbody>
                {machineryReports.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{m.unit}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
                        {getZoneLabel(m.zone).split('—')[0].trim()}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>
                      {t(`mining.machineryIssues.${m.issueKey}`)}
                    </td>
                    <td>
                      <span className={`status-pill ${statusClass(m.status)}`}>
                        <span className="dot" />
                        {getStatusLabel(m.status)}
                      </span>
                    </td>
                    <td>
                      {m.status !== 'resolved' ? (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onUpdateMachineryStatus(m.id, 'resolved')}
                        >
                          {t('mining.markResolved')}
                        </button>
                      ) : (
                        <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                          {t('common.none')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
