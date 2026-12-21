import { useEffect, type ReactNode } from "react";
import { useHashRoute } from "./lib/router";
import { useRoleSession } from "./lib/role";
import { AppShell } from "./components/AppShell";
import { DirectoryPage } from "./pages/Directory";
import { StudentProfilePage } from "./pages/StudentProfile";
import { EducatorDirectoryPage } from "./pages/EducatorDirectory";
import { EducatorProfilePage } from "./pages/EducatorProfile";
import { CentreDirectoryPage } from "./pages/CentreDirectory";
import { CentreProfilePage } from "./pages/CentreProfile";
import { DataNotesPage } from "./pages/DataNotes";
import { NotFoundPage } from "./pages/NotFound";
import { SignInPage } from "./pages/SignIn";
import { EducatorViewPage, EducatorMonitoringProfilePage } from "./pages/EducatorView";
import { HeadAccessDeniedPage } from "./pages/HeadAccessDenied";
import { DonorPortalPage } from "./pages/DonorPortal";

export default function App() {
  const route = useHashRoute();
  const [root, second] = route.segments;
  const roleSession = useRoleSession();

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
    // Staff educator records (directory + profiles) are limited to Authorised
    // head; checked before any educator page mounts. Simulated role switch only.
    if (!roleSession.roleDef.canOpenEducatorDirectory) {
      page = (
        <HeadAccessDeniedPage
          section="educators"
          role={roleSession.role}
          storedRole={roleSession.storedRole}
          attemptedPath={route.path}
        />
      );
    } else {
      page = second ? (
        <EducatorProfilePage key={second} educatorId={decodeURIComponent(second)} />
      ) : (
        <EducatorDirectoryPage />
      );
    }
  } else if (root === "centres") {
    page = second ? (
      <CentreProfilePage key={second} centreId={decodeURIComponent(second)} />
    ) : (
      <CentreDirectoryPage />
    );
  } else if (root === "about") {
    page = <DataNotesPage />;
  } else if (root === "donor-portal") {
    // Donor portal placeholder only: no donor data, metrics or actions, and
    // deliberately separate from the student, educator and centre records.
    page = second ? <NotFoundPage /> : <DonorPortalPage />;
  } else if (root === "sign-in") {
    page = <SignInPage />;
  } else if (root === "educator-view") {
    // Head-only access rule: checked here when the route renders, before any
    // Educator view component or monitoring data is mounted. Simulated role
    // switch only — not production authentication (see Data notes).
    if (!roleSession.isHead) {
      page = (
        <HeadAccessDeniedPage
          section="educator-view"
          role={roleSession.role}
          storedRole={roleSession.storedRole}
          attemptedPath={route.path}
        />
      );
    } else {
      page = second ? (
        <EducatorMonitoringProfilePage key={second} educatorId={decodeURIComponent(second)} />
      ) : (
        <EducatorViewPage />
      );
    }
  } else {
    page = <NotFoundPage />;
  }

  return <AppShell>{page}</AppShell>;
}
