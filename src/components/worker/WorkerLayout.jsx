import React from 'react';
import { Home, Mic, ShieldCheck, AlertTriangle, LifeBuoy } from 'lucide-react';
import { SoniqLogo } from '../BrandMark';
import { useLanguage } from '../../i18n/LanguageContext';

export const WORKER_TABS = [
  { id: 'home', labelKey: 'common.home', icon: Home },
  { id: 'echo', labelKey: 'common.echo', icon: Mic },
  { id: 'session', labelKey: 'common.session', icon: ShieldCheck },
  { id: 'emergency', labelKey: 'common.emergency', icon: AlertTriangle, emergency: true },
  { id: 'support', labelKey: 'common.support', icon: LifeBuoy },
];

export function WorkerLayout({ activeTab, onTabChange, safetyStatus, worker, children }) {
  const { t } = useLanguage();

  return (
    <div className="worker-shell">
      <header className="worker-header">
        <div className="worker-header-inner">
          <button
            type="button"
            className="brand-lockup"
            onClick={() => onTabChange('home')}
            aria-label={t('app.homeAria')}
          >
            <SoniqLogo size={36} />
            <div className="brand-lockup-text">
              <span className="brand-name">{t('app.name')}</span>
              <span className="brand-sub">{t('app.workerSub')}</span>
            </div>
          </button>

          <nav className="worker-nav" aria-label={t('app.workerNavAria')}>
            {WORKER_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`worker-nav-btn${isActive ? ' active' : ''}${tab.emergency ? ' emergency' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={16} />
                  <span>{t(tab.labelKey)}</span>
                </button>
              );
            })}
          </nav>

          <div className="worker-header-right">
            <span className={`status-pill ${safetyStatus.tone}`}>
              <span className="dot" />
              <span>{safetyStatus.shortLabel}</span>
            </span>
          </div>
        </div>
      </header>

      <main className="worker-main">{children}</main>

      <footer className="worker-footer">
        <div className="worker-footer-inner">
          <span>
            <strong>{t('app.name')}</strong> — {t('app.tagline')}
          </span>
          <span>
            {t('app.demoWorkerFooter', { id: worker.id, name: worker.name })}
          </span>
        </div>
      </footer>

      <nav className="worker-bottom-nav" aria-label={t('app.mobileWorkerNavAria')}>
        {WORKER_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`worker-bottom-btn${isActive ? ' active' : ''}${tab.emergency ? ' emergency' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={19} />
              <span>{t(tab.labelKey)}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
