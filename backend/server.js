const express = require('express');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware to parse JSON bodies
app.use(express.json());
const cors = require('cors');
app.use(cors());

const { generateAdaptiveProtocol, handleChatAssistant } = require('./geminiService');
const { createPdfReport } = require('./pdfService');
const db = require('./database');

// API Endpoint for interactive AI Assistant & Plan Modifier
app.post('/api/chat', async (req, res) => {
  try {
    const { userId, message, conversationHistory, currentProtocol, userProfile } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const activeProtocol = currentProtocol || (userId ? db.getProtocol(userId)?.protocol : null);
    const activeProfile = userProfile || (userId ? db.getProfile(userId) : null);

    const result = await handleChatAssistant({
      message,
      conversationHistory: conversationHistory || [],
      currentProtocol: activeProtocol,
      userProfile: activeProfile
    });

    // If the AI updated the protocol and we have a userId, persist it in the database!
    if (result.planModified && result.updatedProtocol && userId) {
      db.saveProtocol(userId, result.updatedProtocol);
    }

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Chat processing failed', details: error.message });
  }
});

// API Endpoint to onboard user and save profile & protocol
app.post('/api/profiles', async (req, res) => {
  try {
    const userData = req.body;
    const userId = userData.userId || 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    
    // Save profile details
    const profile = db.saveProfile(userId, userData);
    
    // Generate adaptive protocol from Gemini
    const protocol = await generateAdaptiveProtocol(userData);
    
    // Save generated protocol
    db.saveProtocol(userId, protocol);
    
    res.status(201).json({
      userId,
      profile,
      protocol
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to onboard profile and generate protocol', details: error.message });
  }
});

// Get user profile
app.get('/api/profiles/:userId', (req, res) => {
  const profile = db.getProfile(req.params.userId);
  if (!profile) {
    return res.status(404).json({ error: 'Profile not found' });
  }
  res.status(200).json(profile);
});

// Get generated protocol
app.get('/api/protocols/:userId', (req, res) => {
  const protocolEntry = db.getProtocol(req.params.userId);
  if (!protocolEntry) {
    return res.status(404).json({ error: 'Protocol not found' });
  }
  res.status(200).json(protocolEntry.protocol);
});

// Save a progressive overload workout log
app.post('/api/logs/:userId', (req, res) => {
  try {
    const logEntry = req.body;
    const newEntry = db.addWorkoutLog(req.params.userId, logEntry);
    res.status(201).json(newEntry);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add log entry', details: error.message });
  }
});

// Get all workout logs for a user
app.get('/api/logs/:userId', (req, res) => {
  try {
    const logs = db.getWorkoutLogs(req.params.userId);
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve logs', details: error.message });
  }
});

// Delete / Unlog a workout log entry
app.delete('/api/logs/:userId/:logId', (req, res) => {
  try {
    const success = db.deleteWorkoutLog(req.params.userId, req.params.logId);
    if (!success) {
      return res.status(404).json({ error: 'Log entry not found' });
    }
    res.status(200).json({ message: 'Log entry deleted successfully', logId: req.params.logId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete log entry', details: error.message });
  }
});

// API Endpoint to generate protocol (Direct generation - legacy support)
app.post('/api/generate-protocol', async (req, res) => {
  try {
    const userData = req.body;
    const protocol = await generateAdaptiveProtocol(userData);
    res.status(200).json(protocol);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate protocol', details: error.message });
  }
});

// API Endpoint to export PDF
app.post('/api/export-pdf', async (req, res) => {
  try {
    let { protocol, userProfile, userId } = req.body;
    
    // If only userId is provided, look up protocol and profile
    if (userId && (!protocol || !userProfile)) {
      const storedProfile = db.getProfile(userId);
      const storedProtocolEntry = db.getProtocol(userId);
      
      if (storedProfile) userProfile = storedProfile;
      if (storedProtocolEntry) protocol = storedProtocolEntry.protocol;
    }
    
    if (!protocol) {
      return res.status(400).json({ error: 'Protocol data is required for PDF generation' });
    }
    if (!userProfile) {
      userProfile = { name: 'Aman Adil', age: 21, gender: 'Male', weight: 75, height: 175 };
    }
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=fitness-protocol.pdf');
    createPdfReport(protocol, userProfile, res);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate PDF', details: error.message });
  }
});

// Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Adaptive Fitness & Nutrition Intelligence System Backend is running smoothly',
    timestamp: new Date().toISOString()
  });
});

// Default Route
app.get('/', (req, res) => {
  res.send('Welcome to the Adaptive Fitness & Nutrition Intelligence System Backend API');
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


