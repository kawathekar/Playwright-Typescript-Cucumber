// This script patches the Cucumber HTML report to convert plain video paths into clickable links.
// Usage: node patch-cucumber-report.js

const fs = require('fs');
const path = require('path');

const reportPath = path.join(__dirname, 'reports', 'cucumber-report.html');

let html = fs.readFileSync(reportPath, 'utf8');

// Regex to match the video path in <pre> tags
const videoRegex = /<pre[^>]*>Video saved at: ([^<\s]+\.webm)<\/pre>/g;

html = html.replace(videoRegex, (match, videoPath) => {
  // Normalize slashes
  let relPath = videoPath.replace(/\\/g, '/');
  // 2. Find the part AFTER 'reports/' 
  // We want the link to start directly with 'videos/...'
  const marker = 'reports/';
  const idx = relPath.lastIndexOf(marker);
  
  if (idx !== -1) {
    // This extracts everything after 'reports/' (e.g., "videos/name.webm")
    relPath = relPath.substring(idx + marker.length);
  }

  // 3. Return the link without adding 'reports/' back in
  return `<pre><a href="${relPath}" target="_blank">Click to view video</a></pre>`;
});

fs.writeFileSync(reportPath, html, 'utf8');
console.log('Patched cucumber-report.html: video links are now clickable.');
