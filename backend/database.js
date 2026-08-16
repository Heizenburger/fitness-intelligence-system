const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn("Could not read local data.json, initializing fresh store:", err.message);
  }
  return { profiles: {}, protocols: {}, logs: {} };
}

function persistData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.warn("Could not write to local data.json:", err.message);
  }
}

const initial = loadData();

const db = {
  profiles: initial.profiles || {},
  protocols: initial.protocols || {},
  logs: initial.logs || {},
  
  saveProfile(profileId, profileData) {
    this.profiles[profileId] = {
      ...profileData,
      id: profileId,
      updatedAt: new Date().toISOString()
    };
    persistData({ profiles: this.profiles, protocols: this.protocols, logs: this.logs });
    return this.profiles[profileId];
  },

  getProfile(profileId) {
    return this.profiles[profileId] || null;
  },

  saveProtocol(profileId, protocolData) {
    this.protocols[profileId] = {
      protocol: protocolData,
      generatedAt: new Date().toISOString()
    };
    persistData({ profiles: this.profiles, protocols: this.protocols, logs: this.logs });
    return this.protocols[profileId];
  },

  getProtocol(profileId) {
    return this.protocols[profileId] || null;
  },

  addWorkoutLog(profileId, logEntry) {
    if (!this.logs[profileId]) {
      this.logs[profileId] = [];
    }
    const newEntry = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
      timestamp: new Date().toISOString(),
      ...logEntry
    };
    this.logs[profileId].push(newEntry);
    persistData({ profiles: this.profiles, protocols: this.protocols, logs: this.logs });
    return newEntry;
  },

  getWorkoutLogs(profileId) {
    return this.logs[profileId] || [];
  },

  deleteWorkoutLog(profileId, logId) {
    if (!this.logs[profileId]) return false;
    const initialLen = this.logs[profileId].length;
    this.logs[profileId] = this.logs[profileId].filter(l => l.id !== logId);
    persistData({ profiles: this.profiles, protocols: this.protocols, logs: this.logs });
    return this.logs[profileId].length < initialLen;
  }
};

module.exports = db;
