import React, { useState } from 'react';
import {
  ShieldCheck,
  Play,
  Square,
  CheckCircle2,
  AlertOctagon,
  Clock,
  MapPin,
  Wrench,
} from 'lucide-react';
import {
  WORK_ZONES,
  HIGH_RISK_ACTIVITIES,
  SESSION_DURATIONS,
  SUPERVISORS,
} from '../../data/seedData';
import { PrototypeBanner } from '../PrototypeBanner';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatCountdown, formatTime } from '../../utils/format';

export function SafetySession({
  activeSession,
  checkInLogs = [],
  now,
  onStartSession,
  onCheckIn,
  onEndSession,
  onSimulateMissedCheckIn,
}) {
  const { t, getZoneLabel, getActivityLabel, getDurationLabel } = useLanguage();
  const [zone, setZone] = useState(WORK_ZONES[1]);
  const [activity, setActivity] = useState(HIGH_RISK_ACTIVITIES[0]);
  const [supervisor, setSupervisor] = useState(SUPERVISORS[0].name);
  const [durationMin, setDurationMin] = useState(SESSION_DURATIONS[1].minutes);
  const [customMinutes, setCustomMinutes] = useState('');
  const [formError, setFormError] = useState('');

  const selectedDuration =
    SESSION_DURATIONS.find((d) => d.minutes === durationMin) || SESSION_DURATIONS[1];

  const handleStart = (e) => {
    e.preventDefault();
    if (!zone || !activity) {
      setFormError(t('session.formError'));
      return;
    }
    const customNum = customMinutes.trim() ? Number(customMinutes) : null;
    if (customNum !== null && (!Number.isFinite(customNum) || customNum < 10 || customNum > 480)) {
      setFormError(t('sessionExtra.customDurationHint'));
      return;
    }
    const finalDuration = customNum || selectedDuration.minutes;
    const finalInterval = customNum
      ? Math.max(5, Math.min(30, Math.round(customNum / 4)))
      : selectedDuration.checkInEveryMin;

    setFormError('');
    onStartSession({
      zone,
      activity,
      supervisor,
      durationMin: finalDuration,
      checkInEveryMin: finalInterval,
    });
  };

  const countdown = activeSession ? formatCountdown(activeSession.nextCheckInAt, now) : null;
  const isOverdue = Boolean(activeSession && (activeSession.missedAlert || countdown?.overdue));
  const checkInSpanMs = activeSession ? activeSession.checkInEveryMin * 60 * 1000 : 1;
  const elapsedMs = activeSession ? now - activeSession.lastCheckInAt : 0;
  const progressPct = activeSession
    ? Math.min(100, Math.max(4, (elapsedMs / checkInSpanMs) * 100))
    : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <ShieldCheck size={13} />
            {t('session.eyebrow')}
          </div>
          <h1 className="page-title">{t('session.title')}</h1>
          <p className="page-desc">{t('session.desc')}</p>
        </div>
        <span
          className={`status-pill ${
            activeSession ? (isOverdue ? 'critical' : 'active-amber') : 'neutral'
          }`}
        >
          <span className="dot" />
          {activeSession
            ? isOverdue
              ? t('session.statusOverdue')
              : t('session.statusActive')
            : t('session.statusNone')}
        </span>
      </div>

      <div style={{ marginBottom: 20 }}>
        <PrototypeBanner tone="amber" title={t('session.simBannerTitle')}>
          {t('session.simBannerBody')}
        </PrototypeBanner>
      </div>

      <div className="session-grid">
        {/* Active Session Display OR Setup Form */}
        {activeSession ? (
          <section className={`session-live-card${isOverdue ? ' overdue' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div className="hero-status-label">
                  {t('session.activeLabel', { id: activeSession.id })}
                </div>
                <h2 style={{ color: 'var(--sand-50)', marginTop: 4, fontSize: '1.35rem' }}>
                  {getActivityLabel(activeSession.activity)}
                </h2>
              </div>
              <span className={`status-pill ${isOverdue ? 'critical' : 'safe'}`}>
                <span className="dot" />
                {isOverdue ? t('session.checkInOverdue') : t('session.monitoringActive')}
              </span>
            </div>

            <div className="session-timer-box">
              <div style={{ flex: 1, minWidth: 200 }}>
                <div className="session-timer-label">
                  {isOverdue ? t('session.overdueSince') : t('session.timeUntilNext')}
                </div>
                <div className={`session-countdown${isOverdue ? ' overdue' : ''}`}>
                  {countdown?.text}
                </div>
                <div className="session-progress-track">
                  <div
                    className={`session-progress-fill${isOverdue ? ' overdue' : ''}`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                className="btn btn-orange btn-lg"
                onClick={onCheckIn}
              >
                <CheckCircle2 size={20} />
                {t('session.checkInNow')}
              </button>
            </div>

            <div className="session-meta-grid">
              <div className="session-meta-cell">
                <span>{t('session.workZone')}</span>
                <strong>{getZoneLabel(activeSession.zone)}</strong>
              </div>
              <div className="session-meta-cell">
                <span>{t('session.plannedDuration')}</span>
                <strong>
                  {t('session.durationSummary', {
                    duration: activeSession.durationMin,
                    every: activeSession.checkInEveryMin,
                  })}
                </strong>
              </div>
              <div className="session-meta-cell">
                <span>{t('session.startedAt')}</span>
                <strong className="mono">{formatTime(activeSession.startedAt)}</strong>
              </div>
              <div className="session-meta-cell">
                <span>{t('session.nextDue')}</span>
                <strong className="mono">{formatTime(activeSession.nextCheckInAt)}</strong>
              </div>
              {activeSession.supervisor && (
                <div className="session-meta-cell" style={{ gridColumn: '1 / -1' }}>
                  <span>{t('sessionExtra.supervisorLabel')}</span>
                  <strong>{activeSession.supervisor}</strong>
                </div>
              )}
            </div>

            <div className="session-controls">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onSimulateMissedCheckIn}
              >
                <AlertOctagon size={16} />
                {t('session.simMissedBtn')}
              </button>
              <button
                type="button"
                className="btn btn-critical"
                onClick={onEndSession}
              >
                <Square size={15} />
                {t('session.endBtn')}
              </button>
            </div>
          </section>
        ) : (
          <form className="w-card form-stack" onSubmit={handleStart} noValidate>
            <div>
              <h2 className="w-card-title">{t('session.configTitle')}</h2>
              <p className="w-card-subtitle">{t('session.configSub')}</p>
            </div>

            <div className="field">
              <label htmlFor="session-zone">
                {t('session.zoneLabel')} <span className="req">*</span>
              </label>
              <select
                id="session-zone"
                className="select"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
              >
                {WORK_ZONES.map((z) => (
                  <option key={z} value={z}>
                    {getZoneLabel(z)}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="session-activity">
                {t('session.activityLabel')} <span className="req">*</span>
              </label>
              <select
                id="session-activity"
                className="select"
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
              >
                {HIGH_RISK_ACTIVITIES.map((act) => (
                  <option key={act} value={act}>
                    {getActivityLabel(act)}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>{t('session.durationLabel')}</label>
              <div className="option-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                {SESSION_DURATIONS.map((opt) => (
                  <button
                    key={opt.minutes}
                    type="button"
                    className={`option-pill${durationMin === opt.minutes ? ' selected' : ''}`}
                    onClick={() => setDurationMin(opt.minutes)}
                  >
                    <div>{getDurationLabel(opt.minutes)}</div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 500, opacity: 0.78, marginTop: 2 }}>
                      {t('common.everyShort', { count: opt.checkInEveryMin })}
                    </div>
                  </button>
                ))}
              </div>
              <span className="field-hint">
                {t('session.durationHint', { every: selectedDuration.checkInEveryMin })}
              </span>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="session-supervisor">{t('sessionExtra.supervisorLabel')}</label>
                <select
                  id="session-supervisor"
                  className="select"
                  value={supervisor}
                  onChange={(e) => setSupervisor(e.target.value)}
                >
                  {SUPERVISORS.map((sup) => (
                    <option key={sup.id} value={sup.name}>
                      {sup.name} ({sup.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="session-custom-min">{t('sessionExtra.customDurationLabel')}</label>
                <input
                  id="session-custom-min"
                  type="number"
                  min={10}
                  max={480}
                  className="input mono"
                  placeholder="e.g., 90"
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                />
                <span className="field-hint">{t('sessionExtra.customDurationHint')}</span>
              </div>
            </div>

            {formError && <div className="field-error">{formError}</div>}

            <button type="submit" className="btn btn-primary btn-lg">
              <Play size={18} />
              {t('session.startBtn')}
            </button>
          </form>
        )}

        {/* Right Guidance Card */}
        <aside className="w-card form-stack">
          <div>
            <h2 className="w-card-title">{t('session.beforeTitle')}</h2>
            <p className="w-card-subtitle">{t('session.beforeSub')}</p>
          </div>

          <div className="info-item-card">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <MapPin size={15} color="var(--amber-600)" />
              {t('session.tip1Title')}
            </h4>
            <p>{t('session.tip1Body')}</p>
          </div>

          <div className="info-item-card">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Wrench size={15} color="var(--steel-600)" />
              {t('session.tip2Title')}
            </h4>
            <p>{t('session.tip2Body')}</p>
          </div>

          <div className="info-item-card">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Clock size={15} color="var(--navy-700)" />
              {t('session.tip3Title')}
            </h4>
            <p>{t('session.tip3Body')}</p>
          </div>
        </aside>
      </div>

      {/* Persisted Check-In Records */}
      <section className="w-card" style={{ marginTop: 20 }}>
        <div className="w-card-header">
          <div>
            <h2 className="w-card-title">{t('checkIns.title', { count: checkInLogs.length })}</h2>
            <p className="w-card-subtitle">{t('checkIns.sub')}</p>
          </div>
        </div>
        {checkInLogs.length === 0 ? (
          <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            {t('checkIns.empty')}
          </div>
        ) : (
          <div className="activity-list">
            {checkInLogs.slice(0, 6).map((log) => (
              <div className="activity-item" key={log.id}>
                <div>
                  <div className="activity-item-title">
                    {log.workerName} <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>({log.sessionId})</span>
                  </div>
                  <div className="activity-item-meta">
                    {getZoneLabel(log.zone)} · {formatTime(log.timestamp)}
                  </div>
                </div>
                <span className={`status-pill ${log.source === 'officer' ? 'steel' : 'safe'}`}>
                  <span className="dot" />
                  {log.source === 'officer' ? t('checkIns.sourceOfficer') : t('checkIns.sourceWorker')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
