import { initializeNavigation, initializeTheme } from "./core.js";
import { initDevices } from "./features/devices.js";
import { initTopologies } from "./features/topologies.js";
import { initSwitching } from "./features/switching.js";
import { initCsma } from "./features/csma.js";
import { initVlan } from "./features/vlan.js";
import { initSecurity } from "./features/security.js";
import { initFrameRelay } from "./features/frame-relay.js";
import { initMqtt } from "./features/mqtt.js";
import { initPerformance } from "./features/performance.js";
import { initEvidence } from "./features/evidence.js";
import { initReview } from "./features/review.js";

// Keep initialization explicit and ordered by the learning journey.
initializeTheme();
initializeNavigation();
initDevices();
initTopologies();
initSwitching();
initCsma();
initVlan();
initSecurity();
initFrameRelay();
initMqtt();
initPerformance();
initEvidence();
initReview();
