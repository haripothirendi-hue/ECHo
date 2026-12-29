import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { HardHat, ShieldAlert, Wifi, WifiOff } from 'lucide-react';
import {
  STORAGE_KEY,
  loadAppState,
  resetAppState,
  saveAppState,
} from './utils/storage';
import { generateId } from './utils/format';
import { syncIncidentsToBackend } from './utils/gemini';
import { useLanguage } from './i18n/LanguageContext';
import { LanguageSelector } from './components/LanguageSelector';
import { WorkerLayout } from './components/worker/WorkerLayout';
import { WorkerHome } from './components/worker/WorkerHome';
import { EchoAssistant } from './components/worker/EchoAssistant';
import { SafetySession } from './components/worker/SafetySession';
import { EmergencyAssistance } from './components/worker/EmergencyAssistance';
import { WorkerSupport } from './components/worker/WorkerSupport';
import { OfficerLayout } from './components/officer/OfficerLayout';
import { OfficerDashboard } from './components/officer/OfficerDashboard';

export default function App() {
  const { language, setLanguage, t, getStatusLabel, getZoneLabel, getCategoryLabel } =
    useLanguage();
  const [appState, setAppState] = useState(() => loadAppState());
  const [appMode, setAppMode] = useState('worker'); // 'worker' | 'officer'
  const [workerTab, setWorkerTab] = useState('home');
  const [officerSection, setOfficerSection] = useState('overview');
  const [hazardPrefill, setHazardPrefill] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [toasts, setToasts] = useState([]);
  const [browserOnline, setBrowserOnline] = useState(
    () => (typeof navigator !== 'undefined' ? navigator.onLine : true)
  );
  const [simulatedOffline, setSimulatedOffline] = useState(false);

  const isOffline = !browserOnline || simulatedOffline;

  // Persist to localStorage whenever shared state updates
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // Reset scroll position when switching between modes, tabs, or officer sections
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [appMode, workerTab, officerSection]);

  // Track real browser connectivity
  useEffect(() => {
    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Cross-tab sync so Worker and Officer views opened in separate tabs stay in sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setAppState(JSON.parse(e.newValue));
        } catch {
          // ignore malformed storage updates
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Tick every second for live safety session countdowns
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const pushToast = useCallback((message, tone = 'default') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4200);
  }, []);

  const activeWorkerSession = appState.sessions.find(
    (s) => s.workerId === appState.currentWorker.id
  );

  const openIncidentsCount = appState.incidents.filter((i) => i.status !== 'resolved').length;
  const missedCheckInsCount = appState.sessions.filter(
    (s) => s.missedAlert || s.nextCheckInAt < now
  ).length;
  const pendingSyncCount = appState.incidents.filter(
    (i) => i.syncStatus === 'pending_sync'
  ).length;
  const officerAlertCount = openIncidentsCount + missedCheckInsCount;

  // Build Officer Notifications dynamically from live prototype state
  const officerAlerts = useMemo(() => {
    const list = [];

    appState.sessions
      .filter((s) => s.missedAlert || s.nextCheckInAt < now)
      .forEach((s) => {
        list.push({
          id: `ALR-SES-${s.id}`,
          type: 'missed',
          severity: 'critical',
          title: t('notifications.typeMissed'),
          message: t('notifications.missedMsg', {
            name: s.workerName,
            id: s.workerId,
            zone: getZoneLabel(s.zone),
          }),
        });
      });

    appState.incidents
      .filter((i) => i.syncStatus === 'pending_sync')
      .forEach((inc) => {
        list.push({
          id: `ALR-OFF-${inc.id}`,
          type: 'offline',
          severity: 'warning',
          title: t('notifications.typeOffline'),
          message: t('notifications.offlineMsg', {
            id: inc.id,
            category: getCategoryLabel(inc.type === 'sos' ? 'sos' : inc.category, inc.categoryLabel),
            location: getZoneLabel(inc.location),
          }),
        });
      });

    appState.incidents
      .filter(
        (i) =>
          i.status !== 'resolved' &&
          (i.type === 'sos' || i.severity === 'critical')
      )
      .forEach((inc) => {
        list.push({
          id: `ALR-INC-${inc.id}`,
          type: 'critical',
          severity: 'critical',
          title: t('notifications.typeCritical'),
          message: t('notifications.criticalMsg', {
            id: inc.id,
            category: getCategoryLabel(inc.type === 'sos' ? 'sos' : inc.category, inc.categoryLabel),
            name: inc.workerName,
            location: getZoneLabel(inc.location),
          }),
        });
      });

    (appState.miningZones || [])
      .filter((z) => z.restricted)
      .forEach((z) => {
        list.push({
          id: `ALR-MZ-${z.id}`,
          type: 'restricted',
          severity: 'critical',
          title: t('notifications.typeRestricted'),
          message: t('notifications.restrictedMsg', { zone: getZoneLabel(z.name) }),
        });
      });

    return list;
  }, [appState.sessions, appState.incidents, appState.miningZones, now, t, getZoneLabel, getCategoryLabel]);

  const unackNotificationsCount = officerAlerts.filter(
    (a) => !(appState.acknowledgedAlerts || []).includes(a.id)
  ).length;

  const isWorkerOverdue = Boolean(
    activeWorkerSession &&
      (activeWorkerSession.missedAlert || activeWorkerSession.nextCheckInAt < now)
  );
  const safetyStatus = isWorkerOverdue
    ? { tone: 'critical', label: t('common.missedCheckIn'), shortLabel: t('common.overdue') }
    : activeWorkerSession
    ? { tone: 'active-amber', label: t('common.inSession'), shortLabel: t('common.active') }
    : { tone: 'safe', label: t('common.shiftReady'), shortLabel: t('common.safeReady') };

  const handleLanguageChanged = (nextLang) => {
    if (nextLang === 'te') {
      pushToast('భాష తెలుగులోకి మార్చబడింది.', 'safe');
    } else if (nextLang === 'tenglish') {
      pushToast('Bhasha Tenglish ki marchabadindi.', 'safe');
    } else {
      pushToast('Language switched to English.', 'safe');
    }
  };

  // Offline sync handlers (actually posts to local backend /api/sync when reachable!)
  const handleSyncPendingRecords = useCallback(async () => {
    const pending = appState.incidents.filter((i) => i.syncStatus === 'pending_sync');
    if (pending.length === 0) return;

    const apiRes = await syncIncidentsToBackend(pending);
    const nextStatus = apiRes.ok ? 'synced_server' : 'synced_local';

    setAppState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((inc) =>
        inc.syncStatus === 'pending_sync'
          ? { ...inc, syncStatus: nextStatus, updatedAt: Date.now() }
          : inc
      ),
    }));
    pushToast(
      apiRes.ok
        ? `${pending.length} report(s) synced to local backend server (/api/sync).`
        : t('network.syncedToast', { count: pending.length }),
      'safe'
    );
  }, [appState.incidents, pushToast, t]);

  const handleToggleOfflineDemo = () => {
    const nextOffline = !simulatedOffline;
    setSimulatedOffline(nextOffline);
    if (!nextOffline && browserOnline && pendingSyncCount > 0) {
      handleSyncPendingRecords();
    }
  };

  // ECHO handlers
  const handleAppendMessages = (newMessages) => {
    setAppState((prev) => ({
      ...prev,
      echoHistory: [...prev.echoHistory, ...newMessages],
    }));
  };

  const handleLogEchoActivity = ({
    query,
    language: qLang,
    inputMode,
    ruleId,
    severity,
    timestamp,
    simulatedAI = true,
  }) => {
    const entry = {
      id: generateId('ELG'),
      workerId: appState.currentWorker.id,
      workerName: appState.currentWorker.name,
      language: qLang,
      inputMode,
      query,
      ruleId,
      severity,
      timestamp,
      simulatedAI,
    };
    setAppState((prev) => ({
      ...prev,
      echoActivityLogs: [entry, ...(prev.echoActivityLogs || [])].slice(0, 60),
    }));
  };

  const handleClearEchoHistory = () => {
    setAppState((prev) => ({
      ...prev,
      echoHistory: [
        {
          id: generateId('MSG'),
          sender: 'echo',
          isWelcome: true,
          language,
          severity: 'info',
          timestamp: Date.now(),
          text: '',
        },
      ],
    }));
    pushToast(t('toasts.chatCleared'));
  };

  const handleQuickReportFromEcho = (payload) => {
    setHazardPrefill(payload);
    setWorkerTab('emergency');
    pushToast(t('toasts.prefilledFromEcho'));
  };

  // Safety Session handlers
  const handleStartSession = ({ zone, activity, supervisor, durationMin, checkInEveryMin }) => {
    const startTs = Date.now();
    const newSession = {
      id: generateId('SES'),
      workerId: appState.currentWorker.id,
      workerName: appState.currentWorker.name,
      zone,
      activity,
      supervisor: supervisor || '',
      durationMin,
      checkInEveryMin,
      startedAt: startTs,
      lastCheckInAt: startTs,
      nextCheckInAt: startTs + checkInEveryMin * 60 * 1000,
      status: 'active',
      missedAlert: false,
    };

    const initialLog = {
      id: generateId('CHK'),
      sessionId: newSession.id,
      workerId: appState.currentWorker.id,
      workerName: appState.currentWorker.name,
      zone,
      source: 'worker',
      timestamp: startTs,
    };

    setAppState((prev) => ({
      ...prev,
      sessions: [
        newSession,
        ...prev.sessions.filter((s) => s.workerId !== prev.currentWorker.id),
      ],
      checkInLogs: [initialLog, ...(prev.checkInLogs || [])].slice(0, 40),
    }));
    pushToast(t('toasts.sessionStarted', { id: newSession.id }), 'safe');
  };

  const handleWorkerCheckIn = () => {
    const ts = Date.now();
    const active = appState.sessions.find((s) => s.workerId === appState.currentWorker.id);
    const checkLog = active
      ? {
          id: generateId('CHK'),
          sessionId: active.id,
          workerId: active.workerId,
          workerName: active.workerName,
          zone: active.zone,
          source: 'worker',
          timestamp: ts,
        }
      : null;

    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.workerId === prev.currentWorker.id
          ? {
              ...s,
              lastCheckInAt: ts,
              nextCheckInAt: ts + s.checkInEveryMin * 60 * 1000,
              status: 'active',
              missedAlert: false,
            }
          : s
      ),
      checkInLogs: checkLog ? [checkLog, ...(prev.checkInLogs || [])].slice(0, 40) : prev.checkInLogs,
    }));
    pushToast(t('toasts.checkInRecorded'), 'safe');
  };

  const handleSimulateMissedCheckIn = () => {
    const ts = Date.now();
    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.workerId === prev.currentWorker.id
          ? {
              ...s,
              nextCheckInAt: ts - 2 * 60 * 1000,
              status: 'missed_checkin',
              missedAlert: true,
            }
          : s
      ),
    }));
    pushToast(t('toasts.missedSimulated'), 'critical');
  };

  const handleEndSession = () => {
    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.workerId !== prev.currentWorker.id),
    }));
    pushToast(t('toasts.sessionEnded'));
  };

  // Emergency & Hazard handlers (respect offline sync state, never claim external delivery)
  const handleTriggerSOS = ({ location, description }) => {
    const ts = Date.now();
    const id = generateId('SOS');
    const incident = {
      id,
      type: 'sos',
      category: 'medical',
      categoryLabel: 'Simulated SOS Emergency',
      severity: 'critical',
      workerId: appState.currentWorker.id,
      workerName: appState.currentWorker.name,
      location,
      description,
      status: 'open',
      syncStatus: isOffline ? 'pending_sync' : 'synced_local',
      deliveryConfirmed: false,
      createdAt: ts,
      updatedAt: ts,
      officerNote: '',
      simulated: true,
    };

    setAppState((prev) => ({
      ...prev,
      incidents: [incident, ...prev.incidents],
    }));
    pushToast(
      isOffline
        ? t('network.offlineSavedNote')
        : t('toasts.sosLogged', { id }),
      'critical'
    );
    return id;
  };

  const handleSubmitHazard = ({ category, categoryLabel, severity, location, description }) => {
    const ts = Date.now();
    const incident = {
      id: generateId('INC'),
      type: 'hazard',
      category,
      categoryLabel,
      severity,
      workerId: appState.currentWorker.id,
      workerName: appState.currentWorker.name,
      location,
      description,
      status: 'open',
      syncStatus: isOffline ? 'pending_sync' : 'synced_local',
      deliveryConfirmed: false,
      createdAt: ts,
      updatedAt: ts,
      officerNote: '',
      simulated: true,
    };

    setAppState((prev) => ({
      ...prev,
      incidents: [incident, ...prev.incidents],
    }));
    pushToast(
      isOffline ? t('network.offlineSavedNote') : t('toasts.hazardSaved', { id: incident.id }),
      isOffline ? 'default' : 'safe'
    );
    return incident;
  };

  // Support handlers
  const handleUpdateContact = (contactId, updated) => {
    setAppState((prev) => ({
      ...prev,
      emergencyContacts: prev.emergencyContacts.map((c) =>
        c.id === contactId ? { ...c, ...updated } : c
      ),
    }));
    pushToast(t('toasts.contactUpdated'), 'safe');
  };

  const handleToggleChecklist = (itemId) => {
    setAppState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      ),
    }));
  };

  const handleSimulatedCallToast = (contact) => {
    pushToast(t('toasts.simulatedCall', { name: contact.name, phone: contact.phone }));
  };

  // Officer Dashboard handlers
  const handleAcknowledgeMissedAlert = (sessionId) => {
    const ts = Date.now();
    const ses = appState.sessions.find((s) => s.id === sessionId);
    const checkLog = ses
      ? {
          id: generateId('CHK'),
          sessionId: ses.id,
          workerId: ses.workerId,
          workerName: ses.workerName,
          zone: ses.zone,
          source: 'officer',
          timestamp: ts,
        }
      : null;

    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              lastCheckInAt: ts,
              nextCheckInAt: ts + s.checkInEveryMin * 60 * 1000,
              status: 'active',
              missedAlert: false,
            }
          : s
      ),
      checkInLogs: checkLog ? [checkLog, ...(prev.checkInLogs || [])].slice(0, 40) : prev.checkInLogs,
    }));
    pushToast(t('toasts.sessionVerified', { id: sessionId }), 'safe');
  };

  const handleUpdateIncidentStatus = (incidentId, nextStatus, note) => {
    setAppState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              status: nextStatus,
              updatedAt: Date.now(),
              officerNote:
                typeof note === 'string' && note.trim() ? note.trim() : inc.officerNote,
            }
          : inc
      ),
    }));
    pushToast(
      t('toasts.incidentUpdated', {
        id: incidentId,
        status: getStatusLabel(nextStatus),
      }),
      'safe'
    );
  };

  const handleAssignOfficer = (incidentId, officerName) => {
    setAppState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((inc) =>
        inc.id === incidentId
          ? { ...inc, assignedOfficer: officerName, updatedAt: Date.now() }
          : inc
      ),
    }));
  };

  // Mining Operations handlers
  const handleToggleZoneRestriction = (zoneId) => {
    setAppState((prev) => ({
      ...prev,
      miningZones: (prev.miningZones || []).map((z) =>
        z.id === zoneId
          ? { ...z, restricted: !z.restricted, lastInspectedAt: Date.now() }
          : z
      ),
    }));
  };

  const handleUpdateMachineryStatus = (id, status) => {
    setAppState((prev) => ({
      ...prev,
      machineryReports: (prev.machineryReports || []).map((m) =>
        m.id === id ? { ...m, status } : m
      ),
    }));
  };

  const handleUpdateExcavationStatus = (id, status) => {
    setAppState((prev) => ({
      ...prev,
      excavationHazards: (prev.excavationHazards || []).map((h) =>
        h.id === id ? { ...h, status } : h
      ),
    }));
  };

  // Notification acknowledgement handlers
  const handleAcknowledgeAlert = (alertId) => {
    setAppState((prev) => ({
      ...prev,
      acknowledgedAlerts: Array.from(new Set([...(prev.acknowledgedAlerts || []), alertId])),
    }));
    pushToast(t('notifications.ackToast'), 'safe');
  };

  const handleAcknowledgeAllAlerts = (ids) => {
    setAppState((prev) => ({
      ...prev,
      acknowledgedAlerts: Array.from(new Set([...(prev.acknowledgedAlerts || []), ...ids])),
    }));
    pushToast(t('notifications.ackAllToast'), 'safe');
  };

  const handleResetDemo = () => {
    const confirmed = window.confirm(t('app.resetDemoConfirm'));
    if (!confirmed) return;
    const fresh = resetAppState();
    setAppState(fresh);
    setSimulatedOffline(false);
    pushToast(t('toasts.demoReset'));
  };

  return (
    <div>
      {/* Persistent Top Switcher Bar: Prototype Tag + Offline Toggle + Global Language Selector + Mode Switcher */}
      <div className="mode-switcher-bar" role="banner">
        <div className="mode-switcher-meta">
          <span className="mode-proto-tag">{t('app.protoTag')}</span>
          <button
            type="button"
            className={`global-lang-btn${isOffline ? ' active' : ''}`}
            onClick={handleToggleOfflineDemo}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid rgba(255,255,255,0.16)',
              background: isOffline ? 'var(--amber-500)' : 'rgba(255,255,255,0.06)',
              color: isOffline ? '#fff' : '#cbd6e0',
            }}
            aria-pressed={isOffline}
          >
            {isOffline ? <WifiOff size={13} /> : <Wifi size={13} />}
            <span>
              {isOffline
                ? pendingSyncCount > 0
                  ? `${t('network.offline')} · ${t('network.pendingCount', { count: pendingSyncCount })}`
                  : t('network.goOnline')
                : t('network.simulateOffline')}
            </span>
          </button>
        </div>

        <div className="mode-switcher-right">
          <LanguageSelector onAfterChange={handleLanguageChanged} />

          <div className="mode-toggle-group" role="tablist" aria-label={t('app.switchInterfaceAria')}>
            <button
              type="button"
              role="tab"
              aria-selected={appMode === 'worker'}
              className={`mode-toggle-btn${appMode === 'worker' ? ' active' : ''}`}
              onClick={() => setAppMode('worker')}
            >
              <HardHat size={14} />
              <span>{t('app.workerMode')}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={appMode === 'officer'}
              className={`mode-toggle-btn${appMode === 'officer' ? ' active officer' : ''}`}
              onClick={() => setAppMode('officer')}
            >
              <ShieldAlert size={14} />
              <span>{t('app.officerMode')}</span>
              {officerAlertCount > 0 && (
                <span
                  className="mode-alert-badge"
                  title={t('app.openAlertsTitle', { count: officerAlertCount })}
                >
                  {officerAlertCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {appMode === 'worker' ? (
        <WorkerLayout
          activeTab={workerTab}
          onTabChange={setWorkerTab}
          safetyStatus={safetyStatus}
          worker={appState.currentWorker}
        >
          {workerTab === 'home' && (
            <WorkerHome
              worker={appState.currentWorker}
              activeSession={activeWorkerSession}
              safetyStatus={safetyStatus}
              incidents={appState.incidents}
              now={now}
              onNavigate={setWorkerTab}
              onSwitchToOfficer={() => setAppMode('officer')}
            />
          )}

          {workerTab === 'echo' && (
            <EchoAssistant
              history={appState.echoHistory}
              language={language}
              isOffline={isOffline}
              onLanguageChange={(nextLang) => {
                setLanguage(nextLang);
                handleLanguageChanged(nextLang);
              }}
              onAppendMessages={handleAppendMessages}
              onLogActivity={handleLogEchoActivity}
              onClearHistory={handleClearEchoHistory}
              onQuickReportHazard={handleQuickReportFromEcho}
              onToast={pushToast}
            />
          )}

          {workerTab === 'session' && (
            <SafetySession
              activeSession={activeWorkerSession}
              checkInLogs={appState.checkInLogs || []}
              now={now}
              onStartSession={handleStartSession}
              onCheckIn={handleWorkerCheckIn}
              onEndSession={handleEndSession}
              onSimulateMissedCheckIn={handleSimulateMissedCheckIn}
            />
          )}

          {workerTab === 'emergency' && (
            <EmergencyAssistance
              worker={appState.currentWorker}
              incidents={appState.incidents}
              prefill={hazardPrefill}
              now={now}
              isOffline={isOffline}
              onClearPrefill={() => setHazardPrefill(null)}
              onTriggerSOS={handleTriggerSOS}
              onSubmitHazard={handleSubmitHazard}
            />
          )}

          {workerTab === 'support' && (
            <WorkerSupport
              contacts={appState.emergencyContacts}
              checklist={appState.checklist}
              onUpdateContact={handleUpdateContact}
              onToggleChecklist={handleToggleChecklist}
              onSimulatedCallToast={handleSimulatedCallToast}
            />
          )}
        </WorkerLayout>
      ) : (
        <OfficerLayout
          section={officerSection}
          onSectionChange={setOfficerSection}
          openIncidentsCount={openIncidentsCount}
          missedCheckInsCount={missedCheckInsCount}
          activeSessionsCount={appState.sessions.length}
          unackNotificationsCount={unackNotificationsCount}
          onSwitchToWorker={() => setAppMode('worker')}
          onResetDemo={handleResetDemo}
        >
          <OfficerDashboard
            section={officerSection}
            workers={appState.workers}
            sessions={appState.sessions}
            incidents={appState.incidents}
            checkInLogs={appState.checkInLogs || []}
            echoActivityLogs={appState.echoActivityLogs || []}
            miningZones={appState.miningZones || []}
            machineryReports={appState.machineryReports || []}
            excavationHazards={appState.excavationHazards || []}
            alerts={officerAlerts}
            acknowledgedAlerts={appState.acknowledgedAlerts || []}
            pendingSyncCount={pendingSyncCount}
            now={now}
            onAcknowledgeMissedAlert={handleAcknowledgeMissedAlert}
            onUpdateIncidentStatus={handleUpdateIncidentStatus}
            onAssignOfficer={handleAssignOfficer}
            onToggleZoneRestriction={handleToggleZoneRestriction}
            onUpdateMachineryStatus={handleUpdateMachineryStatus}
            onUpdateExcavationStatus={handleUpdateExcavationStatus}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onAcknowledgeAllAlerts={handleAcknowledgeAllAlerts}
            onSyncPendingRecords={handleSyncPendingRecords}
            onSwitchToWorker={() => setAppMode('worker')}
            onResetDemo={handleResetDemo}
          />
        </OfficerLayout>
      )}

      {/* Toast notifications */}
      <div className="toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.tone}`}>
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}
