// backend/routes/api.js
const express = require('express');
const router = express.Router();
// Import services
let upload, documentProcessor, aiService, calculator;
let auditLog = [];

try {
  upload = require('../middleware/upload');
  documentProcessor = require('../services/documentProcessor');
  aiService = require('../services/aiService');
  calculator = require('../services/calculator');
  console.log('✅ All services loaded successfully');
} catch (error) {
  console.log('⚠️ Some services not found, using basic routes only');
}

// Store sessions in memory (use Redis in production)
const sessions = new Map();

// Clean up old sessions periodically
setInterval(() => {
  const now = Date.now();
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours
  
  for (const [sessionId, sessionData] of sessions.entries()) {
    if (now - new Date(sessionData.uploadTime).getTime() > maxAge) {
      sessions.delete(sessionId);
      console.log(`🗑️ Cleaned up expired session: ${sessionId}`);
    }
  }
}, 60 * 60 * 1000); // Clean up every hour

// Test route
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Document Dashboard API is working perfectly!',
    timestamp: new Date().toISOString(),
    availableEndpoints: [
      'GET /api/test',
      'POST /api/upload',
      'GET /api/session/:sessionId',
      'POST /api/generate-dashboard'
    ]
  });
});


// Helper function to log uploads
function logAudit(sessionId, sessionData, eventType = 'upload') {
  auditLog.push({
    id: auditLog.length + 1,
    sessionId: sessionId,
    fileName: sessionData.fileName,
    fileType: sessionData.fileType,
    fileSize: sessionData.contentLength,
    timestamp: sessionData.uploadTime || new Date().toISOString(),
    eventType: eventType,
    hasData: sessionData.hasData,
    recordCount: sessionData.data?.length || 0,
    lowQualityRecords: sessionData.lowQualityData?.length || 0,
    status: sessionData.hasData ? 'Success' : 'No Data Found',
    ipAddress: sessionData.ipAddress || 'Unknown'  // ADD THIS
  });
}


// Get all audit logs
router.get('/audit/logs', (req, res) => {
  try {
    console.log('📊 Fetching audit logs, total:', auditLog.length);
    
    const sortedLogs = [...auditLog].sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    );
    
    res.json({
      success: true,
      logs: sortedLogs,
      totalUploads: auditLog.length,
      successfulUploads: auditLog.filter(log => log.hasData).length,
      failedUploads: auditLog.filter(log => !log.hasData).length
    });
  } catch (error) {
    console.error('❌ Audit logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving audit logs'
    });
  }
});

// Get audit statistics
router.get('/audit/stats', (req, res) => {
  try {
    console.log('📈 Fetching audit stats');
    
    const totalUploads = auditLog.length;
    const successfulUploads = auditLog.filter(log => log.hasData).length;
    const failedUploads = auditLog.filter(log => !log.hasData).length;
    
    const fileTypes = {};
    auditLog.forEach(log => {
      fileTypes[log.fileType] = (fileTypes[log.fileType] || 0) + 1;
    });
    
    const totalRecords = auditLog.reduce((sum, log) => sum + (log.recordCount || 0), 0);
    const totalLowQuality = auditLog.reduce((sum, log) => sum + (log.lowQualityRecords || 0), 0);
    
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentActivity = auditLog.filter(log => 
      new Date(log.timestamp) >= sevenDaysAgo
    ).length;
    
    res.json({
      success: true,
      stats: {
        totalUploads,
        successfulUploads,
        failedUploads,
        successRate: totalUploads > 0 ? ((successfulUploads / totalUploads) * 100).toFixed(2) : 0,
        fileTypes,
        totalRecords,
        totalLowQuality,
        recentActivity
      }
    });
  } catch (error) {
    console.error('❌ Audit stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving audit statistics'
    });
  }
});

// Clear audit logs
router.delete('/audit/logs', (req, res) => {
  try {
    const count = auditLog.length;
    auditLog.length = 0;
    
    console.log(`🗑️ Cleared ${count} audit logs`);
    
    res.json({
      success: true,
      message: `Cleared ${count} audit logs`
    });
  } catch (error) {
    console.error('❌ Clear audit logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing audit logs'
    });
  }
});


const getClientIP = (req) => {
   

         let ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || 
         req.headers['x-real-ip'] || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         req.ip ||
         'Unknown';

// Normalize IPv6 localhost to IPv4
if (ip === '::1' || ip === '::ffff:127.0.0.1') {
  ip = '127.0.0.1';
}

return ip;
};





// File upload and processing
if (upload && documentProcessor && aiService) {
 
// Modify upload endpoint to add audit logging
// Modify the upload route to NOT generate dashboard config initially
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const clientIP = getClientIP(req);
    console.log('📄 Processing uploaded file:', req.file.originalname);

    const extractionResult = await documentProcessor.processFile(req.file);
    
    // MODIFIED: Only do data availability check and structure extraction
    // Do NOT generate dashboard config yet
    const analysisResult = await aiService.analyzeDocumentForSchema(
      extractionResult.extractedText, 
      extractionResult.fileName
    );

    const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    if (analysisResult.hasData) {
      const sessionData = {
        fileName: extractionResult.fileName,
        fileType: extractionResult.fileType,
        extractedText: extractionResult.extractedText,
        contentLength: extractionResult.contentLength,
        data: analysisResult.data.data,
        lowQualityData: analysisResult.lowQualityData || [],
        schema: analysisResult.data.schema,
        metadata: analysisResult.data.metadata,
        uploadTime: new Date().toISOString(),
        hasData: true,
        ipAddress: clientIP
      };
      
      sessions.set(sessionId, sessionData);
      logAudit(sessionId, sessionData, 'upload');

      console.log(`✅ Document processed successfully. Session ID: ${sessionId}`);

      res.json({
        success: true,
        sessionId,
        hasData: true,
        message: 'Document processed successfully',
        preview: {
          fileName: extractionResult.fileName,
          fileType: extractionResult.fileType,
          dataRecords: analysisResult.data.data.length,
          lowQualityRecords: analysisResult.lowQualityData?.length || 0,
          confidence: analysisResult.data.metadata.extractionConfidence,
          dimensions: analysisResult.data.schema.dimensions.length,
          measures: analysisResult.data.schema.measures.length
        }
      });
    } else {
      const sessionData = {
        fileName: extractionResult.fileName,
        fileType: extractionResult.fileType,
        extractedText: extractionResult.extractedText,
        contentLength: extractionResult.contentLength,
        uploadTime: new Date().toISOString(),
        hasData: false,
        reason: analysisResult.reason,
        ipAddress: clientIP
      };
      
      sessions.set(sessionId, sessionData);
      logAudit(sessionId, sessionData, 'upload');

      res.json({
        success: true,
        sessionId,
        hasData: false,
        message: 'Document processed but no dashboard data found',
        reason: analysisResult.reason
      });
    }

  } catch (error) {
    console.error('❌ Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing document: ' + error.message
    });
  }
});
} else {
  router.post('/upload', (req, res) => {
    res.status(501).json({
      success: false,
      message: 'Upload service not available. Please check if all files are properly set up.'
    });
  });
}



// Get session data - ADD THIS ROUTE
router.get('/session/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const sessionData = sessions.get(sessionId);

    if (!sessionData) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    res.json({
      success: true,
      data: sessionData
    });

  } catch (error) {
    console.error('❌ Session error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving session'
    });
  }
});

// Generate dashboard
if (calculator) {
  // Modify generate-dashboard endpoint to accept selected fields
// REPLACE the entire /generate-dashboard endpoint
router.post('/generate-dashboard', async (req, res) => {
  try {
    const { sessionId, selectedFields } = req.body;
    const sessionData = sessions.get(sessionId);

    if (!sessionData) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    if (!sessionData.hasData) {
      return res.status(400).json({
        success: false,
        message: 'No dashboard data available for this session',
        reason: sessionData.reason
      });
    }

    console.log(`📊 Generating dashboard for session: ${sessionId}`);
    console.log(`Selected fields:`, selectedFields);

    // Filter data based on selected fields
    const allowedColumns = [
      ...(selectedFields.measures || []),
      ...(selectedFields.dimensions || [])
    ];

    const filteredData = sessionData.data.map(row => {
      const filteredRow = {};
      allowedColumns.forEach(col => {
        if (row.hasOwnProperty(col)) {
          filteredRow[col] = row[col];
        }
      });
      return filteredRow;
    });

    // Generate dashboard config using AI with selected fields
    const dashboardConfig = await aiService.generateDashboardFromSelection(
      filteredData,
      sessionData.schema,
      selectedFields
    );

    // Generate insights using AI
    const insights = await aiService.generateInsights(
      filteredData, 
      {
        measures: sessionData.schema.measures.filter(m => selectedFields.measures?.includes(m.name)),
        dimensions: sessionData.schema.dimensions.filter(d => selectedFields.dimensions?.includes(d.name))
      }
    );

    // Calculate KPIs
    const kpis = calculator.calculateKPIs(filteredData, dashboardConfig.kpis);

    // Generate charts
    const charts = calculator.generateChartConfigs(filteredData, dashboardConfig.charts);

    console.log(`✅ Dashboard generated with ${kpis.length} KPIs and ${charts.length} charts`);

    res.json({
      success: true,
      dashboard: {
        kpis,
        charts,
        insights: insights || dashboardConfig.insights || [],
        summary: dashboardConfig.summary,
        dataInfo: {
          totalRecords: filteredData.length,
          selectedMeasures: selectedFields.measures?.length || 0,
          selectedDimensions: selectedFields.dimensions?.length || 0,
          dataSource: sessionData.metadata?.dataSource || 'document extraction',
          confidence: sessionData.metadata?.extractionConfidence || 'unknown'
        }
      }
    });

  } catch (error) {
    console.error('❌ Dashboard generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating dashboard: ' + error.message
    });
  }
});
} else {
  router.post('/generate-dashboard', (req, res) => {
    res.status(501).json({
      success: false,
      message: 'Dashboard service not available'
    });
  });
}



// Get all sessions (for debugging)
router.get('/sessions', (req, res) => {
  const sessionList = Array.from(sessions.keys()).map(key => {
    const sessionData = sessions.get(key);
    return {
      sessionId: key,
      fileName: sessionData?.fileName,
      fileType: sessionData?.fileType,
      uploadTime: sessionData?.uploadTime,
      hasData: sessionData?.hasData,
      dataRecords: sessionData?.data?.length || 0
    };
  });

  res.json({
    success: true,
    sessions: sessionList,
    totalSessions: sessionList.length
  });
});

// Clear all sessions (for debugging)
router.delete('/sessions', (req, res) => {
  const count = sessions.size;
  sessions.clear();
  
  res.json({
    success: true,
    message: `Cleared ${count} sessions`
  });
});

// Add this route in backend/routes/api.js after existing routes

router.get('/table-data/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const sessionData = sessions.get(sessionId);

    if (!sessionData) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    if (!sessionData.hasData) {
      return res.status(400).json({
        success: false,
        message: 'No data available for this session'
      });
    }

    // Prepare high quality data
    const highQualityData = sessionData.data || [];
    
    // Prepare low quality data (simulated - you can enhance AI service to return this)
    const lowQualityData = sessionData.lowQualityData || [];

    res.json({
      success: true,
      data: {
        highQuality: highQualityData,
        lowQuality: lowQualityData,
        totalRecords: highQualityData.length,
        failedRecords: lowQualityData.length
      }
    });

  } catch (error) {
    console.error('Table data error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving table data'
    });
  }
});


router.get('/raw-data/:sessionId', (req, res) => {
    try {
      const { sessionId } = req.params;
      const sessionData = sessions.get(sessionId);
  
      if (!sessionData) {
        return res.status(404).json({
          success: false,
          message: 'Session not found'
        });
      }
  
      // Return all raw data for debugging
      const rawData = {
        sessionId: sessionId,
        fileName: sessionData.fileName,
        fileType: sessionData.fileType,
        uploadTime: sessionData.uploadTime,
        hasData: sessionData.hasData,
        
        // Raw extracted text from OCR/PDF
        extractedText: sessionData.extractedText,
        extractedTextLength: sessionData.extractedText?.length || 0,
        
        // Structured data (if AI found any)
        structuredData: sessionData.data || null,
        dataRecords: sessionData.data?.length || 0,
        
        // Schema information
        schema: sessionData.schema || null,
        
        // AI analysis metadata
        metadata: sessionData.metadata || null,
        
        // Dashboard configuration
        dashboardConfig: sessionData.dashboardConfig || null,
        
        // Error reason (if no data found)
        reason: sessionData.reason || null,
        
        // Content preview (first 500 characters)
        textPreview: sessionData.extractedText ? 
          sessionData.extractedText.substring(0, 500) + 
          (sessionData.extractedText.length > 500 ? '...' : '') : null
      };
  
      res.json({
        success: true,
        rawData: rawData
      });
  
    } catch (error) {
      console.error('Raw data error:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving raw data'
      });
    }
  });
  
  // Get just the extracted text (useful for debugging OCR)
  router.get('/extracted-text/:sessionId', (req, res) => {
    try {
      const { sessionId } = req.params;
      const sessionData = sessions.get(sessionId);
  
      if (!sessionData) {
        return res.status(404).json({
          success: false,
          message: 'Session not found'
        });
      }
  
      res.json({
        success: true,
        extractedText: sessionData.extractedText,
        fileName: sessionData.fileName,
        fileType: sessionData.fileType,
        textLength: sessionData.extractedText?.length || 0,
        uploadTime: sessionData.uploadTime
      });
  
    } catch (error) {
      console.error('Extracted text error:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving extracted text'
      });
    }
  });

module.exports = router;