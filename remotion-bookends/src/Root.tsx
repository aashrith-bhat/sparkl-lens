import { Composition } from "remotion";
import { FontGate } from "./FontGate";
import { FontStyles } from "./FontStyles";
import { Intro } from "./Intro";
import { Outro } from "./Outro";
import "./fonts.css";

export const RemotionRoot: React.FC = () => {
  return (
    <FontGate>
      <FontStyles />
      <Composition
        id="Intro"
        component={Intro}
        durationInFrames={193}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Outro"
        component={Outro}
        durationInFrames={204}
        fps={30}
        width={1920}
        height={1080}
      />
    </FontGate>
  );
};
