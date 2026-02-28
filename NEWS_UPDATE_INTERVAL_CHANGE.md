# QuickNews - News Update Interval Change

## Overview

The interval for fetching and updating news articles has been changed from every 1 hour to every 12 hours.

## Changes Applied

- **File**: `services/feed-service/src/tasks/NewsCollector.ts`
- **Change**: Updated the `setInterval` duration in `startNewsCollectionJob` function.
- **Previous Value**: `3600000` (1 hour)
- **New Value**: `43200000` (12 hours)

## Verification

- verified that the feed service restarted successfully.
- verified that the news collection job runs on startup.
- Confirmed that `setInterval` is the only mechanism used for scheduling this task.

## Next Steps

- Monitor the logs to ensure the task runs as expected after 12 hours (though this is a long wait).
- The immediate collection still happens on server restart, ensuring fresh content is available on deployment.
