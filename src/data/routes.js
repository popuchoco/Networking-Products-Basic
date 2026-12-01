import { deepFreeze } from "./freeze.js";
// Domain data: routes.
export const routes = deepFreeze([
  {
    network: "192.168.20.0/24",
    next: "G0/1 · 直連",
    type: "connected",
    id: "192.168.20.14",
  },
  {
    network: "10.4.0.0/16",
    next: "10.0.0.2 · G0/2",
    type: "static",
    id: "10.4.0.8",
  },
  {
    network: "0.0.0.0/0",
    next: "203.0.113.1 · WAN",
    type: "default",
    id: "any",
  },
]);
