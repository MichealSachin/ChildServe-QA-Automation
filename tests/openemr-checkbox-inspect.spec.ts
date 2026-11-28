
import { test, expect, type Frame } from '@playwright/test';

test('OpenEMR - Inspect Show Inactive checkbox', async ({ page }) => {
  test.setTimeout(120000);

  // 1. Open OpenEMR login page
  await page.goto(
    'https://demo.openemr.io/openemr/interface/login/login.php?site=default',
    { waitUntil: 'domcontentloaded' }
  );

  // 2. Wait for login fields
  const username = page.locator('#authUser');
  const password = page.locator('#clearPass');
  const loginButton = page.locator('#login-button');

  await expect(username).toBeVisible({ timeout: 45000 });
  await expect(password).toBeVisible();
  await expect(loginButton).toBeVisible();

  // 3. Login
  await username.fill('admin');
  await password.fill('pass');
  await loginButton.click();

  // 4. Wait for OpenEMR main page
  await expect(page).toHaveURL(/main\/tabs\/main\.php/, {
    timeout: 45000,
  });

  console.log('Login successful');

  // 5. Handle OpenEMR registration dialog if it appears
  const registrationDialog = page.getByRole('dialog');

  try {
    await registrationDialog.waitFor({
      state: 'visible',
      timeout: 5000,
    });

    const askLaterButton = registrationDialog.getByRole(
      'button',
      {
        name: 'Ask again later',
        exact: true,
      }
    );

    if (await askLaterButton.isVisible()) {
      await askLaterButton.click();
      console.log('Registration dialog dismissed');
    }
  } catch {
    console.log('Registration dialog not displayed');
  }

  // 6. Find main menu frame
  const mainFrame = page.frame({
    url: /interface\/main\/tabs\/main\.php/,
  });

  if (!mainFrame) {
    throw new Error('OpenEMR main menu frame was not found');
  }

  // 7. Open Patient menu
  const patientMenu = mainFrame.getByRole('button', {
    name: 'Patient',
    exact: true,
  });

  await expect(patientMenu).toBeVisible();
  await patientMenu.click();

  console.log('Patient menu opened');

  // 8. Click Patient -> New/Search
  const newSearch = mainFrame.getByText('New/Search', {
    exact: true,
  });

  await expect(newSearch).toBeVisible({
    timeout: 15000,
  });

  await newSearch.click();

  console.log('Patient -> New/Search clicked');

  // 9. Find Patient form frame
  let patientFormFrame: Frame | undefined;

  await expect.poll(
    async () => {
      patientFormFrame = undefined;

      for (const frame of page.frames()) {
        const heading = frame.getByRole('heading', {
          name: 'Search or Add Patient',
          exact: true,
        });

        if (await heading.count() > 0) {
          patientFormFrame = frame;
          return true;
        }
      }

      return false;
    },
    {
      timeout: 60000,
      message: 'Patient form frame was not found',
    }
  ).toBe(true);

  if (!patientFormFrame) {
    throw new Error('Patient form frame was not identified');
  }

  console.log('Patient form frame found');

  // 10. Make sure Contact section is expanded
  const contactSection = patientFormFrame.getByRole(
    'button',
    {
      name: 'Contact',
      exact: true,
    }
  );

  await expect(contactSection).toBeVisible();

  const expanded = await contactSection.getAttribute(
    'aria-expanded'
  );

  if (expanded === 'false') {
    await contactSection.click();
  }


  // Step 11: Locate Contact -> Additional Addresses checkbox
  const checkboxSelector =
    'input[type="checkbox"][id^="show_inactive_addresses_table_edit_addresses_"]';

  // Step 12: Find the checkbox in the current frame
  let checkboxChecked: boolean | undefined;

  await expect.poll(
    async () => {
      checkboxChecked = undefined;

      // Re-check current frames instead of keeping a stale frame reference
      for (const frame of page.frames()) {
        const checkbox = frame.locator(checkboxSelector);

        if (await checkbox.count() === 1) {
          checkboxChecked = await checkbox.evaluate(element => {
            return (element as HTMLInputElement).checked;
          });

          return true;
        }
      }

      return false;
    },
    {
      timeout: 30000,
      message: 'Show Inactive checkbox input was not found',
    }
  ).toBe(true);

  // Step 13: Print the checkbox state
  console.log(
    'Checkbox: Contact -> Additional Addresses -> Show Inactive'
  );

  console.log('Checkbox checked:', checkboxChecked);

  // Step 14: Verify checkbox state was successfully read
  expect(typeof checkboxChecked).toBe('boolean');

  console.log('Checkbox inspection completed');
}
)