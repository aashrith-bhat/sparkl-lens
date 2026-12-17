import { useEffect, type ReactNode } from "react";
import { useHashRoute } from "./lib/router";
import { AppShell } from "./components/AppShell";
import { DirectoryPage } from "./pages/Directory";
import { StudentProfilePage } from "./pages/StudentProfile";
import { EducatorDirectoryPage } from "./pages/EducatorDirectory";
import { EducatorProfilePage } from "./pages/EducatorProfile";
import { CentreDirectoryPage } from "./pages/CentreDirectory";
import { CentreProfilePage } from "./pages/CentreProfile";
import { DataNotesPage } from "./pages/DataNotes";
import { NotFoundPage } from "./pages/NotFound";

export default function App() {
  const route = useHashRoute();
  const [root, second] = route.segments;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [route.path]);

  let page: ReactNode;
  if (!root || root === "students") {
    page = second ? (
      <StudentProfilePage key={second} uid={decodeURIComponent(second)} />
    ) : (
      <DirectoryPage />
    );
  } else if (root === "educators") {
    page = second ? (
      <EducatorProfilePage key={second} educatorId={decodeURIComponent(second)} />
    ) : (
      <EducatorDirectoryPage />
    );
  } else if (root === "centres") {
    page = second ? (
      <CentreProfilePage key={second} centreId={decodeURIComponent(second)} />
    ) : (
      <CentreDirectoryPage />
    );
  } else if (root === "about") {
    page = <DataNotesPage />;
  } else {
    page = <NotFoundPage />;
  }

  return <AppShell>{page}</AppShell>;
}
