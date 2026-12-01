import { deepFreeze } from "./freeze.js";
// Domain data: frame relay.
export const frameRelayCircuits = deepFreeze([
  {
    id: "branch-b",
    name: "HQ ↔ Branch B",
    service: "PVC 01",
    localDlci: "102",
    remoteDlci: "305",
    localInterface: "HQ Serial0/0",
    remoteInterface: "Branch B Serial0/0",
    cir: "128 kbps",
    endpoint: "10.20.0.0/24",
    status: "ACTIVE",
    note: "本端介面用 DLCI 102 指向 Branch B；遠端介面可用不同 DLCI 305 識別同一 PVC。",
  },
  {
    id: "branch-c",
    name: "HQ ↔ Branch C",
    service: "PVC 02",
    localDlci: "201",
    remoteDlci: "620",
    localInterface: "HQ Serial0/0",
    remoteInterface: "Branch C Serial0/0",
    cir: "64 kbps",
    endpoint: "10.30.0.0/24",
    status: "ACTIVE",
    note: "同一個 HQ 介面可用另一個 DLCI 201 識別另一條邏輯電路；DLCI 只在該介面／UNI 的上下文中有意義。",
  },
]);
