import reporter from 'cucumber-html-reporter';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Timestamp for folder + file
const timestamp = new Date().toISOString()
  .replace(/T/, '_')
  .replace(/:/g, '-')
  .replace(/\..+/, '');

const reportDir = path.join(__dirname, 'reports', timestamp);
fs.mkdirSync(reportDir, { recursive: true });

// Create videos directory in report folder
const videosReportDir = path.join(reportDir, 'videos');
fs.mkdirSync(videosReportDir, { recursive: true });

const jsonReportPath = path.join(__dirname, 'reports', 'cucumber-report.json');
const patchedJsonReportPath = path.join(reportDir, `cucumber_report_${timestamp}.json`);

// Patch the cucumber JSON to add videos and screenshot attachments to failed steps
function patchCucumberJsonWithAttachments(jsonPath, outputPath) {
  if (!fs.existsSync(jsonPath)) {
    console.error('Cucumber JSON report not found:', jsonPath);
    return false;
  }
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  
  // Get videos and screenshots
  const videosDir = path.join(__dirname, 'reports', 'videos');
  const screenshotsDir = path.join(__dirname, 'test-results');
  
  let videoFiles = [];
  let screenshotFiles = {};
  
  if (fs.existsSync(videosDir)) {
    const allVideos = fs.readdirSync(videosDir).filter(f => f.endsWith('.webm') || f.endsWith('.mp4'));
    // Videos are now named as: scenario_name_YYYY-MM-DD_HH-mm-ss.webm
    // So we'll keep them in alphabetical order (which preserves timestamp order)
    videoFiles = allVideos.sort();
    console.log(`Found ${videoFiles.length} videos:`);
    videoFiles.forEach((v, i) => {
      console.log(`  ${i}: ${v}`);
    });
  }

  // Recursively find all screenshots in test-results
  function findScreenshots(dir) {
    const screenshots = {};
    if (!fs.existsSync(dir)) return screenshots;
    
    const items = fs.readdirSync(dir, { withFileTypes: true });
    for (const item of items) {
      const fullPath = path.join(dir, item.name);
      if (item.isDirectory()) {
        Object.assign(screenshots, findScreenshots(fullPath));
      } else if (item.name.endsWith('.png') || item.name.endsWith('.jpg') || item.name.endsWith('.jpeg')) {
        screenshots[item.name] = fullPath;
      }
    }
    return screenshots;
  }

  screenshotFiles = findScreenshots(screenshotsDir);

  // Helper to find a video for a scenario - match by scenario name in filename
  function findVideoForScenario(scenarioName) {
    // Videos are named: scenario_name_YYYY-MM-DD_HH-mm-ss.webm
    // So we can match by the scenario name prefix
    const sanitizedName = scenarioName
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_-]/g, '');
    
    console.log(`  🔍 Looking for video with prefix: ${sanitizedName}`);
    
    const found = videoFiles.find(f => {
      const matches = f.startsWith(sanitizedName);
      console.log(`    - Checking "${f}": ${matches ? '✓ MATCH' : '✗ no match'}`);
      return matches;
    });
    
    if (found) {
      console.log(`✓ Video matched by scenario name: "${scenarioName}" -> ${found}`);
      return found;
    }

    console.warn(`✗ No video found for scenario: "${scenarioName}" (looking for: ${sanitizedName}_*.webm)`);
    console.log(`   Available videos: ${videoFiles.join(', ')}`);
    return null;
  }

  // Copy videos to report directory
  function copyVideosToReport() {
    if (!fs.existsSync(videosDir)) return;
    for (const videoFile of videoFiles) {
      try {
        const sourceVideo = path.join(videosDir, videoFile);
        const destVideo = path.join(videosReportDir, videoFile);
        fs.copyFileSync(sourceVideo, destVideo);
        console.log(`Copied video: ${videoFile}`);
      } catch (err) {
        console.warn(`Failed to copy video ${videoFile}: ${err.message}`);
      }
    }
  }

  copyVideosToReport();

  let scenarioCounter = 0;
  let failedScenarioCounter = 0;
  for (const feature of data) {
    if (!feature.elements) continue;
    console.log(`\nProcessing feature: ${feature.name}`);
    for (const scenario of feature.elements) {
      console.log(`  Scenario: ${scenario.name}`);
      
      // Process each step and attach screenshots for failed steps
      if (scenario.steps) {
        for (const step of scenario.steps) {
          if (step.result && step.result.status === 'failed') {
            console.log(`    ✗ Failed step: ${step.name}`);
            // Initialize attachments array if it doesn't exist
            if (!step.embeddings) {
              step.embeddings = [];
            }

            // Find and attach screenshots for this failed step
            const screenshotKeys = Object.keys(screenshotFiles);
            for (const screenshotKey of screenshotKeys) {
              // Try to match screenshot to step name or step index
              if (screenshotKey.toLowerCase().includes(step.keyword.toLowerCase().replace(/\s+/g, ''))) {
                try {
                  const screenshotPath = screenshotFiles[screenshotKey];
                  const screenshotData = fs.readFileSync(screenshotPath, 'base64');
                  step.embeddings.push({
                    data: screenshotData,
                    mime_type: 'image/png',
                    name: `${step.name}-screenshot`
                  });
                  console.log(`      📸 Attached screenshot`);
                } catch (err) {
                  console.warn(`Failed to attach screenshot: ${err.message}`);
                }
              }
            }
          }
        }
      }

      // Add video link to scenario description
      const failed = scenario.steps && scenario.steps.some(step => step.result && step.result.status === 'failed');
      console.log(`  Status: ${failed ? '❌ FAILED' : '✅ PASSED'}`);
      
      if (failed) {
        console.log(`  🎥 Attempting to find video...`);
        const videoFile = findVideoForScenario(scenario.name);
        if (videoFile) {
          const videoUrl = `./videos/${videoFile}`;
          // Use HTML format for clickable link
          const videoLink = `<br/><br/><a href="${videoUrl}" target="_blank" style="color: #0066cc; font-weight: bold;">📹 View Video Recording: ${videoFile}</a>`;
          
          // Also add as an attachment so it appears in the embeddings
          if (!scenario.attachments) {
            scenario.attachments = [];
          }
          scenario.attachments.push({
            data: videoUrl,
            media_type: 'video/webm',
            name: `${scenario.name}-video`
          });
          
          scenario.description = (scenario.description || '') + videoLink;
          console.log(`      ✓ Added video link`);
        } else {
          console.log(`      ✗ Video NOT found`);
        }
        failedScenarioCounter++;
      }
      scenarioCounter++;
    }
  }
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');
  return true;
}

// Patch the JSON report with videos and screenshots
const patched = patchCucumberJsonWithAttachments(jsonReportPath, patchedJsonReportPath);

if (!patched || !fs.existsSync(patchedJsonReportPath)) {
  console.error('Failed to create patched JSON report. Please run tests first with: npm run cucumber');
  process.exit(1);
}

const options = {
  theme: 'bootstrap',
  jsonFile: patchedJsonReportPath,   // patched input JSON with screenshots and videos
  output: path.join(reportDir, `cucumber_report_${timestamp}.html`), // output HTML
  reportSuiteAsScenarios: true,
  launchReport: true
};

reporter.generate(options);
console.log(`✓ HTML report generated: ${path.join(reportDir, `cucumber_report_${timestamp}.html`)}`);