export interface FinderAjaxResponse {
  readonly sEcho?: number;
  readonly iTotalRecords: number;
  readonly iTotalDisplayRecords: number;
  readonly aaData: readonly unknown[];
}

export interface SchemaValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

/**
 * Runtime JSON schema validator for OpenEMR's `dynamic_finder_ajax.php` payload.
 */
export function validateFinderAjaxSchema(payload: unknown): SchemaValidationResult {
  const errors: string[] = [];

  if (typeof payload !== 'object' || payload === null) {
    return { valid: false, errors: ['Payload must be a non-null JSON object'] };
  }

  const record = payload as Record<string, unknown>;

  if (typeof record['iTotalRecords'] !== 'number') {
    errors.push('iTotalRecords must be a number');
  }
  if (typeof record['iTotalDisplayRecords'] !== 'number') {
    errors.push('iTotalDisplayRecords must be a number');
  }
  if (!Array.isArray(record['aaData'])) {
    errors.push('aaData must be an array');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
