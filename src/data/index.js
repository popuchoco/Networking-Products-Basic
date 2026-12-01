// Public data surface for tests and external educational integrations.
export { devices } from "./devices.js";
export { topologies } from "./topologies.js";
export { routes } from "./routes.js";
export { switchModes } from "./switching.js";
export { mqttEvents } from "./mqtt-events.js";
export { evidenceExamples } from "./evidence.js";
export { reviewQuestions } from "./review.js";
export { mqttPacketRows } from "./mqtt-packets.js";
export { frameRelayCircuits } from "./frame-relay.js";
export { glossaryCategories, glossaryTerms, siteIndex } from "./glossary.js";

import { devices } from "./devices.js";
import { topologies } from "./topologies.js";
import { routes } from "./routes.js";
import { switchModes } from "./switching.js";
import { mqttEvents } from "./mqtt-events.js";
import { evidenceExamples } from "./evidence.js";
import { reviewQuestions } from "./review.js";
import { mqttPacketRows } from "./mqtt-packets.js";
import { frameRelayCircuits } from "./frame-relay.js";
import { glossaryCategories, glossaryTerms, siteIndex } from "./glossary.js";

export const NETWORK_DATA = Object.freeze({
  devices,
  topologies,
  routes,
  switchModes,
  mqttEvents,
  evidenceExamples,
  reviewQuestions,
  mqttPacketRows,
  frameRelayCircuits,
  glossaryCategories,
  glossaryTerms,
  siteIndex,
});
