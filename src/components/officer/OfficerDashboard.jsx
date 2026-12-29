import React, { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  UserCheck,
  RotateCcw,
} from 'lucide-react';
import { PrototypeBanner } from '../PrototypeBanner';
import { MiningOperations } from './MiningOperations';
import { EchoActivityLogs } from './EchoActivityLogs';
import { OfficerNotifications } from './OfficerNotifications';
import { HAZARD_CATEGORIES, SUPERVISORS } from '../../data/seedData';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatCountdown, formatDateTime, formatTime } from '../../utils/format';

export function OfficerDashboard({
  section,
  workers,
  sessions,
  incidents,
  checkInLogs = [],
  echoActivityLogs = [],
  miningZones = [],
  machineryReports = [],
  excavationHazards = [],
  alerts = [],
  acknowledgedAlerts = [],
  pendingSyncCount = 0,
  now,
  onAcknowledgeMissedAlert,
  onUpdateIncidentStatus,
  onAssignOfficer,
  onToggleZoneRestriction,
  onUpdateMachineryStatus,
  onUpdateExcavationStatus,
  onAcknowledgeAlert,
  onAcknowledgeAllAlerts,
  onSyncPendingRecords,
  onSwitchToWorker,
  onResetDemo,
}) {
  const {
    t,
    formatRelativeLocalized,
    getZoneLabel,
    getActivityLabel,
    getCategoryLabel,
    getSeverityLabel,
    getStatusLabel,
    getTradeLabel,
    getWorkerLanguageLabel,
    getIncidentField,
  } = useLanguage();

  const [historyFilter, setHistoryFilter] = useState('all');
  const [queueCategoryFilter, setQueueCategoryFilter] = useState('all');
  const [queueStatusFilter, setQueueStatusFilter] = useState('all');
  const [expandedIncidentId, setExpandedIncidentId] = useState(null);
  const [noteDrafts, setNoteDrafts] = useState({});

  const activeSessions = sessions;
  const missedSessions = sessions.filter((s) => s.missedAlert || s.nextCheckInAt < now);
  const openIncidents = incidents.filter((i) => i.status !== 'resolved');
  const newIncidentsCount = incidents.filter((i) => i.status === 'open').length;
  const resolvedIncidents = incidents.filter((i) => i.status === 'resolved');

  const filteredQueue = openIncidents.filter((inc) => {
    if (queueCategoryFilter !== 'all' && inc.category !== queueCategoryFilter) return false;
    if (queueStatusFilter !== 'all' && inc.status !== queueStatusFilter) return false;
    return true;
  });

  const filteredHistory = incidents.filter((inc) => {
    if (historyFilter === 'all') return true;
    if (historyFilter === 'sos') return inc.type === 'sos';
    return inc.status === historyFilter;
  });

  const handleStatusChange = (incidentId, nextStatus) => {
    const note = noteDrafts[incidentId];
    onUpdateIncidentStatus(incidentId, nextStatus, note);
    setNoteDrafts((prev) => ({ ...prev, [incidentId]: '' }));
  };

  const renderStatusPill = (status) => {
    if (status === 'resolved') return { cls: 'safe', label: getStatusLabel(status) };
    if (status === 'acknowledged') return { cls: 'steel', label: getStatusLabel(status) };
    return { cls: 'active-amber', label: getStatusLabel(status) };
  };

  const renderSeverityPill = (inc) => {
    if (inc.type === 'sos') return { cls: 'critical', label: t('common.sosAlert') };
    if (inc.severity === 'critical') return { cls: 'critical', label: getSeverityLabel('critical') };
    if (inc.severity === 'high') return { cls: 'active-amber', label: getSeverityLabel('high') };
    if (inc.severity === 'medium') return { cls: 'steel', label: getSeverityLabel('medium') };
    return { cls: 'neutral', label: getSeverityLabel('low') };
  };

  const renderWorkerStatus = (worker) => {
    const activeSes = sessions.find((s) => s.workerId === worker.id);
    if (activeSes && (activeSes.missedAlert || activeSes.nextCheckInAt < now)) {
      return { cls: 'critical', label: t('common.missedCheckIn') };
    }
    if (activeSes) {
      return { cls: 'active-amber', label: t('common.inSession') };
    }
    return { cls: 'safe', label: t('common.shiftReady') };
  };

  const sectionTitles = {
    overview: {
      title: t('officer.sections.overviewTitle'),
      sub: t('officer.sections.overviewSub'),
    },
    sessions: {
      title: t('officer.sections.sessionsTitle'),
      sub: t('officer.sections.sessionsSub'),
    },
    incidents: {
      title: t('officer.sections.incidentsTitle'),
      sub: t('officer.sections.incidentsSub'),
    },
    mining: {
      title: t('mining.title'),
      sub: t('mining.sub'),
    },
    workers: {
      title: t('officer.sections.workersTitle'),
      sub: t('officer.sections.workersSub'),
    },
    echologs: {
      title: t('echoLogs.title'),
      sub: t('echoLogs.sub'),
    },
    notifications: {
      title: t('notifications.title'),
      sub: t('notifications.sub'),
    },
    history: {
      title: t('officer.sections.historyTitle'),
      sub: t('officer.sections.historySub'),
    },
  };

  const meta = sectionTitles[section] || sectionTitles.overview;

  return (
    <div>
      <header className="officer-topbar">
        <div>
          <h1>{meta.title}</h1>
          <div className="officer-topbar-sub">{meta.sub}</div>
        </div>
        <div className="officer-topbar-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onSwitchToWorker}
          >
            {t('common.openWorkerApp')}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onResetDemo}
          >
            <RotateCcw size={14} />
            {t('common.resetDemo')}
          </button>
        </div>
      </header>

      <div className="officer-content">
        <PrototypeBanner tone="steel" title={t('officer.simBannerTitle')}>
          {t('officer.simBannerBody')}
        </PrototypeBanner>

        {/* Pending Offline Sync Banner */}
        {pendingSyncCount > 0 && (
          <div
            className="proto-notice amber"
            style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
            role="status"
          >
            <div>
              <strong>{t('network.pendingCount', { count: pendingSyncCount })}:</strong>{' '}
              {t('network.localOnlyNote')}
            </div>
            <button
              type="button"
              className="btn btn-orange btn-sm"
              onClick={onSyncPendingRecords}
            >
              {t('network.syncNowBtn')}
            </button>
          </div>
        )}

        {/* KPI Row */}
        {(section === 'overview' || section === 'sessions') && (
          <section
            className="officer-kpi-row"
            style={section === 'overview' ? { gridTemplateColumns: 'repeat(3, 1fr)' } : undefined}
            aria-label={t('common.dashboard')}
          >
            {section === 'overview' && (
              <div className="o-kpi">
                <div className="o-kpi-label">{t('officerExtra.kpiTotalWorkers')}</div>
                <div className="o-kpi-value">{workers.length}</div>
                <div className="o-kpi-sub">{t('officer.kpiResolvedSub', { count: workers.length })}</div>
              </div>
            )}
            <div className="o-kpi">
              <div className="o-kpi-label">{t('officer.kpiActiveSessions')}</div>
              <div className="o-kpi-value">{activeSessions.length}</div>
              <div className="o-kpi-sub">{t('officer.kpiActiveSessionsSub')}</div>
            </div>
            <div className={`o-kpi${missedSessions.length > 0 ? ' critical' : ' safe'}`}>
              <div className="o-kpi-label">{t('common.verificationRequired')}</div>
              <div className="o-kpi-value">{missedSessions.length}</div>
              <div className="o-kpi-sub">
                {missedSessions.length > 0 ? t('officer.kpiMissedSubAlert') : t('officer.kpiMissedSubOk')}
              </div>
            </div>
            {section === 'overview' && (
              <>
                <div className={`o-kpi${newIncidentsCount > 0 ? ' amber' : ' safe'}`}>
                  <div className="o-kpi-label">{t('officerExtra.kpiNewIncidents')}</div>
                  <div className="o-kpi-value">{newIncidentsCount}</div>
                  <div className="o-kpi-sub">{t('officerExtra.kpiPendingIncidents')}: {openIncidents.length}</div>
                </div>
                <div className={`o-kpi${openIncidents.length > 0 ? ' amber' : ' safe'}`}>
                  <div className="o-kpi-label">{t('officerExtra.kpiPendingIncidents')}</div>
                  <div className="o-kpi-value">{openIncidents.length}</div>
                  <div className="o-kpi-sub">{t('officer.kpiOpenIncidents')}</div>
                </div>
              </>
            )}
            {section === 'sessions' && (
              <div className={`o-kpi${openIncidents.length > 0 ? ' amber' : ' safe'}`}>
                <div className="o-kpi-label">{t('officer.kpiOpenIncidents')}</div>
                <div className="o-kpi-value">{openIncidents.length}</div>
                <div className="o-kpi-sub">{t('officerExtra.kpiNewIncidents')}: {newIncidentsCount}</div>
              </div>
            )}
            <div className="o-kpi safe">
              <div className="o-kpi-label">{t('officer.kpiResolved')}</div>
              <div className="o-kpi-value">{resolvedIncidents.length}</div>
              <div className="o-kpi-sub">{t('officer.kpiResolvedSub', { count: workers.length })}</div>
            </div>
          </section>
        )}

        {/* Missed Check-In Alert Rail */}
        {missedSessions.length > 0 && (section === 'overview' || section === 'sessions') && (
          <section
            className="alert-rail"
            role="alert"
            aria-label={t('officer.missedAlertTitle', { count: missedSessions.length })}
          >
            <div className="alert-rail-head">
              <div className="alert-rail-title">
                <AlertOctagon size={18} />
                <span>{t('officer.missedAlertTitle', { count: missedSessions.length })}</span>
              </div>
              <span className="status-pill critical">{t('officer.simEscalation')}</span>
            </div>

            {missedSessions.map((ses) => {
              const cd = formatCountdown(ses.nextCheckInAt, now);
              return (
                <div className="alert-rail-item" key={ses.id}>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--navy-950)' }}>
                      {ses.workerName}{' '}
                      <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                        ({ses.workerId})
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--critical-700)', marginTop: 2 }}>
                      {getZoneLabel(ses.zone)} · {getActivityLabel(ses.activity)} ·{' '}
                      {t('officer.overdueText')} <strong className="mono">{cd.text}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-critical btn-sm"
                    onClick={() => onAcknowledgeMissedAlert(ses.id)}
                  >
                    <UserCheck size={14} />
                    {t('officer.markContactedBtn')}
                  </button>
                </div>
              );
            })}
          </section>
        )}

        {/* Active Sessions Panel */}
        {(section === 'overview' || section === 'sessions') && (
          <section className="o-panel">
            <div className="o-panel-head">
              <div>
                <h2 className="o-panel-title">
                  {t('officer.activeSessionsTitle', { count: activeSessions.length })}
                </h2>
                <p className="o-panel-sub">{t('officer.activeSessionsSub')}</p>
              </div>
            </div>
            {activeSessions.length === 0 ? (
              <div className="o-empty">{t('officer.noActiveSessions')}</div>
            ) : (
              <div className="o-table-wrap">
                <table className="o-table">
                  <thead>
                    <tr>
                      <th>{t('officer.thSessionId')}</th>
                      <th>{t('officer.thWorker')}</th>
                      <th>{t('officer.thZoneActivity')}</th>
                      <th>{t('officer.thLastCheckIn')}</th>
                      <th>{t('officer.thNextDue')}</th>
                      <th>{t('officer.thStatus')}</th>
                      <th>{t('officer.thAction')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeSessions.map((ses) => {
                      const cd = formatCountdown(ses.nextCheckInAt, now);
                      const isMissed = ses.missedAlert || cd.overdue;
                      return (
                        <tr key={ses.id} className={isMissed ? 'row-critical' : ''}>
                          <td className="mono" style={{ fontWeight: 600 }}>
                            {ses.id}
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{ses.workerName}</div>
                            <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--slate-500)' }}>
                              {ses.workerId}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 500 }}>{getZoneLabel(ses.zone)}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                              {getActivityLabel(ses.activity)}
                            </div>
                          </td>
                          <td className="mono">{formatTime(ses.lastCheckInAt)}</td>
                          <td
                            className="mono"
                            style={{ fontWeight: 600, color: isMissed ? 'var(--critical-700)' : 'inherit' }}
                          >
                            {cd.text}
                          </td>
                          <td>
                            <span className={`status-pill ${isMissed ? 'critical' : 'safe'}`}>
                              <span className="dot" />
                              {isMissed ? t('common.overdue') : t('common.onTrack')}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => onAcknowledgeMissedAlert(ses.id)}
                            >
                              {isMissed ? t('officer.verifySafeBtn') : t('officer.resetTimerBtn')}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Check-In Records Log on Active Sessions View */}
        {section === 'sessions' && (
          <section className="o-panel">
            <div className="o-panel-head">
              <div>
                <h2 className="o-panel-title">
                  {t('checkIns.title', { count: checkInLogs.length })}
                </h2>
                <p className="o-panel-sub">{t('checkIns.sub')}</p>
              </div>
            </div>
            {checkInLogs.length === 0 ? (
              <div className="o-empty">{t('checkIns.empty')}</div>
            ) : (
              <div className="o-table-wrap">
                <table className="o-table">
                  <thead>
                    <tr>
                      <th>{t('checkIns.thTime')}</th>
                      <th>{t('checkIns.thSession')}</th>
                      <th>{t('checkIns.thWorker')}</th>
                      <th>{t('checkIns.thZone')}</th>
                      <th>{t('checkIns.thSource')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {checkInLogs.slice(0, 12).map((log) => (
                      <tr key={log.id}>
                        <td className="mono">{formatTime(log.timestamp)}</td>
                        <td className="mono" style={{ fontWeight: 600 }}>{log.sessionId}</td>
                        <td>{log.workerName}</td>
                        <td>{getZoneLabel(log.zone)}</td>
                        <td>
                          <span className={`status-pill ${log.source === 'officer' ? 'steel' : 'safe'}`}>
                            <span className="dot" />
                            {log.source === 'officer' ? t('checkIns.sourceOfficer') : t('checkIns.sourceWorker')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Overview Split: Open Incidents + Worker Roster */}
        {section === 'overview' && (
          <div className="officer-grid-2">
            <section className="o-panel">
              <div className="o-panel-head">
                <div>
                  <h2 className="o-panel-title">
                    {t('officer.openQueueTitle', { count: openIncidents.length })}
                  </h2>
                  <p className="o-panel-sub">{t('officer.openQueueSub')}</p>
                </div>
              </div>
              {openIncidents.length === 0 ? (
                <div className="o-empty">{t('officer.openQueueEmpty')}</div>
              ) : (
                <div className="incident-card-list">
                  {openIncidents.map((inc) => {
                    const st = renderStatusPill(inc.status);
                    const sev = renderSeverityPill(inc);
                    return (
                      <article
                        key={inc.id}
                        className={`incident-row-card${
                          inc.type === 'sos' || inc.severity === 'critical' ? ' is-critical' : ''
                        }`}
                      >
                        <div className="incident-row-top">
                          <div>
                            <div className="incident-row-title">
                              <span className="mono" style={{ marginRight: 8, color: 'var(--slate-500)' }}>
                                {inc.id}
                              </span>
                              {getCategoryLabel(
                                inc.type === 'sos' ? 'sos' : inc.category,
                                inc.categoryLabel
                              )}
                            </div>
                            <div className="incident-row-meta" style={{ marginTop: 4 }}>
                              <span>
                                <MapPin size={12} style={{ verticalAlign: '-2px', marginRight: 3 }} />
                                {getIncidentField(inc, 'location')}
                              </span>
                              <span>
                                {inc.workerName} ({inc.workerId})
                              </span>
                              <span>
                                <Clock size={12} style={{ verticalAlign: '-2px', marginRight: 3 }} />
                                {formatRelativeLocalized(inc.createdAt, now)}
                              </span>
                            </div>
                          </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <span className={`status-pill ${sev.cls}`}>{sev.label}</span>
                            <span className={`status-pill ${st.cls}`}>
                              <span className="dot" />
                              {st.label}
                            </span>
                            {inc.syncStatus === 'pending_sync' && (
                              <span className="status-pill active-amber">
                                {t('network.pendingBadge')}
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="incident-row-desc">{getIncidentField(inc, 'description')}</p>

                        {getIncidentField(inc, 'note') && (
                          <div className="incident-note-box">
                            <strong>{t('emergency.officerNotePrefix')}</strong>{' '}
                            {getIncidentField(inc, 'note')}
                          </div>
                        )}

                        <div className="incident-actions-bar">
                          <input
                            type="text"
                            className="input"
                            style={{ minHeight: 36, padding: '6px 10px', fontSize: '0.82rem', flex: 1, minWidth: 180 }}
                            placeholder={t('officer.notePlaceholderShort')}
                            value={noteDrafts[inc.id] || ''}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({ ...prev, [inc.id]: e.target.value }))
                            }
                          />
                          {inc.status === 'open' && (
                            <button
                              type="button"
                              className="btn btn-steel btn-sm"
                              onClick={() => handleStatusChange(inc.id, 'acknowledged')}
                            >
                              {t('officer.acknowledgeBtn')}
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleStatusChange(inc.id, 'resolved')}
                          >
                            <CheckCircle2 size={14} />
                            {t('officer.markResolvedBtn')}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="o-panel">
              <div className="o-panel-head">
                <div>
                  <h2 className="o-panel-title">
                    {t('officer.workerStatusTitle', { count: workers.length })}
                  </h2>
                  <p className="o-panel-sub">{t('officer.workerStatusSub')}</p>
                </div>
              </div>
              <div className="o-table-wrap">
                <table className="o-table">
                  <thead>
                    <tr>
                      <th>{t('officer.thWorker')}</th>
                      <th>{t('officer.thAssignedZone')}</th>
                      <th>{t('officer.thStatus')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workers.map((w) => {
                      const ws = renderWorkerStatus(w);
                      return (
                        <tr key={w.id} className={ws.cls === 'critical' ? 'row-critical' : ''}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{w.name}</div>
                            <div className="mono" style={{ fontSize: '0.73rem', color: 'var(--slate-500)' }}>
                              {w.id} · {getTradeLabel(w.trade)}
                            </div>
                          </td>
                          <td style={{ fontSize: '0.82rem' }}>
                            {getZoneLabel(w.zone).split('—')[0].trim()}
                          </td>
                          <td>
                            <span className={`status-pill ${ws.cls}`}>
                              <span className="dot" />
                              {ws.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* Dedicated Incidents Queue Section */}
        {section === 'incidents' && (
          <section className="o-panel">
            <div className="o-panel-head">
              <div>
                <h2 className="o-panel-title">
                  {t('officer.fullQueueTitle', { count: filteredQueue.length })}
                </h2>
                <p className="o-panel-sub">{t('officer.fullQueueSub')}</p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <select
                  aria-label={t('officerExtra.categoryFilterLabel')}
                  className="select"
                  style={{ minHeight: 34, padding: '4px 10px', fontSize: '0.8rem', width: 'auto' }}
                  value={queueCategoryFilter}
                  onChange={(e) => setQueueCategoryFilter(e.target.value)}
                >
                  <option value="all">{t('officerExtra.allCategories')}</option>
                  {HAZARD_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {getCategoryLabel(c.id, c.label)}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={t('officerExtra.statusFilterLabel')}
                  className="select"
                  style={{ minHeight: 34, padding: '4px 10px', fontSize: '0.8rem', width: 'auto' }}
                  value={queueStatusFilter}
                  onChange={(e) => setQueueStatusFilter(e.target.value)}
                >
                  <option value="all">{t('common.all')}</option>
                  <option value="open">{t('common.open')}</option>
                  <option value="acknowledged">{t('common.acknowledged')}</option>
                </select>
              </div>
            </div>
            {filteredQueue.length === 0 ? (
              <div className="o-empty">
                <ShieldCheck size={28} color="var(--safe-600)" style={{ marginBottom: 8 }} />
                <div>{t('officer.fullQueueEmpty')}</div>
              </div>
            ) : (
              <div className="incident-card-list">
                {filteredQueue.map((inc) => {
                  const st = renderStatusPill(inc.status);
                  const sev = renderSeverityPill(inc);
                  const isExpanded = expandedIncidentId === inc.id;
                  return (
                    <article
                      key={inc.id}
                      className={`incident-row-card${
                        inc.type === 'sos' || inc.severity === 'critical' ? ' is-critical' : ''
                      }`}
                    >
                      <div className="incident-row-top">
                        <div>
                          <div className="incident-row-title">
                            <span className="mono" style={{ marginRight: 8, color: 'var(--slate-500)' }}>
                              {inc.id}
                            </span>
                            {getCategoryLabel(
                              inc.type === 'sos' ? 'sos' : inc.category,
                              inc.categoryLabel
                            )}
                          </div>
                          <div className="incident-row-meta" style={{ marginTop: 4 }}>
                            <span>{getIncidentField(inc, 'location')}</span>
                            <span>
                              {t('officer.reportedBy', { name: inc.workerName, id: inc.workerId })}
                            </span>
                            <span>{formatDateTime(inc.createdAt)}</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                          <span className={`status-pill ${sev.cls}`}>{sev.label}</span>
                          <span className={`status-pill ${st.cls}`}>
                            <span className="dot" />
                            {st.label}
                          </span>
                          {inc.syncStatus === 'pending_sync' && (
                            <span className="status-pill active-amber">{t('network.pendingBadge')}</span>
                          )}
                          {inc.syncStatus === 'synced_server' && (
                            <span className="status-pill safe">{t('officerExtra.syncedServerBadge')}</span>
                          )}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ minHeight: 30, padding: '2px 10px', fontSize: '0.74rem' }}
                            onClick={() => setExpandedIncidentId(isExpanded ? null : inc.id)}
                          >
                            {isExpanded ? t('officerExtra.hideDetailsBtn') : t('officerExtra.viewDetailsBtn')}
                          </button>
                        </div>
                      </div>
                      <p className="incident-row-desc">{getIncidentField(inc, 'description')}</p>
                      {isExpanded && (
                        <div className="incident-note-box" style={{ display: 'grid', gap: 6 }}>
                          <div>
                            <strong>{t('officerExtra.reportedAtLabel')}:</strong>{' '}
                            {formatDateTime(inc.createdAt)}
                          </div>
                          <div>
                            {inc.syncStatus === 'pending_sync'
                              ? t('officerExtra.deliveryPending')
                              : inc.syncStatus === 'synced_server'
                              ? t('officerExtra.deliverySynced')
                              : t('officerExtra.deliveryLocalOnly')}
                          </div>
                          {getIncidentField(inc, 'note') && (
                            <div>
                              <strong>{t('officerExtra.actionTakenLabel')}:</strong>{' '}
                              {getIncidentField(inc, 'note')}
                            </div>
                          )}
                        </div>
                      )}
                      <div className="incident-actions-bar">
                        <select
                          aria-label={t('officerExtra.assignOfficerLabel')}
                          className="select"
                          style={{ minHeight: 36, padding: '4px 10px', fontSize: '0.8rem', width: 'auto' }}
                          value={inc.assignedOfficer || ''}
                          onChange={(e) => onAssignOfficer?.(inc.id, e.target.value)}
                        >
                          <option value="">{t('officerExtra.unassigned')}</option>
                          {SUPERVISORS.map((sup) => (
                            <option key={sup.id} value={sup.name}>
                              {sup.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          className="input"
                          style={{ minHeight: 36, padding: '6px 12px', fontSize: '0.84rem', flex: 1, minWidth: 200 }}
                          placeholder={t('officerExtra.actionTakenPh')}
                          value={noteDrafts[inc.id] || ''}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [inc.id]: e.target.value }))
                          }
                        />
                        {inc.status === 'open' && (
                          <button
                            type="button"
                            className="btn btn-steel btn-sm"
                            onClick={() => handleStatusChange(inc.id, 'acknowledged')}
                          >
                            {t('officer.acknowledgeBtn')}
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleStatusChange(inc.id, 'resolved')}
                        >
                          <CheckCircle2 size={14} />
                          {t('officer.resolveBtn')}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Dedicated Mining Operations Section */}
        {section === 'mining' && (
          <MiningOperations
            miningZones={miningZones}
            machineryReports={machineryReports}
            excavationHazards={excavationHazards}
            now={now}
            onToggleZoneRestriction={onToggleZoneRestriction}
            onUpdateMachineryStatus={onUpdateMachineryStatus}
            onUpdateExcavationStatus={onUpdateExcavationStatus}
          />
        )}

        {/* Dedicated ECHO Activity Logs Section */}
        {section === 'echologs' && (
          <EchoActivityLogs logs={echoActivityLogs} />
        )}

        {/* Dedicated Notifications Section */}
        {section === 'notifications' && (
          <OfficerNotifications
            alerts={alerts}
            acknowledgedAlerts={acknowledgedAlerts}
            onAcknowledgeAlert={onAcknowledgeAlert}
            onAcknowledgeAll={onAcknowledgeAllAlerts}
          />
        )}

        {/* Dedicated Workers Roster */}
        {section === 'workers' && (
          <section className="o-panel">
            <div className="o-panel-head">
              <div>
                <h2 className="o-panel-title">
                  {t('officer.rosterTitle', { count: workers.length })}
                </h2>
                <p className="o-panel-sub">{t('officer.rosterSub')}</p>
              </div>
            </div>
            <div className="o-table-wrap">
              <table className="o-table">
                <thead>
                  <tr>
                    <th>{t('officer.thId')}</th>
                    <th>{t('officer.thWorker')}</th>
                    <th>{t('officer.thTrade')}</th>
                    <th>{t('officer.thAssignedZone')}</th>
                    <th>{t('officer.thLanguage')}</th>
                    <th>{t('officer.thLastCheckIn')}</th>
                    <th>{t('officer.thStatus')}</th>
                  </tr>
                </thead>
                <tbody>
                  {workers.map((w) => {
                    const ws = renderWorkerStatus(w);
                    const ses = sessions.find((s) => s.workerId === w.id);
                    return (
                      <tr key={w.id} className={ws.cls === 'critical' ? 'row-critical' : ''}>
                        <td className="mono" style={{ fontWeight: 600 }}>{w.id}</td>
                        <td style={{ fontWeight: 600 }}>{w.name}</td>
                        <td>{getTradeLabel(w.trade)}</td>
                        <td>{getZoneLabel(ses ? ses.zone : w.zone)}</td>
                        <td>{getWorkerLanguageLabel(w.language)}</td>
                        <td className="mono">
                          {formatRelativeLocalized(ses ? ses.lastCheckInAt : w.lastCheckIn, now)}
                        </td>
                        <td>
                          <span className={`status-pill ${ws.cls}`}>
                            <span className="dot" />
                            {ws.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Historical Reports */}
        {section === 'history' && (
          <section className="o-panel">
            <div className="o-panel-head">
              <div>
                <h2 className="o-panel-title">
                  {t('officer.historyTitle', { count: filteredHistory.length })}
                </h2>
                <p className="o-panel-sub">{t('officer.historySub')}</p>
              </div>
              <div className="o-filter-bar" role="group" aria-label={t('officer.filterAria')}>
                {[
                  { id: 'all', label: t('common.all') },
                  { id: 'open', label: t('common.open') },
                  { id: 'acknowledged', label: t('common.acknowledged') },
                  { id: 'resolved', label: t('common.resolved') },
                  { id: 'sos', label: t('common.sosOnly') },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`o-filter-btn${historyFilter === f.id ? ' active' : ''}`}
                    onClick={() => setHistoryFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredHistory.length === 0 ? (
              <div className="o-empty">{t('officer.historyEmpty')}</div>
            ) : (
              <div className="o-table-wrap">
                <table className="o-table">
                  <thead>
                    <tr>
                      <th>{t('officer.thId')}</th>
                      <th>{t('officer.thTypeCategory')}</th>
                      <th>{t('officer.thWorker')}</th>
                      <th>{t('officer.thLocation')}</th>
                      <th>{t('officer.thTimestamp')}</th>
                      <th>{t('officer.thSeverity')}</th>
                      <th>{t('officer.thStatus')}</th>
                      <th>{t('officer.thOfficerNote')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHistory.map((inc) => {
                      const st = renderStatusPill(inc.status);
                      const sev = renderSeverityPill(inc);
                      return (
                        <tr
                          key={inc.id}
                          className={
                            inc.type === 'sos' && inc.status !== 'resolved' ? 'row-critical' : ''
                          }
                        >
                          <td className="mono" style={{ fontWeight: 600 }}>{inc.id}</td>
                          <td style={{ fontWeight: 600 }}>
                            {getCategoryLabel(
                              inc.type === 'sos' ? 'sos' : inc.category,
                              inc.categoryLabel
                            )}
                          </td>
                          <td>
                            {inc.workerName}
                            <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--slate-500)' }}>
                              {inc.workerId}
                            </div>
                          </td>
                          <td>{getIncidentField(inc, 'location')}</td>
                          <td className="mono" style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                            {formatDateTime(inc.createdAt)}
                          </td>
                          <td>
                            <span className={`status-pill ${sev.cls}`}>{sev.label}</span>
                          </td>
                          <td>
                            <span className={`status-pill ${st.cls}`}>
                              <span className="dot" />
                              {st.label}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: 260 }}>
                            {getIncidentField(inc, 'note') || t('common.none')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
