import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";

export const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender("Waiting for SparkL fonts"));
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      if (alive) continueRender(handle);
    });
    return () => {
      alive = false;
    };
  }, [handle]);
  return <>{children}</>;
};
