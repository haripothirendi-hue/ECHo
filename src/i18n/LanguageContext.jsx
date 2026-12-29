import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  interpolate,
} from './translations';
import { MINING_TRANSLATIONS } from './miningTranslations';
import { UPGRADE_TRANSLATIONS } from './upgradeTranslations';

const VALID_IDS = new Set(SUPPORTED_LANGUAGES.map((l) => l.id));

function readStoredLanguage() {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && VALID_IDS.has(saved)) return saved;
  } catch {
    // ignore storage read errors
  }
  return 'en';
}

function mergeDicts(base, ...extras) {
  let out = { ...base };
  for (const extra of extras) {
    if (!extra) continue;
    out = {
      ...out,
      ...extra,
      common: { ...(out.common || {}), ...(extra.common || {}) },
      zones: { ...(out.zones || {}), ...(extra.zones || {}) },
      activities: { ...(out.activities || {}), ...(extra.activities || {}) },
      hazardCategories: { ...(out.hazardCategories || {}), ...(extra.hazardCategories || {}) },
      hazardGuidance: { ...(out.hazardGuidance || {}), ...(extra.hazardGuidance || {}) },
      officer: {
        ...(out.officer || {}),
        seedIncidents: {
          ...(out.officer?.seedIncidents || {}),
          ...(extra.seedIncidents || {}),
        },
      },
    };
  }
  return out;
}

const MERGED_TRANSLATIONS = {
  en: mergeDicts(TRANSLATIONS.en, MINING_TRANSLATIONS.en, UPGRADE_TRANSLATIONS.en),
  te: mergeDicts(TRANSLATIONS.te, MINING_TRANSLATIONS.te, UPGRADE_TRANSLATIONS.te),
  tenglish: mergeDicts(
    TRANSLATIONS.tenglish,
    MINING_TRANSLATIONS.tenglish,
    UPGRADE_TRANSLATIONS.tenglish
  ),
};

function getNested(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(readStoredLanguage);

  const setLanguage = useCallback((nextLang) => {
    const normalized = VALID_IDS.has(nextLang) ? nextLang : 'en';
    setLanguageState(normalized);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
    } catch {
      // ignore storage write errors
    }
  }, []);

  useEffect(() => {
    const meta = SUPPORTED_LANGUAGES.find((l) => l.id === language) || SUPPORTED_LANGUAGES[0];
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dataset.soniqLang = language;
  }, [language]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === LANGUAGE_STORAGE_KEY && e.newValue && VALID_IDS.has(e.newValue)) {
        setLanguageState(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const dict = MERGED_TRANSLATIONS[language] || MERGED_TRANSLATIONS.en;

  const t = useCallback(
    (path, params) => {
      const value = getNested(dict, path) ?? getNested(MERGED_TRANSLATIONS.en, path);
      if (typeof value === 'string') return interpolate(value, params);
      return value !== undefined ? value : path;
    },
    [dict]
  );

  const value = useMemo(() => {
    const formatRelativeLocalized = (timestamp, now = Date.now()) => {
      if (!timestamp) return t('common.none');
      const diffSec = Math.round((now - timestamp) / 1000);
      if (diffSec < 45) return t('common.justNow');
      const diffMin = Math.round(diffSec / 60);
      if (diffMin < 60) return t('common.minutesAgo', { count: diffMin });
      const diffHr = Math.round(diffMin / 60);
      if (diffHr < 24) return t('common.hoursAgo', { count: diffHr });
      const diffDay = Math.round(diffHr / 24);
      return t('common.daysAgo', { count: diffDay });
    };

    const getZoneLabel = (zone) => dict.zones?.[zone] || zone;
    const getActivityLabel = (activity) => dict.activities?.[activity] || activity;
    const getCategoryLabel = (categoryId, fallback) =>
      dict.hazardCategories?.[categoryId] || fallback || categoryId;
    const getSeverityLabel = (sev) => dict.severity?.[sev] || sev;
    const getStatusLabel = (status) => {
      if (status === 'resolved') return t('common.resolved');
      if (status === 'acknowledged') return t('common.acknowledged');
      return t('common.open');
    };
    const getTradeLabel = (trade) => dict.officer?.trades?.[trade] || trade;
    const getWorkerLanguageLabel = (langStr) => dict.officer?.languages?.[langStr] || langStr;
    const getIncidentField = (inc, field) => {
      const seedEntry = dict.officer?.seedIncidents?.[inc?.id];
      if (field === 'location') return seedEntry?.location || getZoneLabel(inc?.location);
      if (field === 'description') return seedEntry?.description || inc?.description;
      if (field === 'note') return seedEntry?.note || inc?.officerNote;
      return inc?.[field];
    };
    const getDurationLabel = (minutes) =>
      dict.durations?.[minutes] || `${minutes} ${t('common.minShort')}`;
    const getHazardGuidance = (categoryId) =>
      dict.hazardGuidance?.[categoryId] ||
      dict.hazardGuidance?.other ||
      MERGED_TRANSLATIONS.en.hazardGuidance.other;

    const getContactRoleLabel = (role) => dict.support?.contactRoles?.[role] || role;
    const getContactAvailabilityLabel = (avail) =>
      dict.support?.contactAvailability?.[avail] || avail;

    return {
      language,
      setLanguage,
      languages: SUPPORTED_LANGUAGES,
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
      getDurationLabel,
      getHazardGuidance,
      getContactRoleLabel,
      getContactAvailabilityLabel,
    };
  }, [dict, language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
