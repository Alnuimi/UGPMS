import { AxiosError } from 'axios';

interface ValidationErrorItem {
  propertyName?: string;
  errorMessage?: string;
}

export function parseApiErrors(error: unknown): string[] {
  // fallback
  const defaultMessage = 'Something went wrong';

  if (!(error instanceof AxiosError) || !error.response?.data) {
    return [defaultMessage];
  }

  const data: any = error.response.data;

  if (!data.details) {
    return [data.message || defaultMessage];
  }

  let detailsArray: ValidationErrorItem[];

  try {
    detailsArray =
      typeof data.details === 'string'
        ? JSON.parse(data.details)
        : data.details;
  } catch {
    return [data.message || defaultMessage];
  }

  if (!Array.isArray(detailsArray)) {
    return [data.message || defaultMessage];
  }

  return detailsArray
    .map(e => e.errorMessage)
    .filter((msg): msg is string => Boolean(msg));
}
