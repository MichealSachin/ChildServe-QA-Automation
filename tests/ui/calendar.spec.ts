import { expect, test } from '../../fixtures/openemr.fixtures.js';

test.describe('P1 - Calendar & Appointments @p1 @regression @calendar', () => {
  test('CAL-001: Calendar iframe loads and switches between Day, Week, and Month views', async ({
    authenticatedShell,
    logger,
  }) => {
    logger.step('Open Calendar module from top navigation');
    const calendarPage = await authenticatedShell.openCalendar();

    await expect(calendarPage.dayViewLink).toBeVisible();
    await expect(calendarPage.weekViewLink).toBeVisible();
    await expect(calendarPage.monthViewLink).toBeVisible();
    await expect(calendarPage.providerListbox).toBeVisible();

    logger.step('Switch to Week and Month views');
    await calendarPage.switchToView('Week');
    await expect(calendarPage.dayViewLink).toBeVisible();

    await calendarPage.switchToView('Month');
    await expect(calendarPage.dayViewLink).toBeVisible();

    await calendarPage.switchToView('Day');
    await expect(calendarPage.providerListbox).toBeVisible();
  });
});
