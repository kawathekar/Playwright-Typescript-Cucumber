// src/Test/Utils/Utility.ts
import * as path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { After, AfterAll, Before, BeforeAll, Status } from '@cucumber/cucumber';
import { chromium,Browser, BrowserContext, Page } from '@playwright/test';
let browser: Browser;
let scenarioName: string;

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const excelFilePath = path.resolve(__dirname, '../../testdata/Test_Data.xlsx');

export class ExcelReader {
  scenarioMap = new Map<string, Map<string, any>>();
  dataHeaderMap = new Map<string, Map<string, any>>();

  constructor() {
    let rawData: any[][] = [];
    try {
      const workbook = XLSX.readFile(excelFilePath);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      //Data is read as strings to avoid type issues, especially with numbers that might be read as floats  and to preserve leading zeros in things like IDs
      rawData = XLSX.utils.sheet_to_json(sheet, { header: 1,
         blankrows: false,
          raw: false });
    } catch (e) {
      console.warn(`ExcelReader: could not read excel file at ${excelFilePath} — ${e}`);
      return;
    }

    const headers = rawData[0];
    // to get everything from the first data row to the actual last row
    const allDataRows = rawData.slice(1); 
    console.log('ExcelReader: read excel file at', excelFilePath);
    console.log('ExcelReader: headers =', headers);
    console.log('ExcelReader: sample rows =', allDataRows[allDataRows.length - 1]);
    for (let col = 1; col < headers.length; col++) {
      const scenarioName = headers[col];
      const innerMap = new Map<string, any>();

      for (let row = 1; row < rawData.length; row++) {
        const key = rawData[row][0];
        const value = rawData[row][col];
        innerMap.set(key, value);
      }

      this.scenarioMap.set(scenarioName, innerMap);
    }

    for (let row = 1; row < rawData.length; row++) {
      const dataHeader = rawData[row][0];
      const innerMap = new Map<string, any>();

      for (let col = 1; col < headers.length; col++) {
        const scenarioName = headers[col];
        const value = rawData[row][col];
        innerMap.set(scenarioName, value);
      }

      this.dataHeaderMap.set(dataHeader, innerMap);
    }
  }

  getValueByScenario(scenario: string, header: string): any {
    return this.scenarioMap.get(scenario)?.get(header);
  }

  getValueByHeader(header: string, scenario: string): any {
    return this.dataHeaderMap.get(header)?.get(scenario);
  }
}

export function getScenarioName(): string | undefined {
  return scenarioName;
}


After(async function (scenario) {
  // 1. Screenshot Logic
  if (this.page) {
        // 1. Capture Screenshot on failure
        if (scenario.result?.status === Status.FAILED) {
            const screenshot = await this.page.screenshot();
            await this.attach(screenshot, 'image/png');
        }

        // 2. Capture Video
        const video = this.page.video();
        if (video) {
          const videoPath = await video.path();
          // Make the path relative for portability in the report
          const relPath = videoPath.replace(process.cwd() + path.sep, '').replace(/\\/g, '/');
          const videoLink = `<a href="${relPath}" target="_blank">Click to view video</a>`;
          await this.attach(videoLink, 'text/html');
        }

        // IMPORTANT: Close context here to finish the video file
        await this.page.close();
        await this.context.close();
      }
    }
  );
AfterAll(async function () {
    if (browser) await browser.close();
});

// Launch the browser once for the entire test suite
BeforeAll(async function () {
  // Launch ONE browser instance for the whole suite
  browser = await chromium.launch({ headless: false });
});
Before(async function (scenario: any) {
  // Create a fresh context with video recording enabled for THIS scenario
  this.context = await browser.newContext({
    recordVideo: { dir: 'reports/videos/' } // Ensure video recording is active
  });
  this.page = await this.context.newPage();
   scenarioName = scenario.pickle.name;
});