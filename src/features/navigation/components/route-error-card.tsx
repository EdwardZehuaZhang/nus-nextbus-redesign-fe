import { Text, View } from '@/components/ui';

import type { getRouteIssueContent } from '../utils/route-issues';

export function RouteErrorCard({
  routeIssueContent,
}: {
  routeIssueContent: ReturnType<typeof getRouteIssueContent>;
}) {
  return (
    <View
      style={{
        padding: 16,
        backgroundColor: routeIssueContent?.isFriendly ? '#F5F5F5' : '#FFE5E5',
        borderRadius: 8,
        marginBottom: 16,
      }}
    >
      <Text
        style={{
          fontSize: routeIssueContent?.isFriendly ? 18 : 14,
          color: routeIssueContent?.isFriendly ? '#211F26' : '#F00',
          fontWeight: '600',
          marginBottom: routeIssueContent?.description ? 8 : 0,
        }}
      >
        {routeIssueContent?.title ?? 'Error: Failed to fetch routes'}
      </Text>
      {routeIssueContent?.description ? (
        <Text
          style={{
            fontSize: routeIssueContent?.isFriendly ? 16 : 12,
            color: '#666',
            marginBottom: 8,
          }}
        >
          {routeIssueContent.description}
        </Text>
      ) : null}
    </View>
  );
}
