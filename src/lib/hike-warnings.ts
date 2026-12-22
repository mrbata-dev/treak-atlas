import type { HikeSummary } from "@/types/hike";

const ALTITUDE_RISK_M = 2500;

export function hikeWarnings(hike: HikeSummary) {
  return [
    hike.notice,
    hike.alpine &&
      "Part of this trail is mapped as alpine hiking, with steep or exposed ground. Snow can close the pass.",
    hike.highest >= ALTITUDE_RISK_M &&
      "This route goes above 2,500 m, where altitude sickness is a real risk. Plan days to acclimatise.",
    "Walking time leaves out rest and nights. Trail conditions aren’t checked, and permits may apply.",
  ].filter((warning): warning is string => Boolean(warning));
}
