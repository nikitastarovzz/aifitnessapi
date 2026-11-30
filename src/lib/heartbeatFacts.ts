/**
 * Server-side wiring for /one-heartbeat: imports the generated data modules
 * and hands them, raw, to `compileHeartbeatFacts` in src/lib/heartbeatJourney.mjs,
 * which does every derivation (so scripts/one-heartbeat.test.mjs can run the
 * same code on the same modules without the `@/` aliases).
 *
 * HEARTBEAT_FACTS is plain JSON: the page passes it to its client component
 * as a prop. It holds only what the page shows, never a whole data module.
 * Compiling throws at build time when a fact the page states is missing or no
 * longer supported by the data.
 */
import { BT_CHARACTERISTICS, BT_GATT_FETCHED_ON, BT_GATT_SOURCE } from "@/data/bluetoothGatt";
import { HK_FETCHED_ON, HK_IDENTIFIERS } from "@/data/healthkitIdentifiers";
import { HK_METADATA_KEYS, HK_METADATA_KEYS_FETCHED_ON } from "@/data/healthkitMetadataKeys";
import { HC_FETCHED_ON, HC_RECORDS } from "@/data/healthConnectRecords";
import { GHAPI_DATA_TYPES, GHAPI_FETCHED_ON, GHAPI_SCHEMAS, GHAPI_SOURCES, GHAPI_TABLE_KEY } from "@/data/googleHealthApi";
import { UNIFIED_CONVERTER, UNIFIED_READ_ON, UNIFIED_RECORDS, UNIFIED_SCHEMA_ID, UNIFIED_TIME_FIELDS } from "@/data/unifiedSchema";
import { WEBHOOK_SOURCES, WEBHOOK_VENDORS, WEBHOOKS_FETCHED_ON } from "@/data/webhookPayloads";
import { COVERAGE_VENDORS } from "@/lib/vendorCoverage.mjs";
import { COVERAGE_CHECKED } from "@/lib/coverageView";
import { compileBodySensorLocation, compileHrmLayout } from "@/lib/hrMeasurement.mjs";
import { compileHeartbeatFacts, type HeartbeatFacts } from "@/lib/heartbeatJourney.mjs";

const HRM = BT_CHARACTERISTICS.find((c) => c.id === "org.bluetooth.characteristic.heart_rate_measurement");
const BSL = BT_CHARACTERISTICS.find((c) => c.id === "org.bluetooth.characteristic.body_sensor_location");
if (!HRM || !BSL) throw new Error("one-heartbeat: 0x2A37 or 0x2A38 is missing from src/data/bluetoothGatt.ts");

export const HEARTBEAT_FACTS: HeartbeatFacts = compileHeartbeatFacts({
  compileHrmLayout,
  compileBodySensorLocation,
  bluetooth: { hrm: HRM, bsl: BSL, source: BT_GATT_SOURCE, fetchedOn: BT_GATT_FETCHED_ON },
  healthkit: {
    identifiers: HK_IDENTIFIERS,
    fetchedOn: HK_FETCHED_ON,
    metadataKeys: HK_METADATA_KEYS,
    metadataFetchedOn: HK_METADATA_KEYS_FETCHED_ON,
  },
  healthConnect: { records: HC_RECORDS, fetchedOn: HC_FETCHED_ON },
  google: { dataTypes: GHAPI_DATA_TYPES, schemas: GHAPI_SCHEMAS, tableKey: GHAPI_TABLE_KEY, sources: GHAPI_SOURCES, fetchedOn: GHAPI_FETCHED_ON },
  unified: {
    records: UNIFIED_RECORDS,
    timeFields: UNIFIED_TIME_FIELDS,
    converter: UNIFIED_CONVERTER,
    readOn: UNIFIED_READ_ON,
    schemaId: UNIFIED_SCHEMA_ID,
  },
  coverage: { vendors: COVERAGE_VENDORS, checked: COVERAGE_CHECKED },
  webhooks: { vendors: WEBHOOK_VENDORS, sources: WEBHOOK_SOURCES, fetchedOn: WEBHOOKS_FETCHED_ON },
});

/** The newest read date among the facts' sources: the page's dateModified candidate. */
export const HEARTBEAT_FACTS_READ_ON: string = Object.values(HEARTBEAT_FACTS.formats)
  .flatMap((f) => [f.source.readOn, ...f.ledger.flatMap((c) => c.evidence.map((e) => e.readOn))])
  .sort()
  .at(-1)!;
