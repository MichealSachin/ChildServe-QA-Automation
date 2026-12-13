import { expect, type Frame, type Locator, type Page } from '@playwright/test';
import { envConfig } from '../config/env.config.js';
import type { BiologicalSex, PatientCreateInput } from '../test-data/patients.data.js';
import { scrollTargetIntoView, waitForFrameByUrl } from '../utils/testHelpers.js';
import { BaseFrameComponent } from './base/BaseFrameComponent.js';
import { ModalDialogComponent } from './components/ModalDialogComponent.js';
import { PatientSummaryPage } from './PatientSummaryPage.js';

/**
 * Page Object for the OpenEMR "Search or Add Patient" iframe (`interface/new/new.php`).
 */
export class PatientNewSearchPage extends BaseFrameComponent {
  private readonly modals: ModalDialogComponent;

  constructor(page: Page) {
    super(page, 'iframe[src*="new/new.php"]:visible', 'new/new.php');
    this.modals = new ModalDialogComponent(page);
  }

  public get heading(): Locator {
    return this.frameLocator.getByRole('heading', { name: 'Search or Add Patient' });
  }

  public get titleSelect(): Locator {
    return this.frameLocator.locator('#form_title');
  }

  public get firstNameInput(): Locator {
    return this.frameLocator.locator('#form_fname');
  }

  public get middleNameInput(): Locator {
    return this.frameLocator.locator('#form_mname');
  }

  public get lastNameInput(): Locator {
    return this.frameLocator.locator('#form_lname');
  }

  public get externalIdInput(): Locator {
    return this.frameLocator.locator('#form_pubpid');
  }

  public get dobInput(): Locator {
    return this.frameLocator.locator('#form_DOB');
  }

  public get sexSelect(): Locator {
    return this.frameLocator.locator('#form_sex');
  }

  public get phoneHomeInput(): Locator {
    return this.frameLocator.locator('#form_phone_home');
  }

  public get streetInput(): Locator {
    return this.frameLocator.locator('#form_street');
  }

  public get cityInput(): Locator {
    return this.frameLocator.locator('#form_city');
  }

  public get postalCodeInput(): Locator {
    return this.frameLocator.locator('#form_postal_code');
  }

  public get searchButton(): Locator {
    return this.frameLocator.locator('#search');
  }

  public get createPatientButton(): Locator {
    return this.frameLocator.locator('#create');
  }

  public get contactSectionButton(): Locator {
    return this.frameLocator.getByRole('button', { name: 'Contact', exact: true });
  }

  public get showInactiveAddressesCheckbox(): Locator {
    return this.frameLocator.locator(
      'input[type="checkbox"][id^="show_inactive_addresses_table_edit_addresses_"]',
    );
  }

  public get validationErrorMessages(): Locator {
    return this.frameLocator.locator('.error-message');
  }

  public get errorBorderInputs(): Locator {
    return this.frameLocator.locator('.error-border');
  }

  public get ageInputIfPresent(): Locator {
    return this.frameLocator.locator(
      'input[id="form_age" i], input[name="form_age" i], input[id$="_age" i], input[name$="_age" i]',
    );
  }

  public async waitUntilReady(): Promise<void> {
    await this.waitForFrameReady(envConfig.timeouts.frameLoad);
    await expect(this.heading).toBeVisible({ timeout: envConfig.timeouts.frameLoad });
  }

  public async fillPatientForm(data: Partial<PatientCreateInput>): Promise<void> {
    if (data.title !== undefined) {
      await this.titleSelect.selectOption({ label: data.title });
    }
    if (data.firstName !== undefined) {
      await this.firstNameInput.fill(data.firstName);
    }
    if (data.middleName !== undefined) {
      await this.middleNameInput.fill(data.middleName);
    }
    if (data.lastName !== undefined) {
      await this.lastNameInput.fill(data.lastName);
    }
    if (data.externalId !== undefined) {
      await this.externalIdInput.fill(data.externalId);
    }
    if (data.dob !== undefined) {
      await this.dobInput.fill(data.dob);
      await this.dobInput.press('Tab');
    }
    if (data.sex !== undefined) {
      await this.selectSex(data.sex);
    }
    if (data.phoneHome !== undefined) {
      await this.expandSection('Contact');
      await scrollTargetIntoView(this.phoneHomeInput);
      await this.phoneHomeInput.fill(data.phoneHome);
    }
    if (data.street !== undefined) {
      await this.expandSection('Contact');
      await scrollTargetIntoView(this.streetInput);
      await this.streetInput.fill(data.street);
    }
    if (data.city !== undefined) {
      await this.expandSection('Contact');
      await scrollTargetIntoView(this.cityInput);
      await this.cityInput.fill(data.city);
    }
    if (data.postalCode !== undefined) {
      await this.expandSection('Contact');
      await scrollTargetIntoView(this.postalCodeInput);
      await this.postalCodeInput.fill(data.postalCode);
    }
  }

  public async selectSex(sex: BiologicalSex): Promise<void> {
    await this.sexSelect.selectOption({ label: sex });
  }

  public async expandSection(sectionName: string): Promise<void> {
    const sectionBtn = this.frameLocator.getByRole('button', { name: sectionName, exact: true });
    await scrollTargetIntoView(sectionBtn);
    const targetSelector = await sectionBtn.getAttribute('data-target');
    if (targetSelector) {
      const panel = this.frameLocator.locator(targetSelector);
      const isVisible = await panel.isVisible().catch(() => false);
      if (!isVisible) {
        await sectionBtn.click();
        await expect(panel).toBeVisible({ timeout: envConfig.timeouts.action });
      }
      return;
    }
    const expanded = await sectionBtn.getAttribute('aria-expanded');
    if (expanded !== 'true') {
      await sectionBtn.click();
    }
  }

  public async toggleShowInactiveAddresses(checked: boolean): Promise<void> {
    await this.expandSection('Contact');
    await expect(this.showInactiveAddressesCheckbox).toBeAttached();
    await scrollTargetIntoView(this.showInactiveAddressesCheckbox);
    await expect(this.showInactiveAddressesCheckbox).toBeVisible();
    if (checked) {
      await this.showInactiveAddressesCheckbox.check();
      await expect(this.showInactiveAddressesCheckbox).toBeChecked();
    } else {
      await this.showInactiveAddressesCheckbox.uncheck();
      await expect(this.showInactiveAddressesCheckbox).not.toBeChecked();
    }
  }

  /**
   * Opens the `patient_select.php` modal dialog triggered by the form's Search button.
   */
  public async openSearchPopup(): Promise<Frame> {
    await scrollTargetIntoView(this.searchButton);
    await this.searchButton.click();
    const popupFrame = await this.modals.waitForModalFrame('patient_select.php');
    await expect(popupFrame.locator('table').first()).toBeVisible({
      timeout: envConfig.timeouts.frameLoad,
    });
    return popupFrame;
  }

  public async closeSearchPopup(): Promise<void> {
    await this.modals.closeIframeModal();
  }

  /**
   * Submits invalid/incomplete registration data and returns client-side error messages
   * (waiting on `.error-border` since OpenEMR highlights invalid inputs and populates `.error-message` spans).
   */
  public async submitInvalidAndCollectErrors(
    data: Partial<PatientCreateInput> = {},
  ): Promise<string[]> {
    if (Object.keys(data).length > 0) {
      await this.fillPatientForm(data);
    }
    await scrollTargetIntoView(this.createPatientButton);
    await this.createPatientButton.click();
    await expect(this.errorBorderInputs.first()).toBeVisible({
      timeout: envConfig.timeouts.action,
    });
    const texts = await this.validationErrorMessages.allTextContents();
    return texts.map((t) => t.trim()).filter(Boolean);
  }

  /**
   * Creates a new synthetic patient, confirms the duplicate-check modal (`new_search_popup.php`),
   * and returns the resulting `PatientSummaryPage`.
   */
  public async createNewPatient(data: PatientCreateInput): Promise<PatientSummaryPage> {
    await this.fillPatientForm(data);
    await scrollTargetIntoView(this.createPatientButton);
    await this.createPatientButton.click();

    const confirmFrame = await waitForFrameByUrl(
      this.page,
      'new_search_popup.php',
      envConfig.timeouts.frameLoad,
    );
    const confirmBtn = confirmFrame
      .locator('#confirmCreate')
      .or(confirmFrame.getByRole('button', { name: /Confirm Create New Patient/i }))
      .first();

    await expect(confirmBtn).toBeVisible({ timeout: envConfig.timeouts.frameLoad });
    await confirmBtn.click();

    const summaryPage = new PatientSummaryPage(this.page);
    await summaryPage.waitUntilReady();
    return summaryPage;
  }

  /**
   * Opens the duplicate-check popup and cancels instead of persisting a patient record.
   */
  public async initiateCreateAndCancel(data: PatientCreateInput): Promise<void> {
    await this.fillPatientForm(data);
    await scrollTargetIntoView(this.createPatientButton);
    await this.createPatientButton.click();

    const confirmFrame = await waitForFrameByUrl(
      this.page,
      'new_search_popup.php',
      envConfig.timeouts.frameLoad,
    );
    const cancelBtn = confirmFrame.getByRole('button', { name: 'Cancel', exact: true });
    await expect(cancelBtn).toBeVisible({ timeout: envConfig.timeouts.frameLoad });
    await cancelBtn.click();
  }
}
