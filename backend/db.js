// In-memory data store for profiles and logged exercises
// This provides serverless and local developer stability without requiring external Supabase setups upfront,
// while being fully ready to scale to an active database.

const userProfiles = {};
const progressiveLogs = {};

module.exports = {
  userProfiles,
  progressiveLogs
};
