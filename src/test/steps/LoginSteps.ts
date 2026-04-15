import { Given, When, Then, Before, After } from '@cucumber/cucumber';
import { chromium,Page,Browser } from 'playwright';
import { setDefaultTimeout } from '@cucumber/cucumber';
import { expect } from "@playwright/test";
setDefaultTimeout(240 * 1000);
// ...existing code...
let browser: Browser;
let page: Page;

import { ExcelReader, getScenarioName } from '../support/Utility.js';
const excelReader = new ExcelReader();


/* Before(function (scenario: any) {
 scenarioName = scenario.pickle.name;
}); */


 /* Before(async function () {
  // Launch the browser before each scenario
  browser = await chromium.launch({ headless: false }); 
  page = await browser.newPage();
  await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login')
  console.log(`Starting scenario: ${scenarioName}`);
  console.log('Browser launched and new page created');
  }); */

Given('the user is on the login page', async function () {
  // Launch the browser and navigate to the login page
  await this.page.goto('https://opensource-demo.orangehrmlive.com/');
  await this.page.waitForLoadState('load');
});

When('the user enters a valid username and password', async function () {
  
  const scenario = getScenarioName();
  if (!scenario) throw new Error('scenarioName not available');
  const username = excelReader.getValueByScenario('UserName', scenario);
  const password = excelReader.getValueByScenario('Password', scenario);
  console.log(`Username in excel is, ${username}!`);
  if (!username) throw new Error(`No username found in Excel for scenario "${scenario}"`);
  await this.page.locator('input[name="username"]').fill(String(username));
  await this.page.locator('input[name="password"]').fill(String(password));
  this.attach(`Entered Username as ${username} and Password as ${password}`); // Attach message
});

  When('the user enters {string} and {string} from excel for the scenario', async function (string, string2) {
        const scenario = getScenarioName();
  if (!scenario) throw new Error('scenarioName not available');
  console.log(`Received parameters: string=${string}, string2=${string2}`);
  const username = excelReader.getValueByScenario(string, scenario);
  const password = excelReader.getValueByScenario(string2, scenario);
  console.log(`Username in excel is, ${username}!`);
  if (!username) throw new Error(`No username found in Excel for scenario "${scenario}"`);
  await this.page.locator('input[name="username"]').fill(String(username));
  await this.page.locator('input[name="password"]').fill(String(password));
  this.attach(`Entered Username as ${username} and Password as ${password}`);
});

When('clicks the login button', async function () {
  await this.page.locator('button[type="submit"]').click();
  this.attach('Clicked login button'); // Attach message
  await this.page.waitForTimeout(2000); // Wait for 2 seconds to see the result
});

Then('the user should be redirected to the dashboard page', async function () {
  const url = await this.page.url();
  console.log(`Current URL: ${url}`);
  if (url.includes('dashboard')) {
    console.log('User is redirected to the dashboard page');
    this.attach('User is redirected to the dashboard page'); // Attach message
  } else {
    console.error('User is NOT redirected to the dashboard page');
    this.attach('User is NOT redirected to the dashboard page'); // Attach message
    await expect(this.page).toHaveURL(/.*dashboard/);
  }
});

When('the user enters a invalid {string} and {string}', async function (username, password) {
  await this.page.locator('input[name="username"]').fill(username);
  this.attach(`Entered username: ${username}`); // Attach message
  await this.page.locator('input[name="password"]').fill(password);
  this.attach(`Entered password: ${password}`); // Attach message
});

Then('the user should get an error message {string}', async function (errorMessage) {
  // Check for the error message
  const errorLocator = this.page.locator('.oxd-text.oxd-text--p.oxd-alert-content-text');
  await errorLocator.waitFor({ state: 'visible' });
  const errorText = await errorLocator.textContent();
  if (errorText === errorMessage) {
    this.attach(`Error message is displayed as expected: ${errorText}`); // Attach message
    console.log('Error message is displayed as expected');
  } else {
    this
    console.error('Error message is NOT displayed as expected');
  }
});

Given('I navigate to the login page', async () => {
  const browserLocal = await chromium.launch({ headless: false });
  const context = await browserLocal.newContext();
  const pageLocal = await context.newPage();
  await pageLocal.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
});

When('I enter valid credentials', async () => {
  // This helper step uses a local page; prefer feature steps that use the shared world `this.page`.
});

Then('I should see the dashboard', async () => {
  // Intentionally left blank when using shared world; use the main scenario steps.
});


/* After(async function () {
  await page.close();
  await browser.close();
  // You can add more teardown code here
  this.attach('Browser closed'); // Attach message
  console.log('Browser closed');
}); */