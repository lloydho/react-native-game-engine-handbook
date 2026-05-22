// EduPlay Track J — synthetic ad-break wiring.
//
// The react-native-game-engine handbook demos are FRAMEWORK demos, not real
// games: the "game-engine" example just drags five circles ("fingers") around
// the screen. There is no level-complete / game-over / lives-lost moment to
// hang a natural ad-break on. Per the user's explicit sign-off ("testing
// functionality of the break, not actual gameplay smoothness") the break-point
// here is SYNTHETIC by design: it fires on a deterministic event — every Nth
// tap (a "start" touch) — purely to exercise the SDK install + WebView modal +
// load/show + event bridge end to end.
//
// In a real game this same EduPlayAd.show() call would live in the
// level-complete / continue / out-of-lives handler instead.
//
// See docs/integrations/rn-game-engine.md in the EduPlay repo.

import { EduPlayAd } from "@eduplayorg/sdk-react-native";

// Show the educational break on every Nth tap so it's deterministic and easy to
// reach during a build/run check without firing on every frame.
const TAPS_PER_BREAK = 5;

let tapCount = 0;
// Guards re-entrancy: the GameEngine system runs on every tick, and a single
// physical tap can surface as a "start" touch across consecutive ticks. Without
// this flag show() could be called repeatedly while the break is already open.
let breakOpen = false;
let ad = null;

// Build the ad lazily (once) so importing this module has no side effects until
// the demo actually runs.
function getAd() {
  if (ad) return ad;
  ad = EduPlayAd.createForAdRequest("pl_mock00000000000000000000", {
    // Hosted /break page renders all question UI (ADR-001). Mock mode below
    // makes it serve bundled questions, so no live API/token is needed.
    breakUrl: "https://app.eduplay.com/break",
    mock: true,
  });
  ad.addAdEventListener("earnedReward", (reward) => {
    // reward.amount === 1 → the student answered correctly. A real game would
    // grant a bonus here; the synthetic demo just logs it.
    if (reward && reward.amount === 1) {
      console.log("[EduPlay] correct answer — reward earned");
    }
  });
  ad.addAdEventListener("closed", () => {
    // Break dismissed → resume play and re-arm for the next trigger.
    breakOpen = false;
    ad.load();
  });
  ad.addAdEventListener("error", (err) => {
    // Never let an ad error wedge gameplay; log and re-arm.
    console.warn("[EduPlay] ad error:", err && err.message);
    breakOpen = false;
    ad.load();
  });
  ad.load();
  return ad;
}

const MoveFinger = (entities, { touches }) => {
  //-- I'm choosing to update the game state (entities) directly for the sake of brevity and simplicity.
  //-- There's nothing stopping you from treating the game state as immutable and returning a copy..
  //-- Example: return { ...entities, t.id: { UPDATED COMPONENTS }};

  touches.filter(t => t.type === "move").forEach(t => {
    let finger = entities[t.id];
    if (finger && finger.position) {
      finger.position = [
        finger.position[0] + t.delta.pageX,
        finger.position[1] + t.delta.pageY
      ];
    }
  });

  // EduPlay synthetic break-point: count taps and present the educational break
  // every TAPS_PER_BREAK taps, guarded so it fires once per trigger.
  touches.filter(t => t.type === "start").forEach(() => {
    tapCount += 1;
    if (!breakOpen && tapCount % TAPS_PER_BREAK === 0) {
      breakOpen = true;
      getAd().show();
    }
  });

  return entities;
};

export { MoveFinger };
