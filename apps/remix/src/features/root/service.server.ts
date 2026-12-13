import {
  type FeatureFlagKey,
  getAreFeaturesEnabled,
} from "@gs/service/feature-flag.server";

const navigationRemoteConfigKeys: Readonly<FeatureFlagKey[]> = [] as const;

// Helpers

export type NavigationRemoteConfig = Record<
  (typeof navigationRemoteConfigKeys)[number],
  boolean
>;

export async function getNavigationRemoteConfig() {
  if (navigationRemoteConfigKeys.length === 0) {
    return {};
  }
  return getAreFeaturesEnabled(...navigationRemoteConfigKeys);
}

const WRITING_NAV_MIN_POSTS = 3;
const WRITING_NAV_MAX_AGE_MONTHS = 24;

/**
 * Writing earns a place in the primary navigation only when there are enough
 * recent posts: one old post in the main nav hurts more than no blog.
 */
export async function getShowWritingInNav(now = new Date()): Promise<boolean> {
  try {
    const { getBlogSummaryItems } = await import("@gs/models/blog.server");
    const posts = await getBlogSummaryItems();

    return hasEnoughRecentPosts(posts, now);
  } catch {
    return false;
  }
}

export function hasEnoughRecentPosts(
  posts: { date?: string; draft?: boolean }[],
  now = new Date(),
  minPosts = WRITING_NAV_MIN_POSTS,
  maxAgeMonths = WRITING_NAV_MAX_AGE_MONTHS,
): boolean {
  const cutoff = new Date(now);
  cutoff.setMonth(cutoff.getMonth() - maxAgeMonths);

  return (
    posts.filter(({ date, draft }) => {
      if (draft || !date) return false;
      const time = new Date(date).getTime();

      return !Number.isNaN(time) && time >= cutoff.getTime();
    }).length >= minPosts
  );
}
