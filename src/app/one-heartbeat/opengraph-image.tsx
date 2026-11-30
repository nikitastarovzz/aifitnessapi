import { ImageResponse } from "next/og";
import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";
import { HEARTBEAT_FACTS } from "@/lib/heartbeatFacts";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "AIFitnessAPI — One heartbeat: how a beat becomes JSON";

export default function Image() {
  return new ImageResponse(
    ogCard({
      eyebrow: "Interactive",
      title: "One heartbeat: how a beat becomes JSON",
      line: `${HEARTBEAT_FACTS.gatt.uuid} bytes · HealthKit · Health Connect · cloud API · webhook · database row`,
    }),
    { ...OG_SIZE },
  );
}
