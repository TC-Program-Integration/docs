import { defineRouteMiddleware } from "@astrojs/starlight/route-data";

const INTERNAL_ID_RE = /^(?:fr\/)?internal(?:\/|$)/;
const INTERNAL_LINK_RE = /\/(?:fr\/)?internal(?:\/|$)/;

/**
 * Unlists `/internal/` pages from public navigation, Pagefind search, and crawlers.
 * On public routes, strips internal topics (`NSEP`, `TAN-BDN`, `OrgChart`) from the topic switcher.
 */
export const onRequest = defineRouteMiddleware((context) => {
  const { starlightRoute, starlightSidebarTopics } = context.locals;
  const isInternal = INTERNAL_ID_RE.test(starlightRoute.id);

  if (isInternal) {
    starlightRoute.entry.data.pagefind = false;
    starlightRoute.head.push({
      tag: "meta",
      attrs: { name: "robots", content: "noindex, nofollow" },
    });
  } else if (starlightSidebarTopics) {
    starlightSidebarTopics.topics = starlightSidebarTopics.topics.filter(
      (topic) => !INTERNAL_LINK_RE.test(topic.link),
    );
  }
});
