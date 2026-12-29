import React from 'react';
import {
  Mic,
  ShieldCheck,
  AlertTriangle,
  LifeBuoy,
  ArrowRight,
  Clock,
  MapPin,
  Radio,
} from 'lucide-react';
import { EchoMark } from '../BrandMark';
import { PrototypeBanner } from '../PrototypeBanner';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatTime } from '../../utils/format';

export function WorkerHome({
  worker,
  activeSession,
  safetyStatus,
  incidents,
  now,
  onNavigate,
  onSwitchToOfficer,
}) {
  const { t, formatRelativeLocalized, getZoneLabel, getCategoryLabel, getStatusLabel } =
    useLanguage();

  const recentWorkerItems = incidents.filter((i) => i.workerId === worker.id).slice(0, 3);
  const openCount = incidents.filter((i) => i.status !== 'resolved').length;
  const firstName = worker.name.split(' ')[0];

  return (
    <div>
      {/* Hero Banner with SONIQ + ECHO Identity & Live Safety Status */}
      <section className="home-hero" aria-label={t('workerHome.currentSafetyStatus')}>
        <div>
          <div className="hero-kicker">
            <EchoMark size={20} />
            <span>{t('workerHome.kicker')}</span>
          </div>
          <h1>{t('workerHome.greeting', { name: firstName })}</h1>
          <p className="hero-lead">{t('workerHome.lead')}</p>
          <div className="hero-cta-row">
            <button
              type="button"
              className="btn btn-orange btn-lg"
              onClick={() => onNavigate('echo')}
            >
              <Mic size={19} />
              {t('workerHome.talkToEcho')}
            </button>
            <button
              type="button"
              className="btn hero-btn-ghost btn-lg"
              onClick={() => onNavigate('session')}
            >
              <ShieldCheck size={19} />
              {activeSession ? t('workerHome.manageSession') : t('workerHome.startSession')}
            </button>
          </div>
        </div>

        <aside className="hero-status-panel" aria-label={t('workerHome.currentSafetyStatus')}>
          <div className="hero-status-top">
            <span className="hero-status-label">{t('workerHome.currentSafetyStatus')}</span>
            <span className={`status-pill ${safetyStatus.tone}`}>
              <span className="dot" />
              <span>{safetyStatus.label}</span>
            </span>
          </div>

          <div className="hero-status-grid">
            <div className="hero-metric">
              <span className="hero-metric-key">{t('workerHome.workerId')}</span>
              <span className="hero-metric-val mono">{worker.id}</span>
            </div>
            <div className="hero-metric">
              <span className="hero-metric-key">{t('workerHome.activeShift')}</span>
              <span className="hero-metric-val">Shift B</span>
            </div>
            <div className="hero-metric">
              <span className="hero-metric-key">{t('workerHome.assignedZone')}</span>
              <span className="hero-metric-val">
                {getZoneLabel(activeSession ? activeSession.zone : worker.assignedZone).split('—')[0].trim()}
              </span>
            </div>
            <div className="hero-metric">
              <span className="hero-metric-key">{t('workerHome.nextCheckIn')}</span>
              <span className="hero-metric-val mono">
                {activeSession ? formatTime(activeSession.nextCheckInAt) : t('workerHome.notActive')}
              </span>
            </div>
          </div>

          <div style={{ fontSize: '0.76rem', color: '#9cb0c4', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Radio size={14} color="#D9824F" />
            <span>{t('workerHome.localMonitoringShort')}</span>
          </div>
        </aside>
      </section>

      {/* Primary Action Tiles */}
      <section className="home-actions-grid" aria-label={t('common.dashboard')}>
        <button
          type="button"
          className="action-tile is-echo"
          onClick={() => onNavigate('echo')}
        >
          <div className="action-tile-top">
            <div className="action-icon echo">
              <Mic size={24} />
            </div>
            <span className="status-pill active-amber">{t('workerHome.echoBadge')}</span>
          </div>
          <div>
            <h3>{t('workerHome.echoCardTitle')}</h3>
            <p>{t('workerHome.echoCardDesc')}</p>
          </div>
          <div className="action-tile-foot">
            <span>{t('workerHome.echoCardCta')}</span>
            <ArrowRight size={16} />
          </div>
        </button>

        <button
          type="button"
          className="action-tile"
          onClick={() => onNavigate('session')}
        >
          <div className="action-tile-top">
            <div className="action-icon session">
              <ShieldCheck size={24} />
            </div>
            <span
              className={`status-pill ${
                activeSession
                  ? activeSession.missedAlert
                    ? 'critical'
                    : 'active-amber'
                  : 'neutral'
              }`}
            >
              <span className="dot" />
              {activeSession
                ? activeSession.missedAlert
                  ? t('workerHome.sessionBadgeOverdue')
                  : t('workerHome.sessionBadgeActive')
                : t('common.ready')}
            </span>
          </div>
          <div>
            <h3>{t('workerHome.sessionCardTitle')}</h3>
            <p>{t('workerHome.sessionCardDesc')}</p>
          </div>
          <div className="action-tile-foot">
            <span>
              {activeSession ? t('workerHome.sessionCardCtaActive') : t('workerHome.sessionCardCtaIdle')}
            </span>
            <ArrowRight size={16} />
          </div>
        </button>

        <button
          type="button"
          className="action-tile is-emergency"
          onClick={() => onNavigate('emergency')}
        >
          <div className="action-tile-top">
            <div className="action-icon emergency">
              <AlertTriangle size={24} />
            </div>
            <span className="status-pill critical">{t('workerHome.emergencyBadge')}</span>
          </div>
          <div>
            <h3>{t('workerHome.emergencyCardTitle')}</h3>
            <p>{t('workerHome.emergencyCardDesc')}</p>
          </div>
          <div className="action-tile-foot">
            <span>{t('workerHome.emergencyCardCta')}</span>
            <ArrowRight size={16} />
          </div>
        </button>

        <button
          type="button"
          className="action-tile"
          onClick={() => onNavigate('support')}
        >
          <div className="action-tile-top">
            <div className="action-icon support">
              <LifeBuoy size={24} />
            </div>
            <span className="status-pill steel">{t('workerHome.supportBadge')}</span>
          </div>
          <div>
            <h3>{t('workerHome.supportCardTitle')}</h3>
            <p>{t('workerHome.supportCardDesc')}</p>
          </div>
          <div className="action-tile-foot">
            <span>{t('workerHome.supportCardCta')}</span>
            <ArrowRight size={16} />
          </div>
        </button>
      </section>

      {/* Lower Summary Strip */}
      <section className="home-lower-grid">
        <div className="w-card">
          <div className="w-card-header">
            <div>
              <h2 className="w-card-title">{t('workerHome.recentTitle')}</h2>
              <p className="w-card-subtitle">
                {t('workerHome.recentSub', { count: openCount })}
              </p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToOfficer}>
              {t('common.officerView')}
            </button>
          </div>

          {recentWorkerItems.length === 0 ? (
            <div
              style={{
                padding: '20px',
                borderRadius: '10px',
                background: 'var(--sand-50)',
                border: '1px dashed var(--sand-300)',
                fontSize: '0.88rem',
                color: 'var(--text-muted)',
              }}
            >
              {t('workerHome.recentEmpty', { id: worker.id })}
            </div>
          ) : (
            <div className="activity-list">
              {recentWorkerItems.map((inc) => (
                <div className="activity-item" key={inc.id}>
                  <div>
                    <div className="activity-item-title">
                      {inc.type === 'sos' ? `${t('common.sosAlert')} — ` : ''}
                      {getCategoryLabel(inc.type === 'sos' ? 'sos' : inc.category, inc.categoryLabel)}
                    </div>
                    <div className="activity-item-meta">
                      {getZoneLabel(inc.location)} · {formatRelativeLocalized(inc.createdAt, now)}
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
          )}
        </div>

        <div className="w-card">
          <div className="w-card-header">
            <div>
              <h2 className="w-card-title">{t('workerHome.shiftProfileTitle')}</h2>
              <p className="w-card-subtitle">{t('workerHome.shiftProfileSub')}</p>
            </div>
          </div>

          <div className="shift-info-list">
            <div className="shift-info-row">
              <span className="shift-info-key">{t('workerHome.roleLabel')}</span>
              <span className="shift-info-val">{t('workerHome.demoRole')}</span>
            </div>
            <div className="shift-info-row">
              <span className="shift-info-key">
                <Clock size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                {t('workerHome.shiftHoursLabel')}
              </span>
              <span className="shift-info-val">{worker.shift}</span>
            </div>
            <div className="shift-info-row">
              <span className="shift-info-key">
                <MapPin size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                {t('workerHome.siteLabel')}
              </span>
              <span className="shift-info-val">{t('workerHome.demoSite')}</span>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <PrototypeBanner title={t('workerHome.scopeTitle')}>
              {t('workerHome.scopeBody')}
            </PrototypeBanner>
          </div>
        </div>
      </section>
    </div>
  );
}
