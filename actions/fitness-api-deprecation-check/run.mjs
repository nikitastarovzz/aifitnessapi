#!/usr/bin/env node
/**
 * What action.yml runs. Usable on its own from a checkout:
 *
 *   node actions/fitness-api-deprecation-check/run.mjs [paths...] [--fail-on error|warning|never] [--json]
 *
 * All of it is dist/deprecation-check.mjs, the generated one-file checker the
 * site serves at /kit/deprecation-check.mjs. The source is
 * src/lib/deprecationCli.mjs and src/lib/deprecationScan.mjs in
 * nikitastarovzz/aifitnessapi; scripts/build-deprecation-rules.mjs writes dist/.
 */
import { BUNDLE, main } from "./dist/deprecation-check.mjs";

process.exitCode = main(BUNDLE);
