import assert from "node:assert/strict";
import test from "node:test";
import { NETWORK_DATA } from "../src/data/index.js";

const unique = (records, key = "id") => {
  const values = records.map((record) => record[key]);
  assert.equal(new Set(values).size, values.length, `Duplicate ${key}`);
};

test("domain exports are normalized, immutable, and internally consistent", () => {
  const {
    devices,
    topologies,
    routes,
    switchModes,
    mqttEvents,
    evidenceExamples,
    reviewQuestions,
    mqttPacketRows,
    frameRelayCircuits,
    glossaryTerms,
    siteIndex,
  } = NETWORK_DATA;

  unique(devices);
  unique(frameRelayCircuits);
  assert.deepEqual(Object.keys(topologies), ["bus", "star", "tree", "ring", "mesh"]);
  assert.deepEqual(Object.keys(switchModes), ["circuit", "message", "packet"]);
  assert.ok(devices.every((device) => device.name && device.description && device.flow.length));
  assert.ok(routes.every((route) => route.network && route.next && route.id));
  assert.ok(frameRelayCircuits.every((circuit) => circuit.localDlci !== circuit.remoteDlci));
  assert.ok(mqttEvents.length >= 5 && mqttPacketRows.length > 0);
  assert.ok(Object.keys(evidenceExamples).length > 0 && reviewQuestions.length > 0);
  assert.ok(reviewQuestions.every((item) => item.answer >= 0 && item.answer < item.opts.length));
  assert.ok(Object.isFrozen(devices) && Object.isFrozen(devices[0].flow));
  assert.ok(Object.isFrozen(glossaryTerms) && Object.isFrozen(glossaryTerms[0].aliases));
  assert.ok(Object.isFrozen(siteIndex) && Object.isFrozen(siteIndex[0]));
});

test("packet-flow steps reference an existing MQTT event", () => {
  assert.ok(NETWORK_DATA.mqttPacketRows.every((packet) =>
    Number.isInteger(packet.step) && packet.step >= 1 && packet.step <= NETWORK_DATA.mqttEvents.length,
  ));
});
