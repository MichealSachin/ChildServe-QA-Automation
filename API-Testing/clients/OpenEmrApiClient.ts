import type { APIRequestContext, APIResponse } from '@playwright/test';
import { envConfig, type Credentials } from '../../config/env.config.js';
import { API_ENDPOINTS } from '../data/api-test-data.js';

export interface ApiCallResult<T = unknown> {
  readonly status: number;
  readonly headers: Record<string, string>;
  readonly bodyText: string;
  readonly json?: T;
}

/**
 * Reusable Playwright `APIRequestContext` client for OpenEMR HTTP, AJAX, and REST endpoints.
 */
export class OpenEmrApiClient {
  private readonly request: APIRequestContext;
  private readonly baseUrl: string;
  private bearerToken: string | undefined;
  private finderCsrfToken: string | undefined;

  constructor(request: APIRequestContext, baseUrl = envConfig.baseUrl) {
    this.request = request;
    this.baseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  }

  public setBearerToken(token: string): void {
    this.bearerToken = token;
  }

  public async get<T = unknown>(
    relativePath: string,
    params?: Record<string, string | number>,
  ): Promise<ApiCallResult<T>> {
    const response = await this.request.get(this.resolveUrl(relativePath), {
      ...(params ? { params } : {}),
      headers: this.buildHeaders(),
    });
    return this.parseResponse<T>(response);
  }

  public async post<T = unknown>(
    relativePath: string,
    data?: Record<string, unknown>,
  ): Promise<ApiCallResult<T>> {
    const response = await this.request.post(this.resolveUrl(relativePath), {
      ...(data ? { data } : {}),
      headers: this.buildHeaders(),
    });
    return this.parseResponse<T>(response);
  }

  public async put<T = unknown>(
    relativePath: string,
    data?: Record<string, unknown>,
  ): Promise<ApiCallResult<T>> {
    const response = await this.request.put(this.resolveUrl(relativePath), {
      ...(data ? { data } : {}),
      headers: this.buildHeaders(),
    });
    return this.parseResponse<T>(response);
  }

  public async patch<T = unknown>(
    relativePath: string,
    data?: Record<string, unknown>,
  ): Promise<ApiCallResult<T>> {
    const response = await this.request.patch(this.resolveUrl(relativePath), {
      ...(data ? { data } : {}),
      headers: this.buildHeaders(),
    });
    return this.parseResponse<T>(response);
  }

  public async delete<T = unknown>(relativePath: string): Promise<ApiCallResult<T>> {
    const response = await this.request.delete(this.resolveUrl(relativePath), {
      headers: this.buildHeaders(),
    });
    return this.parseResponse<T>(response);
  }

  /**
   * Initializes the PHP session via login page GET, then authenticates via OpenEMR's
   * standard web login form so session cookies are stored in `APIRequestContext`.
   */
  public async authenticateWebSession(
    credentials: Credentials = envConfig.credentials.validAdmin,
  ): Promise<APIResponse> {
    const loginQuery = new URLSearchParams({ auth: 'login', site: envConfig.site });
    await this.request.get(this.resolveUrl(API_ENDPOINTS.LOGIN_PAGE));
    return this.request.post(this.resolveUrl(`interface/main/main_screen.php?${loginQuery}`), {
      form: {
        new_login_session_management: '1',
        authUser: credentials.username,
        clearPass: credentials.password,
        languageChoice: '1',
      },
    });
  }

  /**
   * Fetches `dynamic_finder.php` to obtain a valid `csrf_token_form` for AJAX queries.
   */
  public async fetchFinderCsrfToken(): Promise<string> {
    const finderPage = await this.get('interface/main/finder/dynamic_finder.php');
    const match =
      finderPage.bodyText.match(/csrf_token_form=([a-f0-9]+)/i) ??
      finderPage.bodyText.match(/name=["']csrf_token_form["'][^>]*value=["']([^"']+)["']/i) ??
      finderPage.bodyText.match(/value=["']([^"']+)["'][^>]*name=["']csrf_token_form["']/i) ??
      finderPage.bodyText.match(/csrf_token_form["']?\s*:\s*["']([^"']+)["']/i);
    this.finderCsrfToken = match?.[1] ?? '';
    return this.finderCsrfToken;
  }

  /**
   * Queries OpenEMR's `dynamic_finder_ajax.php` endpoint using DataTables parameters.
   */
  public async searchPatientsFinderAjax<T = unknown>(
    searchTerm: string,
  ): Promise<ApiCallResult<T>> {
    const csrf = this.finderCsrfToken || (await this.fetchFinderCsrfToken());
    return this.get<T>(API_ENDPOINTS.FINDER_AJAX, {
      sEcho: 1,
      iColumns: 5,
      sColumns: 'name,phone_home,ss,DOB,pubpid',
      searchType: 'false',
      iDisplayStart: 0,
      iDisplayLength: 10,
      mDataProp_0: 0,
      sSearch_0: '',
      bRegex_0: 'false',
      bSearchable_0: 'true',
      bSortable_0: 'true',
      mDataProp_1: 1,
      sSearch_1: '',
      bRegex_1: 'false',
      bSearchable_1: 'true',
      bSortable_1: 'true',
      mDataProp_2: 2,
      sSearch_2: '',
      bRegex_2: 'false',
      bSearchable_2: 'true',
      bSortable_2: 'true',
      mDataProp_3: 3,
      sSearch_3: '',
      bRegex_3: 'false',
      bSearchable_3: 'true',
      bSortable_3: 'true',
      mDataProp_4: 4,
      sSearch_4: '',
      bRegex_4: 'false',
      bSearchable_4: 'true',
      bSortable_4: 'true',
      sSearch: searchTerm,
      bRegex: 'false',
      iSortCol_0: 0,
      sSortDir_0: 'asc',
      iSortingCols: 1,
      ...(csrf ? { csrf_token_form: csrf } : {}),
    });
  }

  private resolveUrl(relativePath: string): string {
    return `${this.baseUrl}${relativePath.replace(/^\/+/, '')}`;
  }

  private buildHeaders(): Record<string, string> {
    return this.bearerToken ? { Authorization: `Bearer ${this.bearerToken}` } : {};
  }

  private async parseResponse<T>(response: APIResponse): Promise<ApiCallResult<T>> {
    const bodyText = await response.text();
    let parsedJson: T | undefined;
    try {
      parsedJson = JSON.parse(bodyText) as T;
    } catch {
      parsedJson = undefined;
    }
    return {
      status: response.status(),
      headers: response.headers(),
      bodyText,
      ...(parsedJson !== undefined ? { json: parsedJson } : {}),
    };
  }
}
