# OpenEMR Login Configuration Verification

This record covers the checks run after connecting `OPENEMR_SITE` to UI and API login and making both layers use the same base URL. The focused check used headless Chromium with a simulated login page and a mocked API request context. Live OpenEMR authentication and the full regression suite remain unverified by this run.

## Checks performed

| Check | What it verified | Observed result |
| --- | --- | --- |
| TypeScript static check | The configuration, page objects, API client, and test sources pass TypeScript validation. | Passed. Exit code `0`. |
| Playwright test discovery | Playwright loads the project configuration and discovers specs for Chromium, Firefox, and WebKit. | 132 test entries across 13 spec files. |
| Default site routing | With no overrides, the browser login and API requests use the demo base URL and the `default` site. REST and OAuth paths also use `default`. | Passed with simulated responses. |
| Custom site routing | With site `training+qa` and base URL `https://openemr.invalid/qa/openemr`, browser login and API requests keep `/qa/openemr/` in the path. Login requests use the configured site, and REST and OAuth encode the `+` as `%2B`. | Passed with simulated responses. |

See the [Project Overview](../Documentation/Project-Overview.md) for the full test suite and execution commands.

## Step 1. Prepare the workspace

Open PowerShell in the repository root. Use your own checkout path if it differs from the one below. The checks were verified with Node.js `v26.13.0`. Use Node.js 26 for the reproduction script, which loads the project's TypeScript modules directly.

~~~powershell
Set-Location -LiteralPath 'D:\Learn\ChildServe-QA-Automation'
node --version
~~~

Install the locked dependencies and the Chromium browser if they are missing from your setup.

~~~powershell
npm.cmd ci
node .\node_modules\playwright\cli.js install chromium
~~~

## Step 2. Run the TypeScript check

~~~powershell
node .\node_modules\typescript\bin\tsc --noEmit
~~~

A successful check has no diagnostic output. Run `$LASTEXITCODE` immediately after the command to confirm it returned `0`.

## Step 3. List the Playwright tests

~~~powershell
node .\node_modules\playwright\cli.js test --list --reporter=list
~~~

The verified checkout ended with `Total: 132 tests in 13 files`. This command lists the cases registered for each browser project. The count can change as specs are added or removed.

## Step 4. Reproduce the two login routing checks

Paste the entire block into the same PowerShell window. Each scenario runs in a separate Node.js process so it loads its own environment settings. The browser receives a local HTML response from Playwright routing. The API mock records the login requests and form fields, and the script verifies the REST and OAuth paths. Both scenarios use placeholder credentials and send zero requests to an OpenEMR server.

### Worked example for the custom site

Use a test case with a specific input, an action, and a result you can observe. In the script below, these parts correspond to setting the environment, opening the page or calling the client, and checking the URL with an assertion.

1. **Arrange the input.** Set `OPENEMR_SITE` to `training+qa` and `OPENEMR_BASE_URL` to `https://openemr.invalid/qa/openemr`. The site includes a character that needs URL encoding, and the base URL ends without a slash. The expected normalized base is `https://openemr.invalid/qa/openemr/`.
2. **Act in the browser.** Call `LoginPage.open()`. Playwright supplies a small login page with Username, Password, and Login controls. Check that the browser opened `/qa/openemr/interface/login/login.php` and that the decoded `site` value is `training+qa`.
3. **Act through the API client.** Call `authenticateWebSession()` with placeholder credentials. Check that the mock recorded a GET to the login page followed by a POST to `/qa/openemr/interface/main/main_screen.php`. Check that both URLs use the same site, the POST includes `auth=login`, and its form carries the placeholder username and password.
4. **Assert the additional endpoint paths.** Check that the REST path ends in `apis/training%2Bqa/api/patient` and the OAuth path ends in `oauth2/training%2Bqa/token`. The default scenario checks the same behavior with `site=default` and the demo base URL.

An assertion is a comparison of the observed result with an expected value. In this script, `verifyUrl` checks the origin, path, and query parameters separately so a failure points to the part of the URL that differs.

~~~powershell
$loginVerification = @'
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { chromium } from '@playwright/test';

const useDefault = process.argv[2] === 'default';
const site = useDefault ? 'default' : 'training+qa';
const base = useDefault
  ? 'https://demo.openemr.io/openemr/'
  : 'https://openemr.invalid/qa/openemr/';

if (useDefault) {
  delete process.env.OPENEMR_BASE_URL;
  delete process.env.OPENEMR_SITE;
} else {
  process.env.OPENEMR_BASE_URL = base.slice(0, -1);
  process.env.OPENEMR_SITE = site;
}

// The project uses .js import paths for its TypeScript source files.
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (
        error.code !== 'ERR_MODULE_NOT_FOUND' ||
        !specifier.startsWith('.') ||
        !specifier.endsWith('.js')
      ) {
        throw error;
      }
      return nextResolve(specifier.slice(0, -3) + '.ts', context);
    }
  },
});

const { default: config } = await import('./playwright.config.ts');
const { envConfig } = await import('./config/env.config.ts');
const { LoginPage } = await import('./pages/LoginPage.ts');
const { OpenEmrApiClient } = await import('./API-Testing/clients/OpenEmrApiClient.ts');
const { API_ENDPOINTS } = await import('./API-Testing/data/api-test-data.ts');

assert.equal(config.use.baseURL, base);
assert.equal(envConfig.baseUrl, base);
assert.equal(envConfig.site, site);

function verifyUrl(requestUrl, expectedPath, expectedQuery) {
  const url = new URL(requestUrl);
  const expected = new URL(expectedPath, base);
  assert.equal(url.origin, expected.origin);
  assert.equal(url.pathname, expected.pathname);
  assert.deepEqual(Object.fromEntries(url.searchParams), expectedQuery);
}

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ baseURL: config.use.baseURL });
  await context.route('**/*', route => route.fulfill({
    contentType: 'text/html',
    body: [
      '<label for="user">Username</label><input id="user">',
      '<label for="pass">Password</label><input id="pass" type="password">',
      '<button>Login</button>',
    ].join(''),
  }));
  const page = await context.newPage();
  await new LoginPage(page).open();
  verifyUrl(page.url(), 'interface/login/login.php', { site });
} finally {
  await browser.close();
}

const calls = [];
const request = {
  async get(url) {
    calls.push({ method: 'GET', url });
  },
  async post(url, options) {
    calls.push({ method: 'POST', url, options });
  },
};

const credentials = { username: 'fixture-user', password: 'fixture-password' };
await new OpenEmrApiClient(request).authenticateWebSession(credentials);

assert.deepEqual(calls.map(({ method }) => method), ['GET', 'POST']);
verifyUrl(calls[0].url, 'interface/login/login.php', { site });
verifyUrl(calls[1].url, 'interface/main/main_screen.php', { auth: 'login', site });
assert.equal(calls[1].options.form.authUser, credentials.username);
assert.equal(calls[1].options.form.clearPass, credentials.password);

const sitePath = useDefault ? 'default' : 'training%2Bqa';
verifyUrl(new URL(API_ENDPOINTS.REST_PATIENT, base), 'apis/' + sitePath + '/api/patient', {});
verifyUrl(new URL(API_ENDPOINTS.OAUTH_TOKEN, base), 'oauth2/' + sitePath + '/token', {});

console.log('Passed: ' + (useDefault
  ? 'default target'
  : 'custom site and subdirectory without trailing slash'));
'@

$loginVerification | node --input-type=module - default
if ($LASTEXITCODE -eq 0) {
  $loginVerification | node --input-type=module - custom
}
~~~

Confirm both lines appear.

~~~text
Passed: default target
Passed: custom site and subdirectory without trailing slash
~~~

If Chromium is missing, run the browser installation command in Step 1. If Node.js cannot resolve the project imports, check the Node.js version and confirm your terminal is in the folder containing `package.json`. If an assertion fails, the actual and expected values identify the route or configuration setting to inspect.

## Practice reading a pass and a failure

After running Step 4, reuse `$loginVerification` in the same PowerShell window. These exercises run copies of the simulated check.

1. **Try another valid input.** Supply the base URL with the trailing slash already in place. Predict whether the observed path will change, then compare your prediction with the result. The custom scenario should still pass.

   ~~~powershell
   $withTrailingSlash = $loginVerification.Replace(
     'process.env.OPENEMR_BASE_URL = base.slice(0, -1);',
     'process.env.OPENEMR_BASE_URL = base;'
   )
   $withTrailingSlash | node --input-type=module - custom
   ~~~

2. **Read an intentional failure.** Change the expected browser path in the copy to `wrong.php` and run it. Find the actual and expected path in the `AssertionError` output. `$LASTEXITCODE` should be nonzero.

   ~~~powershell
   $wrongExpectedRoute = $loginVerification.Replace(
     "verifyUrl(page.url(), 'interface/login/login.php', { site });",
     "verifyUrl(page.url(), 'interface/login/wrong.php', { site });"
   )
   $wrongExpectedRoute | node --input-type=module - custom
   $LASTEXITCODE
   ~~~

3. **Confirm the original case.** Rerun the original block's custom scenario. It should print the custom-site pass message and return exit code `0`.

   ~~~powershell
   $loginVerification | node --input-type=module - custom
   $LASTEXITCODE
   ~~~

## Practice a manual login-page check

Use an OpenEMR test instance you can access. This exercise uses the actual login page and is based on the project's [AUT-001 spec](../tests/ui/authentication.spec.ts).

1. Open the login page. Expect the Username, Password, and Language controls and an enabled Login button.
2. Focus Username and press Tab repeatedly until you reach Login. Check that focus moves through Password and the available controls and that you can see where focus is at each step.
3. Enter a placeholder in Password and confirm it is masked. Clear the field when done.
4. Record the environment, browser, action, expected result, actual result, and pass or fail. For example, if you expect the password characters to be masked and they appear as dots, record the dots as the actual result.

## Ideas for your next test case

| Test idea | Action | Expected result |
| --- | --- | --- |
| Responsive login | Open the page at a phone-width viewport. | The main login controls stay visible and usable without horizontal scrolling. [RESP-001](../tests/ui/responsive.spec.ts) |
| Exact patient search | In your test instance, search for a known synthetic patient using the exact External ID filter. | The matching row shows the expected ID, and opening the row shows the expected patient name. [PAT-002](../tests/ui/patient-search.spec.ts) |
| API response check | Request the login page from your test instance and inspect its status, content type, and body. | The endpoint returns HTTP 200, serves HTML, and includes the username field. [API-001](../tests/api/openemr-api.spec.ts) |
