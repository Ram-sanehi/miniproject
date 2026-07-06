import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

export const generatePDFReport = async (reportData) => {
  try {
    const {
      patientName,
      scanDate,
      disease,
      confidence,
      severity,
      recommendation,
      scientificName,
      description,
      treatment,
      prevention,
      imageUrl
    } = reportData;

    const getSeverityColor = (sev) => {
      switch (sev?.toLowerCase()) {
        case 'mild': return '#4CAF50';
        case 'moderate': return '#FF9800';
        case 'severe': return '#f44336';
        case 'high': return '#f44336';
        case 'low': return '#4CAF50';
        default: return '#888888';
      }
    };
    const severityColor = getSeverityColor(severity);

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
              background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
              min-height: 100vh;
              padding: 30px 20px;
              color: #ffffff;
            }
            .container {
              max-width: 650px;
              margin: 0 auto;
              background: rgba(255, 255, 255, 0.05);
              border-radius: 20px;
              overflow: hidden;
              border: 1px solid rgba(0, 191, 165, 0.3);
            }

            /* Header */
            .header {
              background: linear-gradient(135deg, rgba(0, 191, 165, 0.2) 0%, rgba(0, 191, 165, 0.05) 100%);
              padding: 30px 25px;
              text-align: center;
              border-bottom: 2px solid #00BFA5;
            }
            .logo {
              font-size: 28px;
              font-weight: bold;
              color: #00BFA5;
              margin-bottom: 5px;
            }
            .tagline {
              font-size: 13px;
              color: #888;
              letter-spacing: 1px;
            }

            /* Report Title */
            .report-title {
              padding: 20px 25px;
              background: rgba(0, 191, 165, 0.1);
            }
            .report-title h1 {
              font-size: 22px;
              font-weight: 600;
              color: #ffffff;
              text-align: center;
            }

            /* Main Content */
            .content {
              padding: 25px;
            }

            /* Diagnosis Box */
            .diagnosis-box {
              background: rgba(0, 191, 165, 0.15);
              border-radius: 16px;
              padding: 20px;
              margin-bottom: 20px;
              border-left: 4px solid #00BFA5;
            }
            .diagnosis-label {
              font-size: 12px;
              color: #00BFA5;
              text-transform: uppercase;
              letter-spacing: 1px;
              margin-bottom: 8px;
              font-weight: 600;
            }
            .disease-name {
              font-size: 26px;
              font-weight: bold;
              color: #ffffff;
              margin-bottom: 8px;
            }
            .scientific-name {
              font-size: 14px;
              color: #00BFA5;
              font-style: italic;
              margin-bottom: 15px;
            }
            .metrics {
              display: flex;
              gap: 15px;
            }
            .metric-badge {
              flex: 1;
              background: rgba(0, 191, 165, 0.2);
              border-radius: 10px;
              padding: 12px;
              text-align: center;
            }
            .metric-value {
              font-size: 24px;
              font-weight: bold;
              color: #00BFA5;
            }
            .metric-label {
              font-size: 11px;
              color: #888;
              margin-top: 4px;
              text-transform: uppercase;
            }
            .severity-badge {
              display: inline-block;
              padding: 6px 18px;
              border-radius: 20px;
              font-size: 13px;
              font-weight: 600;
              margin-top: 12px;
              background: ${severityColor};
              color: white;
            }

            /* Info Section */
            .info-section {
              background: rgba(255, 255, 255, 0.05);
              border-radius: 12px;
              padding: 15px 20px;
              margin-bottom: 20px;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              padding: 10px 0;
              border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            }
            .info-row:last-child {
              border-bottom: none;
            }
            .info-label {
              color: #888;
              font-size: 13px;
            }
            .info-value {
              color: #ffffff;
              font-weight: 500;
              font-size: 13px;
              text-align: right;
            }

            /* Description Section */
            .description-section {
              background: rgba(255, 255, 255, 0.03);
              border-radius: 12px;
              padding: 18px;
              margin-bottom: 15px;
            }
            .section-title {
              font-size: 15px;
              font-weight: 600;
              color: #00BFA5;
              margin-bottom: 10px;
              display: flex;
              align-items: center;
              gap: 8px;
            }
            .section-content {
              font-size: 13px;
              color: #cccccc;
              line-height: 1.7;
            }

            /* Treatment Box */
            .treatment-box {
              background: rgba(0, 191, 165, 0.1);
              border-radius: 12px;
              padding: 18px;
              margin-bottom: 15px;
            }
            .treatment-box .section-title {
              margin-bottom: 12px;
            }
            .tip-item {
              display: flex;
              align-items: flex-start;
              gap: 10px;
              margin-bottom: 10px;
            }
            .tip-item:last-child {
              margin-bottom: 0;
            }
            .tip-icon {
              font-size: 16px;
              margin-top: 2px;
            }
            .tip-text {
              font-size: 13px;
              color: #cccccc;
              line-height: 1.6;
              flex: 1;
            }

            /* Prevention Box */
            .prevention-box {
              background: rgba(76, 175, 80, 0.1);
              border-radius: 12px;
              padding: 18px;
              margin-bottom: 15px;
              border-left: 3px solid #4CAF50;
            }

            /* Doctor Notice */
            .doctor-notice {
              background: rgba(244, 67, 54, 0.1);
              border-radius: 12px;
              padding: 18px;
              margin-bottom: 20px;
              border: 1px solid rgba(244, 67, 54, 0.2);
            }
            .doctor-notice .section-title {
              color: #f44336;
              margin-bottom: 12px;
            }
            .warning-list {
              margin-left: 8px;
            }
            .warning-item {
              display: flex;
              align-items: flex-start;
              gap: 10px;
              margin-bottom: 8px;
              font-size: 13px;
              color: #cccccc;
            }
            .warning-item:last-child {
              margin-bottom: 0;
            }

            /* Footer */
            .footer {
              background: rgba(0, 0, 0, 0.3);
              padding: 20px 25px;
              text-align: center;
              border-top: 1px solid rgba(255, 255, 255, 0.1);
            }
            .footer-text {
              font-size: 11px;
              color: #666;
              line-height: 1.6;
            }
            .disclaimer {
              margin-top: 12px;
              padding-top: 12px;
              border-top: 1px solid rgba(255, 255, 255, 0.05);
              font-size: 10px;
              color: #555;
              font-style: italic;
            }
            .generated-date {
              margin-top: 10px;
              font-size: 10px;
              color: #444;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <!-- Header -->
            <div class="header">
              <div class="logo">🔬 Dermalynx AI</div>
              <div class="tagline">YOUR SKIN HEALTH ASSISTANT</div>
            </div>

            <!-- Report Title -->
            <div class="report-title">
              <h1>📋 Comprehensive Skin Analysis Report</h1>
            </div>

            <div class="content">
              <!-- Diagnosis Box -->
              <div class="diagnosis-box">
                <div class="diagnosis-label">Diagnosis Result</div>
                <div class="disease-name">${disease || 'Not Available'}</div>
                ${scientificName ? `<div class="scientific-name">🧬 ${scientificName}</div>` : ''}

                <div class="metrics">
                  <div class="metric-badge">
                    <div class="metric-value">${confidence || 'N/A'}%</div>
                    <div class="metric-label">Confidence</div>
                  </div>
                </div>

                ${severity ? `<div><span class="severity-badge">${severity}</span></div>` : ''}
              </div>

              <!-- Patient Info -->
              <div class="info-section">
                <div class="info-row">
                  <span class="info-label">Patient Name</span>
                  <span class="info-value">${patientName || 'Not Provided'}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Scan Date & Time</span>
                  <span class="info-value">${scanDate ? new Date(scanDate).toLocaleString() : 'Not Available'}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Report ID</span>
                  <span class="info-value">#${Date.now().toString().slice(-8)}</span>
                </div>
              </div>

              <!-- Description -->
              ${description ? `
              <div class="description-section">
                <div class="section-title">
                  📖 About This Condition
                </div>
                <div class="section-content">${description}</div>
              </div>
              ` : ''}

              <!-- Treatment -->
              ${(treatment || recommendation) ? `
              <div class="treatment-box">
                <div class="section-title">
                  💊 Treatment & Care Recommendations
                </div>
                <div class="tip-item">
                  <span class="tip-icon">🏥</span>
                  <span class="tip-text">${treatment || recommendation}</span>
                </div>
              </div>
              ` : ''}

              <!-- Prevention -->
              ${prevention ? `
              <div class="prevention-box">
                <div class="section-title">
                  🛡️ Prevention Tips
                </div>
                <div class="section-content">${prevention}</div>
              </div>
              ` : ''}

              <!-- When to See Doctor -->
              <div class="doctor-notice">
                <div class="section-title">
                  ⚠️ When to See a Dermatologist
                </div>
                <div class="warning-list">
                  <div class="warning-item">
                    <span>•</span>
                    <span>If symptoms worsen or spread to other areas</span>
                  </div>
                  <div class="warning-item">
                    <span>•</span>
                    <span>If over-the-counter treatments don't show improvement</span>
                  </div>
                  <div class="warning-item">
                    <span>•</span>
                    <span>If the affected area becomes painful, swollen, or bleeds</span>
                  </div>
                  <div class="warning-item">
                    <span>•</span>
                    <span>For proper diagnosis and personalized treatment plan</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Footer -->
            <div class="footer">
              <div class="footer-text">
                Thank you for using Dermalynx AI for your skin health analysis.
              </div>
              <div class="disclaimer">
                DISCLAIMER: This report is generated by an AI system for informational purposes only.
                It does not constitute medical advice, diagnosis, or treatment. Always seek the advice
                of a qualified dermatologist or healthcare provider with any questions regarding a
                medical condition. Never disregard professional medical advice or delay seeking it
                because of something you have read in this report.
              </div>
              <div class="generated-date">
                Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    // Generate PDF
    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
    });

    return {
      success: true,
      uri,
    };
  } catch (error) {
    console.error('PDF Generation Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate PDF',
    };
  }
};

export const sharePDF = async (uri) => {
  try {
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Skin Analysis Report',
        UTI: 'com.adobe.pdf',
      });
      return { success: true };
    } else {
      return {
        success: false,
        error: 'Sharing is not available on this device',
      };
    }
  } catch (error) {
    console.error('Share Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to share PDF',
    };
  }
};

export const saveReportToHistory = async (reportData, AsyncStorage) => {
  try {
    const existingData = await AsyncStorage.getItem('reports');
    const reports = existingData ? JSON.parse(existingData) : [];
    reports.unshift(reportData);
    await AsyncStorage.setItem('reports', JSON.stringify(reports));
    return { success: true };
  } catch (error) {
    console.error('Save Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to save report',
    };
  }
};
