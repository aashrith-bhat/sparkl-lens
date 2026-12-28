import { useEffect, type ReactNode } from "react";
import { useHashRoute } from "./lib/router";
import { touchStaffSession } from "./lib/auth";
import { safeNextPath, useRoleSession } from "./lib/role";
import { AppShell } from "./components/AppShell";
import { DirectoryPage } from "./pages/Directory";
import { StudentProfilePage } from "./pages/StudentProfile";
import { EducatorDirectoryPage } from "./pages/EducatorDirectory";
import { EducatorProfilePage } from "./pages/EducatorProfile";
import { CentreDirectoryPage } from "./pages/CentreDirectory";
import { CentreProfilePage } from "./pages/CentreProfile";
import { DataNotesPage } from "./pages/DataNotes";
import { ImportPage } from "./pages/Import";
import { NotFoundPage } from "./pages/NotFound";
import { SignInPage } from "./pages/SignIn";
import { LoginPage } from "./pages/Login";
import { EducatorViewPage, EducatorMonitoringProfilePage } from "./pages/EducatorView";
import { HeadAccessDeniedPage } from "./pages/HeadAccessDenied";

export default function App() {
  const route = useHashRoute();
  const [root, second] = route.segments;
  const roleSession = useRoleSession();
  const isAuthenticated = roleSession.isAuthenticated;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [route.path]);

  // Sliding 60-minute session: navigation and normal activity renew the expiry.
  useEffect(() => {
    if (!isAuthenticated) return;
    const renew = () => {
      touchStaffSession();
    };
    renew();
    window.addEventListener("pointerdown", renew, { passive: true });
    window.addEventListener("keydown", renew);
    window.addEventListener("touchstart", renew, { passive: true });
    window.addEventListener("focus", renew);
    return () => {
      window.removeEventListener("pointerdown", renew);
      window.removeEventListener("keydown", renew);
      window.removeEventListener("touchstart", renew);
      window.removeEventListener("focus", renew);
    };
  }, [isAuthenticated, route.path]);

  const queryString = route.query.toString();
  const currentLocalPath = `${route.path}${queryString ? `?${queryString}` : ""}`;

  // Every route is locked until staff sign in. No app shell or record data is
  // mounted for a signed-out visitor, including in a fresh/incognito tab.
  if (!isAuthenticated) {
    const rawNext = root === "sign-in" ? route.query.get("next") : currentLocalPath;
    return <LoginPage nextPath={safeNextPath(rawNext)} />;
  }

  let page: ReactNode;
  if (!root || root === "students") {
    page = second ? (
      <StudentProfilePage key={second} uid={decodeURIComponent(second)} />
    ) : (
      <DirectoryPage />
    );
  } else if (root === "educators") {
    // Staff skill educator records (directory + profiles) are limited to Authorised
    // head; checked before any educator page mounts.
    if (!roleSession.roleDef.canOpenEducatorDirectory) {
      page = (
        <HeadAccessDeniedPage
          section="educators"
          role={roleSession.role}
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
  } else if (root === "import") {
    if (!roleSession.roleDef.canOpenEducatorDirectory) {
      page = (
        <HeadAccessDeniedPage
          section="import"
          role={roleSession.role}
          attemptedPath={route.path}
        />
      );
    } else {
      page = second ? <NotFoundPage /> : <ImportPage />;
    }
  } else if (root === "about") {
    page = <DataNotesPage />;
  } else if (root === "sign-in") {
    page = second ? <NotFoundPage /> : <SignInPage />;
  } else if (root === "educator-view") {
    // Head-only access rule: checked here when the route renders, before any
    // Skill Educator view component or monitoring data is mounted.
    if (!roleSession.roleDef.canOpenEducatorView) {
      page = (
        <HeadAccessDeniedPage
          section="educator-view"
          role={roleSession.role}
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
