import { ErrorSection } from "@gs/ui/Error";
import { useRouteError } from "react-router";

export default function Error404(): JSX.Element | null {
  return (
    <ErrorSection
      status={404}
      notFoundTitle="Page not found"
      message="Oops! Looks like you tried to visit a page that does not exist."
      error={useRouteError()}
    />
  );
}
