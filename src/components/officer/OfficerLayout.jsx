import React from 'react';
import {
  LayoutDashboard,
  Activity,
  Users,
  AlertTriangle,
  History,
  Mountain,
  MessageSquareText,
  Bell,
  ArrowLeftRight,
  RotateCcw,
} from 'lucide-react';
import { SoniqLogo } from '../BrandMark';
import { useLanguage } from '../../i18n/LanguageContext';

export const OFFICER_SECTIONS = [
  { id: 'overview', labelKey: 'officer.navOverview', icon: LayoutDashboard },
  { id: 'sessions', labelKey: 'officer.navSessions', icon: Activity },
  { id: 'incidents', labelKey: 'officer.navIncidents', icon: AlertTriangle },
  { id: 'mining', labelKey: 'mining.navLabel', icon: Mountain },
  { id: 'workers', labelKey: 'officer.navWorkers', icon: Users },
  { id: 'echologs', labelKey: 'echoLogs.navLabel', icon: MessageSquareText },
  { id: 'notifications', labelKey: 'notifications.navLabel', icon: Bell },
  { id: 'history', labelKey: 'officer.navHistory', icon: History },
];

export function OfficerLayout({
  section,
  onSectionChange,
  openIncidentsCount,
  missedCheckInsCount,
  activeSessionsCount,
  unackNotificationsCount = 0,
  onSwitchToWorker,
  onResetDemo,
  children,
}) {
  const { t } = useLanguage();

  return (
    <div className="officer-shell">
      <aside className="officer-sidebar" aria-label={t('app.officerNavAria')}>
        <div className="officer-brand">
          <SoniqLogo size={34} variant="light" />
          <div>
            <div className="officer-brand-title">{t('app.name')}</div>
            <div className="officer-brand-sub">{t('app.officerSub')}</div>
          </div>
        </div>

        <nav className="officer-nav-group">
          <div className="officer-nav-label">{t('app.operationsLabel')}</div>
          {OFFICER_SECTIONS.map((item) => {
            const Icon = item.icon;
            const isActive = section === item.id;
            let count = null;
            let critical = false;
            if (item.id === 'sessions' && activeSessionsCount > 0) {
              count = activeSessionsCount;
              critical = missedCheckInsCount > 0;
            }
            if (item.id === 'incidents' && openIncidentsCount > 0) {
              count = openIncidentsCount;
              critical = true;
            }
            if (item.id === 'notifications' && unackNotificationsCount > 0) {
              count = unackNotificationsCount;
              critical = true;
            }
            return (
              <button
                key={item.id}
                type="button"
                className={`officer-nav-item${isActive ? ' active' : ''}`}
                onClick={() => onSectionChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="officer-nav-item-left">
                  <Icon size={17} />
                  <span>{t(item.labelKey)}</span>
                </span>
                {count !== null && (
                  <span className={`officer-nav-count${critical ? ' critical' : ''}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="officer-sidebar-footer">
          <button
            type="button"
            className="officer-nav-item"
            onClick={onSwitchToWorker}
            style={{ background: 'rgba(255,255,255,0.06)' }}
          >
            <span className="officer-nav-item-left">
              <ArrowLeftRight size={16} />
              <span>{t('common.workerAppView')}</span>
            </span>
          </button>

          <button
            type="button"
            className="officer-nav-item"
            onClick={onResetDemo}
          >
            <span className="officer-nav-item-left">
              <RotateCcw size={16} />
              <span>{t('common.resetDemoData')}</span>
            </span>
          </button>

          <div className="officer-profile">
            <div className="officer-avatar">SO</div>
            <div>
              <div className="officer-profile-name">Meera Krishnan</div>
              <div className="officer-profile-role">{t('app.officerRoleDemo')}</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="officer-main">
        {/* Mobile Officer Navigation */}
        <div className="officer-mobile-nav" role="tablist" aria-label={t('app.officerSectionsAria')}>
          {OFFICER_SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`o-filter-btn${section === item.id ? ' active' : ''}`}
              onClick={() => onSectionChange(item.id)}
              style={{ whiteSpace: 'nowrap' }}
            >
              {t(item.labelKey)}
            </button>
          ))}
        </div>

        {children}
      </div>
    </div>
  );
}
