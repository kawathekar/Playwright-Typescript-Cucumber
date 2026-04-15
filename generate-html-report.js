const reporter = require('cucumber-html-reporter');
const fs = require('fs');
const path = require('path');

// Timestamp for folder + file
const timestamp = new Date().toISOString()
  .replace(/T/, '_')
  .replace(/:/g, '-')
  .replace(/\..+/, '');

const reportDir = path.join(__dirname, 'reports', timestamp);
fs.mkdirSync(reportDir, { recursive: true });

const jsonReportPath = path.join(__dirname, 'reports', 'cucumber_report.json');
const patchedJsonReportPath = path.join(reportDir, `cucumber_report_${timestamp}.json`);

// Patch the cucumber JSON to add video links for failed scenarios
function patchCucumberJsonWithVideos(jsonPath, outputPath) {
  if (!fs.existsSync(jsonPath)) {
    console.error('Cucumber JSON report not found:', jsonPath);
    return false;
  }
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  const videosDir = path.join(__dirname, 'reports', 'videos');
  let videoFiles = [];
  if (fs.existsSync(videosDir)) {
    videoFiles = fs.readdirSync(videosDir).filter(f => f.endsWith('.webm') || f.endsWith('.mp4'));
  }

  // Helper to find a video for a scenario (by name or index)
  function findVideoForScenario(scenarioName, scenarioIndex) {
    // Try to match by scenario name in filename
    let found = videoFiles.find(f => f.toLowerCase().includes(scenarioName.toLowerCase().replace(/\s+/g, '')));
    if (found) return found;
    // Fallback: by index
    return videoFiles[scenarioIndex] || null;
  }

  let scenarioCounter = 0;
  for (const feature of data) {
    if (!feature.elements) continue;
    for (const scenario of feature.elements) {
      const failed = scenario.steps && scenario.steps.some(step => step.result && step.result.status === 'failed');
      if (failed) {
        // Try to find a video for this scenario
        const videoFile = findVideoForScenario(scenario.name, scenarioCounter);
        if (videoFile) {
          const videoUrl = `./videos/${videoFile}`;
          // Add to scenario description or embed as a custom step
          scenario.description = (scenario.description || '') + `\n[Video for failed scenario](${videoUrl})`;
        }
      }
      scenarioCounter++;
    }
  }
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');
  return true;
}

// Patch the JSON report
patchCucumberJsonWithVideos(jsonReportPath, patchedJsonReportPath);

const options = {
  theme: 'bootstrap',
  jsonFile: patchedJsonReportPath,   // patched input JSON
  output: path.join(reportDir, `cucumber_report_${timestamp}.html`), // output HTML
  reportSuiteAsScenarios: true,
  launchReport: true
};

reporter.generate(options);