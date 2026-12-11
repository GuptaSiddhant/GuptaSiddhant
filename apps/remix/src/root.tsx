import {
  type LoaderFunctionArgs,
  Outlet,
  Scripts,
  ScrollRestoration,
  data,
  useLoaderData,
} from "react-router";

import usePullDownRefresh from "@gs/hooks/usePullDownRefresh";
import { getAboutInfo } from "@gs/models/about.server";
import { type RootLoaderData } from "@gs/root";
import AppLayout from "@gs/root/AppLayout";
import AriaRouterProvider from "@gs/root/AriaRouterProvider";
import Document from "@gs/root/Document";
import { RootContext } from "@gs/root/RootContext";
import ErrorBoundary from "@gs/root/RootErrorBoundary";
import links from "@gs/root/links";
import meta from "@gs/root/meta";
import {
  getNavigationRemoteConfig,
  getShowWritingInNav,
} from "@gs/root/service.server";
import { useLogPageViewEvent } from "@gs/service/analytics";
import { getAuthUser } from "@gs/service/auth.server";
import { getPwaFromRequest } from "@gs/service/pwa.server";
import { getThemeFromRequest } from "@gs/theme/cookie.server";
import type { ShouldRevalidateFunctionArgs } from "@gs/types";
import { sanitizeLocale } from "@gs/utils/locale";

export async function loader({ request }: LoaderFunctionArgs) {
  const locale = sanitizeLocale(request.headers.get("Accept-Language"));

  const [
    about,
    navigationRemoteConfig,
    authUser,
    themeName,
    isPwa,
    showWritingInNav,
  ] = await Promise.all([
    getAboutInfo(),
    getNavigationRemoteConfig(),
    getAuthUser(request),
    getThemeFromRequest(request),
    getPwaFromRequest(request),
    getShowWritingInNav(),
  ]);

  return data<RootLoaderData>({
    about,
    navigationRemoteConfig,
    isAuthenticated: !!authUser,
    themeName,
    locale,
    isPwa,
    showWritingInNav,
  });
}

export default function App() {
  const { themeName, locale } = useLoaderData<RootLoaderData>();

  usePullDownRefresh();
  useLogPageViewEvent();

  return (
    <RootContext.Provider value={{ themeName, locale }}>
      <Document themeName={themeName}>
        <AriaRouterProvider>
          <AppLayout>
            <Outlet />
            <ScrollRestoration />
            <Scripts />
          </AppLayout>
        </AriaRouterProvider>
      </Document>
    </RootContext.Provider>
  );
}

export { ErrorBoundary, links, meta };

// export const handle = {
//   breadcrumb: (match: MatchedCrumbProps<LoaderData>): JSX.Element => (
//     <Crumb match={match} className="font-bold">
//       {match.data.about.shortName || "GS"}
//     </Crumb>
//   ),
// }

export function shouldRevalidate(_: ShouldRevalidateFunctionArgs) {
  return true;
}
