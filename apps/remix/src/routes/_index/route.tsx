import { useLoaderData, useRouteError } from "react-router";

import { ErrorSection } from "@gs/ui/Error";

import HomeHeroSection from "./HomeHeroSection";
import {
  HomeExperience,
  HomePillars,
  HomeQuote,
  HomeWork,
} from "./HomeSections";
import { getHomeData } from "./home.server";

export async function loader() {
  return getHomeData();
}

export default function Index() {
  const { about, employer, cases, jobs, quote } =
    useLoaderData<typeof loader>();

  return (
    <>
      <HomeHeroSection about={about} employer={employer} />
      <HomePillars />
      <HomeWork cases={cases} />
      <HomeExperience jobs={jobs} />
      <HomeQuote quote={quote} />
    </>
  );
}

export function ErrorBoundary() {
  return <ErrorSection error={useRouteError()} />;
}
