export default {
   default: {
    require: ["tests/step-definitions/*.ts"],
    format: ["json:reports/cucumber_report.json"],  // <-- JSON output
    publishQuiet: true
  },
  import: [
    'src/test/steps/**/*.ts',
    'src/test/support/**/*.ts' 
  ],
  
  paths: ['src/test/features/**/*.feature'],
  loader: ['ts-node/esm'],
  format: [
    'summary', 
    'progress', 
    'json:reports/cucumber-report.json' // Keeps the data for your HTML report
  ],
  publishQuiet: true
};