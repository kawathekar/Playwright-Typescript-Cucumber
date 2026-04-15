// pages/LoginPage.ts
import { setWorldConstructor } from '@cucumber/cucumber';
import { Page } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}


  async enterUsername(username: string) {
    await this.page.locator('input[name="username"]').fill(username);
  }

  async enterPassword(password: string) {
    await this.page.locator('input[name="password"]').fill(password);
  }

  async clickLogin() {
    await this.page.locator('button[type="submit"]').click();
  }

  async isLoggedIn(): Promise<boolean> {
    return await this.page.isVisible('#dashboard');
  }
}
/* class CustomWorld { page!: Page; }
setWorldConstructor(CustomWorld); */