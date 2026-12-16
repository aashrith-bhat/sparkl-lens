import { useHashRoute } from "./lib/router";
import { Layout } from "./components/Layout";
import { EmptyState } from "./components/ui";
import { OverviewPage } from "./pages/Overview";
import { CentresPage } from "./pages/Centres";
import { CentreDetailPage } from "./pages/CentreDetail";
import { ChildrenPage } from "./pages/Children";
import { ChildDetailPage } from "./pages/ChildDetail";
import { ChildFormPage } from "./pages/ChildForm";
import { EducatorsPage } from "./pages/Educators";
import { EducatorDetailPage } from "./pages/EducatorDetail";
import { EducatorFormPage } from "./pages/EducatorForm";
import { SettingsPage } from "./pages/Settings";
import { SearchPage } from "./pages/Search";

export default function App() {
  const route = useHashRoute();
  const [root, second, third] = route.segments;

  let page: React.ReactNode;
  switch (root) {
    case undefined:
    case "overview":
      page = <OverviewPage />;
      break;
    case "centres":
      page = second ? <CentreDetailPage key={second} /> : <CentresPage />;
      break;
    case "children":
      if (second === "new") page = <ChildFormPage key="new" />;
      else if (second && third === "edit") page = <ChildFormPage key={`${second}-edit`} />;
      else if (second) page = <ChildDetailPage key={second} />;
      else page = <ChildrenPage />;
      break;
    case "educators":
      if (second === "new") page = <EducatorFormPage key="new" />;
      else if (second && third === "edit") page = <EducatorFormPage key={`${second}-edit`} />;
      else if (second) page = <EducatorDetailPage key={second} />;
      else page = <EducatorsPage />;
      break;
    case "settings":
      page = <SettingsPage />;
      break;
    case "search":
      page = <SearchPage />;
      break;
    default:
      page = (
        <div className="panel">
          <EmptyState
            icon="search"
            title="This page does not exist"
            body="Use the navigation or search to return to the SparkL Lens workspace."
            action={
              <a className="btn btn-primary" href="#/overview">
                Back to overview
              </a>
            }
          />
        </div>
      );
  }

  return <Layout>{page}</Layout>;
}
