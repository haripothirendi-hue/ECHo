import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Send,
  PhoneOff,
  Mic,
  MicOff,
} from 'lucide-react';
import { HAZARD_CATEGORIES, WORK_ZONES } from '../../data/seedData';
import { PrototypeBanner } from '../PrototypeBanner';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  getSpeechRecognitionCtor,
  isSpeechRecognitionSupported,
  requestMicrophoneAccess,
} from '../../utils/speech';

export function EmergencyAssistance({
  worker,
  incidents,
  prefill,
  now,
  isOffline,
  onClearPrefill,
  onTriggerSOS,
  onSubmitHazard,
}) {
  const {
    t,
    formatRelativeLocalized,
    getZoneLabel,
    getCategoryLabel,
    getStatusLabel,
    getHazardGuidance,
  } = useLanguage();

  const [confirmingSOS, setConfirmingSOS] = useState(false);
  const [sosNote, setSosNote] = useState('');
  const [sosLocation, setSosLocation] = useState(worker.assignedZone);
  const [lastSosId, setLastSosId] = useState(null);

  const [category, setCategory] = useState('electrical');
  const [severity, setSeverity] = useState('high');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [submittedIncident, setSubmittedIncident] = useState(null);
  const [isDictating, setIsDictating] = useState(false);
  const [dictateNote, setDictateNote] = useState('');
  const dictateRef = useRef(null);
  const { language } = useLanguage();

  useEffect(() => {
    return () => {
      try {
        dictateRef.current?.abort();
      } catch {
        // ignore
      }
    };
  }, []);

  const handleToggleDictate = async () => {
    if (isDictating && dictateRef.current) {
      try {
        dictateRef.current.stop();
      } catch {
        // ignore
      }
      setIsDictating(false);
      return;
    }
    if (!isSpeechRecognitionSupported() || isOffline) {
      setDictateNote(t('hazardVoice.dictateError'));
      return;
    }
    const perm = await requestMicrophoneAccess();
    if (!perm.ok) {
      setDictateNote(t('hazardVoice.dictateError'));
      return;
    }
    setDictateNote('');
    const Ctor = getSpeechRecognitionCtor();
    const rec = new Ctor();
    rec.lang = language === 'te' ? 'te-IN' : 'en-IN';
    rec.interimResults = false;
    rec.onstart = () => setIsDictating(true);
    rec.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || '';
      if (spoken) {
        setDescription((prev) => (prev ? `${prev} ${spoken}` : spoken));
        setErrors((prev) => ({ ...prev, description: undefined }));
      }
    };
    rec.onerror = () => {
      setIsDictating(false);
      setDictateNote(t('hazardVoice.dictateError'));
    };
    rec.onend = () => {
      setIsDictating(false);
      dictateRef.current = null;
    };
    dictateRef.current = rec;
    try {
      rec.start();
    } catch {
      setIsDictating(false);
      setDictateNote(t('hazardVoice.dictateError'));
    }
  };

  useEffect(() => {
    if (prefill) {
      if (prefill.category && HAZARD_CATEGORIES.some((c) => c.id === prefill.category)) {
        setCategory(prefill.category);
      }
      if (prefill.description) {
        setDescription(prefill.description);
      }
      setLocation((prev) => prev || worker.assignedZone);
      onClearPrefill?.();
    }
  }, [prefill, onClearPrefill, worker.assignedZone]);

  const activeGuidance = getHazardGuidance(category);
  const workerIncidents = incidents.filter((i) => i.workerId === worker.id);

  const handleConfirmSOS = () => {
    const id = onTriggerSOS({
      location: sosLocation.trim() || worker.assignedZone,
      description: sosNote.trim() || t('emergency.sosDefaultDesc'),
    });
    setLastSosId(id);
    setConfirmingSOS(false);
    setSosNote('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!category) nextErrors.category = 'errCategory';
    if (!location.trim() || location.trim().length < 3) {
      nextErrors.location = 'errLocation';
    }
    if (!description.trim() || description.trim().length < 10) {
      nextErrors.description = 'errDescription';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const categoryMeta = HAZARD_CATEGORIES.find((c) => c.id === category);
    const created = onSubmitHazard({
      category,
      categoryLabel: categoryMeta ? categoryMeta.label : 'Workplace Hazard',
      severity,
      location: location.trim(),
      description: description.trim(),
    });

    setSubmittedIncident(created);
    setLocation('');
    setDescription('');
    setErrors({});
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow" style={{ color: 'var(--critical-700)' }}>
            <AlertTriangle size={13} />
            {t('emergency.eyebrow')}
          </div>
          <h1 className="page-title">{t('emergency.title')}</h1>
          <p className="page-desc">{t('emergency.desc')}</p>
        </div>
      </div>

      <div style={{ marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {isOffline && (
          <PrototypeBanner tone="amber" title={t('network.offlineBannerTitle')}>
            {t('network.offlineBannerBody')}
          </PrototypeBanner>
        )}
        <PrototypeBanner tone="steel" title={t('emergency.bannerTitle')}>
          {t('emergency.bannerBody')}
        </PrototypeBanner>
      </div>

      <div className="emergency-grid">
        {/* SOS Panel */}
        <section className={`sos-panel${confirmingSOS || lastSosId ? ' active' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <h2 className="w-card-title" style={{ color: 'var(--critical-700)' }}>
              {t('emergency.sosTitle')}
            </h2>
            <span className="status-pill critical">
              <PhoneOff size={12} />
              {t('emergency.sosBadge')}
            </span>
          </div>
          <p className="w-card-subtitle" style={{ marginTop: 4 }}>
            {t('emergency.sosSub')}
          </p>

          <div className="sos-trigger-wrap">
            <button
              type="button"
              className="sos-button"
              onClick={() => setConfirmingSOS(true)}
              aria-label={t('emergency.sosAria')}
            >
              <ShieldAlert size={42} />
              <span className="sos-button-label">{t('emergency.sosBtn')}</span>
              <span className="sos-button-sub">{t('emergency.sosBtnSub')}</span>
            </button>

            {confirmingSOS && (
              <div className="sos-confirm-box" role="alertdialog" aria-label={t('emergency.sosConfirmTitle')}>
                <h3 style={{ fontSize: '0.96rem', color: 'var(--critical-700)', marginBottom: 8 }}>
                  {t('emergency.sosConfirmTitle')}
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--navy-800)', marginBottom: 12 }}>
                  {t('emergency.sosConfirmBody')}
                </p>

                <div className="form-stack" style={{ gap: 10 }}>
                  <div className="field">
                    <label htmlFor="sos-loc">{t('emergency.sosLocationLabel')}</label>
                    <input
                      id="sos-loc"
                      className="input"
                      value={sosLocation}
                      onChange={(e) => setSosLocation(e.target.value)}
                      placeholder={t('emergency.sosLocationPh')}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="sos-note">{t('emergency.sosNoteLabel')}</label>
                    <input
                      id="sos-note"
                      className="input"
                      value={sosNote}
                      onChange={(e) => setSosNote(e.target.value)}
                      placeholder={t('emergency.sosNotePh')}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-critical"
                      style={{ flex: 1 }}
                      onClick={handleConfirmSOS}
                    >
                      {t('emergency.sosLogBtn')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setConfirmingSOS(false)}
                    >
                      {t('common.cancel')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {lastSosId && !confirmingSOS && (
              <div
                style={{
                  marginTop: 16,
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: 'var(--white)',
                  border: '1px solid var(--critical-500)',
                  fontSize: '0.84rem',
                  color: 'var(--critical-700)',
                  width: '100%',
                  textAlign: 'left',
                }}
              >
                {t('emergency.sosLogged', { id: lastSosId })}
              </div>
            )}
          </div>
        </section>

        {/* Hazard Reporting Form */}
        <section className="w-card">
          <div className="w-card-header">
            <div>
              <h2 className="w-card-title">{t('emergency.reportTitle')}</h2>
              <p className="w-card-subtitle">{t('emergency.reportSub')}</p>
            </div>
          </div>

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="haz-category">
                  {t('emergency.categoryLabel')} <span className="req">*</span>
                </label>
                <select
                  id="haz-category"
                  className={`select${errors.category ? ' has-error' : ''}`}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {HAZARD_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {getCategoryLabel(c.id, c.label)}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <span className="field-error">{t(`emergency.${errors.category}`)}</span>
                )}
              </div>

              <div className="field">
                <label htmlFor="haz-severity">{t('emergency.severityLabel')}</label>
                <select
                  id="haz-severity"
                  className="select"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                >
                  <option value="low">{t('severity.lowOption')}</option>
                  <option value="medium">{t('severity.mediumOption')}</option>
                  <option value="high">{t('severity.highOption')}</option>
                  <option value="critical">{t('severity.criticalOption')}</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="haz-location">
                {t('emergency.locationLabel')} <span className="req">*</span>
              </label>
              <input
                id="haz-location"
                type="text"
                list="zone-suggestions"
                className={`input${errors.location ? ' has-error' : ''}`}
                placeholder={t('emergency.locationPh')}
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  if (errors.location) setErrors((prev) => ({ ...prev, location: undefined }));
                }}
              />
              <datalist id="zone-suggestions">
                {WORK_ZONES.map((z) => (
                  <option key={z} value={z} label={getZoneLabel(z)} />
                ))}
              </datalist>
              {errors.location && (
                <span className="field-error">{t(`emergency.${errors.location}`)}</span>
              )}
            </div>

            <div className="field">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <label htmlFor="haz-description">
                  {t('emergency.descriptionLabel')} <span className="req">*</span>
                </label>
                <button
                  type="button"
                  className={`btn btn-sm ${isDictating ? 'btn-critical' : 'btn-secondary'}`}
                  onClick={handleToggleDictate}
                  style={{ minHeight: 30, padding: '4px 10px', fontSize: '0.75rem' }}
                >
                  {isDictating ? <MicOff size={13} /> : <Mic size={13} />}
                  {isDictating ? t('hazardVoice.stopDictateBtn') : t('hazardVoice.dictateBtn')}
                </button>
              </div>
              {isDictating && (
                <span className="field-hint" style={{ color: 'var(--amber-700)', fontWeight: 600 }}>
                  {t('hazardVoice.dictatingNote')}
                </span>
              )}
              {dictateNote && (
                <span className="field-hint" style={{ color: 'var(--amber-700)' }}>
                  {dictateNote}
                </span>
              )}
              <textarea
                id="haz-description"
                className={`textarea${errors.description ? ' has-error' : ''}`}
                placeholder={t('emergency.descriptionPh')}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }}
              />
              {errors.description && (
                <span className="field-error">{t(`emergency.${errors.description}`)}</span>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg">
              <Send size={17} />
              {t('emergency.submitBtn')}
            </button>
          </form>

          {submittedIncident && (
            <div
              style={{
                marginTop: 16,
                padding: '14px 16px',
                borderRadius: 10,
                background: 'var(--safe-50)',
                border: '1px solid var(--safe-100)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                color: 'var(--safe-700)',
                fontSize: '0.88rem',
              }}
              role="status"
            >
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                {t('emergency.savedSuccess', { id: submittedIncident.id })}
                <div style={{ marginTop: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                  {submittedIncident.syncStatus === 'pending_sync'
                    ? t('network.offlineSavedNote')
                    : t('network.localOnlyNote')}
                </div>
              </div>
            </div>
          )}

          {/* Immediate Safe Guidance */}
          <div className="guidance-callout" aria-live="polite">
            <h4>
              <AlertTriangle size={16} />
              {activeGuidance.title}
            </h4>
            <ul>
              {activeGuidance.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Saved Reports by Worker */}
      {workerIncidents.length > 0 && (
        <section className="w-card" style={{ marginTop: 20 }}>
          <div className="w-card-header">
            <div>
              <h2 className="w-card-title">
                {t('emergency.yourReportsTitle', { count: workerIncidents.length })}
              </h2>
              <p className="w-card-subtitle">{t('emergency.yourReportsSub')}</p>
            </div>
          </div>
          <div className="activity-list">
            {workerIncidents.map((inc) => (
              <div className="activity-item" key={inc.id}>
                <div>
                  <div className="activity-item-title">
                    <span className="mono" style={{ marginRight: 8, color: 'var(--text-muted)' }}>
                      {inc.id}
                    </span>
                    {inc.type === 'sos' ? `${t('common.sosAlert')} — ` : ''}
                    {getCategoryLabel(inc.type === 'sos' ? 'sos' : inc.category, inc.categoryLabel)}
                  </div>
                  <div className="activity-item-meta">
                    {getZoneLabel(inc.location)} · {formatRelativeLocalized(inc.createdAt, now)}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {inc.description}
                  </div>
                  {inc.officerNote && (
                    <div
                      style={{
                        marginTop: 6,
                        fontSize: '0.78rem',
                        color: 'var(--steel-700)',
                        fontWeight: 500,
                      }}
                    >
                      {t('emergency.officerNotePrefix')} {inc.officerNote}
                    </div>
                  )}
                  <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span
                      className={`status-pill ${
                        inc.syncStatus === 'pending_sync' ? 'active-amber' : 'neutral'
                      }`}
                    >
                      <span className="dot" />
                      {inc.syncStatus === 'pending_sync'
                        ? t('network.pendingBadge')
                        : t('network.storedLocalBadge')}
                    </span>
                  </div>
                </div>
                <span
                  className={`status-pill ${
                    inc.status === 'resolved'
                      ? 'safe'
                      : inc.type === 'sos' || inc.severity === 'critical'
                      ? 'critical'
                      : inc.status === 'acknowledged'
                      ? 'steel'
                      : 'active-amber'
                  }`}
                >
                  <span className="dot" />
                  {getStatusLabel(inc.status)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
