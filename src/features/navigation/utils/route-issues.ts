import type { RouteIssue } from '../types';

export const isLikelyOfflineError = (error: unknown): boolean => {
  const message = error instanceof Error ? error.message : String(error ?? '');
  const normalized = message.toLowerCase();
  return (
    normalized.includes('network request failed') ||
    normalized.includes('failed to fetch') ||
    normalized.includes('load failed') ||
    normalized.includes('networkerror') ||
    normalized.includes('internet appears to be offline')
  );
};

export const getRouteIssueContent = (issue: RouteIssue | null): {
  title: string;
  description?: string;
  isFriendly: boolean;
} | null => {
  if (!issue) return null;

  if (issue.code === 'NO_ROUTE') {
    return {
      title: "Can't seem to find a way there",
      description: 'Try a different location',
      isFriendly: true,
    };
  }

  if (issue.code === 'NO_ORIGIN') {
    return {
      title: 'Where are you starting from?',
      description: 'Turn on location, or choose a starting point above',
      isFriendly: true,
    };
  }

  if (issue.code === 'OFFLINE') {
    return {
      title: "Can't reach the internet",
      description: 'Check your connection and try again',
      isFriendly: true,
    };
  }

  return {
    title: issue.details ? `Error: ${issue.details}` : 'Error: Failed to fetch routes',
    description: undefined,
    isFriendly: false,
  };
};
