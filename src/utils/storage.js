import { createSeedMiningData, createSeedState } from '../data/seedData';

export const STORAGE_KEY = 'soniq_prototype_state_v1';

// Safely hydrate older saved localStorage states with newly added prototype fields
function hydrateState(parsed) {
  const seedMining = createSeedMiningData();
  const baseSeed = createSeedState();

  return {
    ...baseSeed,
    ...parsed,
    incidents: Array.isArray(parsed.incidents)
      ? parsed.incidents.map((inc) => ({
          syncStatus: 'synced_local',
          deliveryConfirmed: false,
          ...inc,
        }))
      : baseSeed.incidents,
    checkInLogs: Array.isArray(parsed.checkInLogs) ? parsed.checkInLogs : baseSeed.checkInLogs,
    echoActivityLogs: Array.isArray(parsed.echoActivityLogs)
      ? parsed.echoActivityLogs
      : baseSeed.echoActivityLogs,
    acknowledgedAlerts: Array.isArray(parsed.acknowledgedAlerts)
      ? parsed.acknowledgedAlerts
      : [],
    miningZones: Array.isArray(parsed.miningZones) ? parsed.miningZones : seedMining.miningZones,
    machineryReports: Array.isArray(parsed.machineryReports)
      ? parsed.machineryReports
      : seedMining.machineryReports,
    excavationHazards: Array.isArray(parsed.excavationHazards)
      ? parsed.excavationHazards
      : seedMining.excavationHazards,
  };
}

export function loadAppState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.incidents)) {
      const seed = createSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return hydrateState(parsed);
  } catch {
    return createSeedState();
  }
}

export function saveAppState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota / private mode failures in prototype
  }
}

export function resetAppState() {
  const seed = createSeedState();
  saveAppState(seed);
  return seed;
}
