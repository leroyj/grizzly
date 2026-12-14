import { Given, When, Then, After, AfterAll, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { Builder, By } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';
import { expect } from 'chai';

// Page loads can take a few seconds on CI.
setDefaultTimeout(30_000);

let driver;

function getDriver() {
  if (!driver) {
    const options = new chrome.Options();
    if (process.env.HEADED !== '1') {
      options.addArguments(
        '--headless=new',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--window-size=1280,1024',
      );
    }
    // Selenium Manager resolves the matching chromedriver automatically.
    driver = new Builder().forBrowser('chrome').setChromeOptions(options).build();
  }
  return driver;
}

Given('I go to the page {string}', async function (url) {
  await getDriver().get(url);
});

When('I do nothing', function () {
  return true;
});

Then(
  'I should see the homepage with the copyright {string} at the footer',
  async function (copyright) {
    const element = await getDriver().findElement(By.id('footer'));
    const elementText = await element.getText();
    console.log('Copyright: ' + elementText);
    expect(elementText).to.include(copyright);
  },
);

Then(
  "I shouldn't see the homepage with the copyright {string} at the footer",
  async function (copyright) {
    const element = await getDriver().findElement(By.id('footer'));
    const elementText = await element.getText();
    console.log('Copyright: ' + elementText);
    expect(elementText).to.not.include(copyright);
  },
);

After(async function (scenario) {
  if (scenario.result?.status === Status.FAILED && driver) {
    const screenshot = await driver.takeScreenshot();
    this.attach(Buffer.from(screenshot, 'base64'), 'image/png');
  }
});

AfterAll(async function () {
  if (driver) {
    await driver.quit();
    driver = undefined;
  }
});
