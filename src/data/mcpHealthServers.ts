/**
 * MCP servers for health and fitness data, from the official MCP Registry.
 *
 * GENERATED — do not hand-edit. Produced by scripts/fetch-mcp-health-servers.mjs
 * from every page of the registry's v0.1 listing (version=latest) and, for the
 * npm and PyPI packages the in-scope entries name, the npm registry and PyPI;
 * refreshed by .github/workflows/mcp-health-servers.yml.
 *
 * A server is here because a term in MCP_SERVER_TERMS matched its registry
 * name, title or description on a word boundary; `matches` keeps the field
 * and the exact text. `publisherIsVendor` is true only when the registry
 * namespace is the reverse-DNS form of a vendor domain this site already
 * cites, and `publisherEvidence` says which. Repositories were not read:
 * `repositoryUrl` is exactly what the entry lists. Package facts are null
 * for package types other than npm and PyPI.
 */

export type McpPackageFacts = {
  registry: "npm" | "pypi";
  /** The package's page on npmjs.com or pypi.org. */
  url: string;
  /** False when the registry answered 404 for the identifier the entry lists. */
  found: boolean;
  /** Null when the package exists but its registry names no latest version. */
  latestVersion?: string | null;
  /** YYYY-MM-DD the latest version was published. */
  lastPublished?: string | null;
  license?: string | null;
  licenseEvidence?: string | null;
  deprecated?: string | null;
};

/** A runtime or package argument as the entry declares it (server.schema.json Argument). */
export type McpArgument = {
  type: "positional" | "named";
  /** The flag, leading dashes included; null for a positional argument. */
  name: string | null;
  /** The value the entry sets; may contain {variable} placeholders. Never a value the entry marks secret. */
  value: string | null;
  /** For a positional argument without a value: the label of the value the user supplies. */
  valueHint: string | null;
  isRequired: boolean;
  isSecret: boolean;
  /** The default the entry states, when the argument is not secret. */
  default: string | null;
  /** True when the entry sets no value but describes one for the user to supply; false for a bare flag or a set value. */
  expectsValue: boolean;
  /** {variable} names the value refers to, and the subset marked isSecret. */
  variables: string[];
  secretVariables: string[];
};

export type McpPackage = {
  registryType: string;
  registryBaseUrl: string | null;
  identifier: string;
  /** The package version the registry entry pins. */
  version: string | null;
  /** stdio, streamable-http or sse, as the entry states it. */
  transport: string | null;
  /** For a package served over HTTP: the local URL the entry lists, which may carry {placeholders}. */
  transportUrl: string | null;
  runtimeHint: string | null;
  /** Environment variable names the entry declares (never values). */
  environmentVariables: string[];
  /** The subset the entry marks isSecret. */
  secretEnvironmentVariables: string[];
  /** The subset the entry marks isRequired. */
  requiredEnvironmentVariables: string[];
  /** Values the entry sets for variables it does not mark secret. */
  environmentValues: { name: string; value: string }[];
  /** Arguments for the runtime command (docker, npx, uvx), in the entry's order. */
  runtimeArguments: McpArgument[];
  /** Arguments for the package's own binary, in the entry's order. */
  packageArguments: McpArgument[];
  facts: McpPackageFacts | null;
};

export type McpRemote = {
  type: string;
  /** The URL as listed; may contain {template} variables. */
  url: string;
  /** Header names the entry declares (never values). */
  headers: string[];
  /** The subset the entry marks isSecret. */
  secretHeaders: string[];
  /** The subset the entry marks isRequired. */
  requiredHeaders: string[];
  /** Header values the entry sets: templates such as "Bearer {token}", or a non-secret value. */
  headerValues: { name: string; value: string }[];
  /** {name} placeholders the URL carries (never values). */
  urlVariables: string[];
  /** The subset the entry marks isSecret — a secret that travels inside the URL. */
  secretUrlVariables: string[];
};

export type McpMatch = {
  /** A key of MCP_SERVER_GROUPS (never "several"). */
  source: string;
  term: string;
  field: "name" | "title" | "description";
  /** The exact text the term matched in that field (the name is read with separators as spaces). */
  text: string;
  /** For an ambiguous vendor name, the health or fitness word that qualified it, and where. */
  context: { field: "name" | "title" | "description"; text: string } | null;
};

export type McpHealthServer = {
  /** Row anchor on /health-mcp-servers: #server-<slug>. */
  slug: string;
  /** Registry name, namespace/server. */
  name: string;
  namespace: string;
  title: string | null;
  /** The registry description, verbatim. */
  description: string;
  version: string;
  /** Which rule chose this version when a name appeared more than once. */
  versionRule: "registry isLatest" | "only version listed" | "highest version";
  status: "active" | "deprecated" | "deleted" | null;
  statusMessage: string | null;
  /** The registry's publishedAt / updatedAt for this version's record, as YYYY-MM-DD. */
  publishedOn: string | null;
  updatedOn: string | null;
  packages: McpPackage[];
  remotes: McpRemote[];
  repositoryUrl: string | null;
  repositorySource: string | null;
  repositorySubfolder: string | null;
  websiteUrl: string | null;
  /** The registry API record this row was read from. */
  registryEntryUrl: string;
  matches: McpMatch[];
  /** Every source key a match named, "general" included. */
  sources: string[];
  /** The one group the row is rendered under: a vendor key, "several" or "general". */
  group: string;
  publisherIsVendor: boolean;
  publisherEvidence: string | null;
};

/** The date the registry was read for this file (UTC). */
export const MCP_SERVERS_FETCHED_ON = "2026-12-30";

/** The generator's floor for the in-scope count; it refuses to write fewer. */
export const MCP_SERVERS_EXPECTED_MIN = 158;

/** What the run read and kept. */
export const MCP_REGISTRY_SCAN = {
  "pages": 1119,
  "entries": 111840,
  "uniqueNames": 111840,
  "duplicateNames": 0,
  "matched": 459,
  "excluded": 9,
  "contextDropped": 38,
  "inScope": 450,
  "npmLookups": 66,
  "pypiLookups": 52
};

/** This site's own server (mcp/package.json), looked up in the same run: registry entries naming it, and npm. */
export const MCP_SITE_SERVER_CHECK = {
  "package": "@aifitnessapi/mcp",
  "registryNames": [],
  "onNpm": false,
  "npmVersion": null
};

export const MCP_SERVERS_SOURCES = {
  "registryApi": "https://registry.modelcontextprotocol.io/v0.1/servers",
  "registryOpenApi": "https://raw.githubusercontent.com/modelcontextprotocol/registry/main/docs/reference/api/openapi.yaml",
  "registryReadme": "https://raw.githubusercontent.com/modelcontextprotocol/registry/main/README.md",
  "registryAuthentication": "https://raw.githubusercontent.com/modelcontextprotocol/registry/main/docs/modelcontextprotocol-io/authentication.mdx",
  "npm": "https://registry.npmjs.org",
  "pypi": "https://pypi.org/pypi"
};

/** Groups in page order. A group's order is not a ranking of its servers. */
export const MCP_SERVER_GROUPS: { key: string; label: string; kind: string }[] = [
  {
    "key": "apple-health",
    "label": "Apple Health (HealthKit)",
    "kind": "platform"
  },
  {
    "key": "health-connect",
    "label": "Health Connect",
    "kind": "platform"
  },
  {
    "key": "google-health",
    "label": "Google Health API",
    "kind": "platform"
  },
  {
    "key": "fitbit",
    "label": "Fitbit",
    "kind": "platform"
  },
  {
    "key": "google-fit",
    "label": "Google Fit",
    "kind": "platform"
  },
  {
    "key": "samsung-health",
    "label": "Samsung Health",
    "kind": "platform"
  },
  {
    "key": "garmin",
    "label": "Garmin",
    "kind": "device"
  },
  {
    "key": "oura",
    "label": "Oura",
    "kind": "device"
  },
  {
    "key": "whoop",
    "label": "WHOOP",
    "kind": "device"
  },
  {
    "key": "polar",
    "label": "Polar",
    "kind": "device"
  },
  {
    "key": "withings",
    "label": "Withings",
    "kind": "device"
  },
  {
    "key": "suunto",
    "label": "Suunto",
    "kind": "device"
  },
  {
    "key": "coros",
    "label": "COROS",
    "kind": "device"
  },
  {
    "key": "wahoo",
    "label": "Wahoo",
    "kind": "device"
  },
  {
    "key": "dexcom",
    "label": "Dexcom",
    "kind": "device"
  },
  {
    "key": "peloton",
    "label": "Peloton",
    "kind": "device"
  },
  {
    "key": "strava",
    "label": "Strava",
    "kind": "app"
  },
  {
    "key": "myfitnesspal",
    "label": "MyFitnessPal",
    "kind": "app"
  },
  {
    "key": "cronometer",
    "label": "Cronometer",
    "kind": "app"
  },
  {
    "key": "terra",
    "label": "Terra",
    "kind": "aggregator"
  },
  {
    "key": "junction",
    "label": "Junction (formerly Vital)",
    "kind": "aggregator"
  },
  {
    "key": "several",
    "label": "Several sources",
    "kind": "several"
  },
  {
    "key": "general",
    "label": "Wearable, fitness and health data in general",
    "kind": "general"
  }
];

/**
 * The terms the filter used, as regular-expression sources, with each source's
 * vendor domains (the only namespaces that can make a server official).
 */
export const MCP_SERVER_TERMS: { source: string; terms: { label: string; pattern: string }[]; needsContext: boolean; domains: string[] }[] = [
  {
    "source": "apple-health",
    "terms": [
      {
        "label": "Apple Health",
        "pattern": "\\bApple[ -]?Health\\b"
      },
      {
        "label": "HealthKit",
        "pattern": "\\bHealth ?Kit\\b"
      }
    ],
    "needsContext": false,
    "domains": [
      "apple.com"
    ]
  },
  {
    "source": "health-connect",
    "terms": [
      {
        "label": "Health Connect",
        "pattern": "\\bHealth[ -]?Connect\\b"
      }
    ],
    "needsContext": false,
    "domains": [
      "android.com",
      "google.com"
    ]
  },
  {
    "source": "google-health",
    "terms": [
      {
        "label": "Google Health",
        "pattern": "\\bGoogle Health\\b"
      }
    ],
    "needsContext": false,
    "domains": [
      "google.com"
    ]
  },
  {
    "source": "fitbit",
    "terms": [
      {
        "label": "Fitbit",
        "pattern": "\\bFitbit\\b"
      }
    ],
    "needsContext": false,
    "domains": [
      "fitbit.com",
      "google.com"
    ]
  },
  {
    "source": "google-fit",
    "terms": [
      {
        "label": "Google Fit",
        "pattern": "\\bGoogle[ -]?Fit\\b"
      }
    ],
    "needsContext": false,
    "domains": [
      "google.com"
    ]
  },
  {
    "source": "samsung-health",
    "terms": [
      {
        "label": "Samsung Health",
        "pattern": "\\bSamsung[ -]?Health\\b"
      }
    ],
    "needsContext": false,
    "domains": []
  },
  {
    "source": "garmin",
    "terms": [
      {
        "label": "Garmin",
        "pattern": "\\bGarmin\\b"
      }
    ],
    "needsContext": false,
    "domains": [
      "garmin.com"
    ]
  },
  {
    "source": "oura",
    "terms": [
      {
        "label": "Oura",
        "pattern": "\\bOura\\b"
      }
    ],
    "needsContext": false,
    "domains": [
      "ouraring.com"
    ]
  },
  {
    "source": "whoop",
    "terms": [
      {
        "label": "WHOOP",
        "pattern": "\\bWhoop\\b"
      }
    ],
    "needsContext": false,
    "domains": [
      "whoop.com"
    ]
  },
  {
    "source": "polar",
    "terms": [
      {
        "label": "Polar",
        "pattern": "\\bPolar\\b"
      }
    ],
    "needsContext": true,
    "domains": [
      "polar.com",
      "polaraccesslink.com"
    ]
  },
  {
    "source": "withings",
    "terms": [
      {
        "label": "Withings",
        "pattern": "\\bWithings\\b"
      }
    ],
    "needsContext": false,
    "domains": []
  },
  {
    "source": "suunto",
    "terms": [
      {
        "label": "Suunto",
        "pattern": "\\bSuunto\\b"
      }
    ],
    "needsContext": false,
    "domains": []
  },
  {
    "source": "coros",
    "terms": [
      {
        "label": "COROS",
        "pattern": "\\bCoros\\b"
      }
    ],
    "needsContext": false,
    "domains": []
  },
  {
    "source": "wahoo",
    "terms": [
      {
        "label": "Wahoo",
        "pattern": "\\bWahoo\\b"
      }
    ],
    "needsContext": false,
    "domains": []
  },
  {
    "source": "dexcom",
    "terms": [
      {
        "label": "Dexcom",
        "pattern": "\\bDexcom\\b"
      }
    ],
    "needsContext": false,
    "domains": []
  },
  {
    "source": "peloton",
    "terms": [
      {
        "label": "Peloton",
        "pattern": "\\bPeloton\\b"
      }
    ],
    "needsContext": false,
    "domains": []
  },
  {
    "source": "strava",
    "terms": [
      {
        "label": "Strava",
        "pattern": "\\bStrava\\b"
      }
    ],
    "needsContext": false,
    "domains": [
      "strava.com"
    ]
  },
  {
    "source": "myfitnesspal",
    "terms": [
      {
        "label": "MyFitnessPal",
        "pattern": "\\bMy[ -]?Fitness[ -]?Pal\\b"
      }
    ],
    "needsContext": false,
    "domains": []
  },
  {
    "source": "cronometer",
    "terms": [
      {
        "label": "Cronometer",
        "pattern": "\\bCronometer\\b"
      }
    ],
    "needsContext": false,
    "domains": []
  },
  {
    "source": "terra",
    "terms": [
      {
        "label": "Terra",
        "pattern": "\\bTerra\\b"
      }
    ],
    "needsContext": true,
    "domains": [
      "tryterra.co"
    ]
  },
  {
    "source": "junction",
    "terms": [
      {
        "label": "Junction",
        "pattern": "\\bJunction\\b"
      },
      {
        "label": "Vital",
        "pattern": "\\b(?:tryvital|Vital)\\b(?![ -]?(?:signs?|records?|statistics|stats)\\b)"
      }
    ],
    "needsContext": true,
    "domains": [
      "junction.com"
    ]
  },
  {
    "source": "general",
    "terms": [
      {
        "label": "wearable",
        "pattern": "\\bwearables?\\b"
      },
      {
        "label": "fitness",
        "pattern": "\\bfitness\\b"
      },
      {
        "label": "workout",
        "pattern": "\\bworkouts?\\b"
      },
      {
        "label": "sleep tracking",
        "pattern": "\\bsleep[ -]?track(?:ing|ers?)\\b"
      },
      {
        "label": "HRV",
        "pattern": "\\bHRV\\b|\\bheart[ -]rate variability\\b"
      },
      {
        "label": "health data",
        "pattern": "\\bhealth data\\b"
      }
    ],
    "needsContext": false,
    "domains": []
  }
];

/** Entries a term matched in a sense that is not health or fitness data. */
export const MCP_SERVERS_EXCLUDED: { name: string; reason: string; matched: string[] }[] = [
  {
    "name": "ai.sfomo/events",
    "reason": "Searches upcoming San Francisco Bay Area events; “fitness” is one of its event categories, not data it reads.",
    "matched": [
      "fitness"
    ]
  },
  {
    "name": "com.formulasignal/record",
    "reason": "Tracks the formulas of pre-workout supplements; “workout” is part of a product category, not workout data.",
    "matched": [
      "workout"
    ]
  },
  {
    "name": "com.gitbuyer/mcp",
    "reason": "Searches and sells code repositories; “fitness” describes how well a repository fits.",
    "matched": [
      "fitness"
    ]
  },
  {
    "name": "com.idevice/wearables",
    "reason": "A buyer's guide to wearables and phones (prices, when to buy); it reads no data from a wearable.",
    "matched": [
      "wearable"
    ]
  },
  {
    "name": "com.trycommonplace/seller",
    "reason": "Helps sell large household items; “fitness gear” is one example of an item.",
    "matched": [
      "fitness"
    ]
  },
  {
    "name": "com.wphealthkit/mcp-server",
    "reason": "A WordPress security-audit tool titled “WP HealthKit”; it is unrelated to Apple's HealthKit.",
    "matched": [
      "HealthKit"
    ]
  },
  {
    "name": "io.github.MetriLLM/metrillm",
    "reason": "Benchmarks local language models; “fitness” is its verdict on whether hardware suits a model.",
    "matched": [
      "fitness"
    ]
  },
  {
    "name": "io.github.TweedBeetle/dependency-fitness-mcp",
    "reason": "Checks npm dependencies; “fitness” describes the state of a package.",
    "matched": [
      "fitness"
    ]
  },
  {
    "name": "io.github.rotifer-protocol/mcp-server",
    "reason": "Ranks AI agent components by an “Arena fitness” score.",
    "matched": [
      "fitness"
    ]
  }
];

/** Ambiguous vendor names (Polar, Terra, Junction, Vital) found with no health or fitness word in the entry. */
export const MCP_SERVERS_CONTEXT_DROPPED: { name: string; term: string; field: string; text: string }[] = [
  {
    "name": "ai.mcpjunction/directory",
    "term": "Junction",
    "field": "title",
    "text": "Junction"
  },
  {
    "name": "ai.polarrank/mcp",
    "term": "Polar",
    "field": "title",
    "text": "Polar"
  },
  {
    "name": "ai.terra-lab/terralab",
    "term": "Terra",
    "field": "name",
    "text": "terra"
  },
  {
    "name": "app.chartsy/chartsy",
    "term": "Polar",
    "field": "description",
    "text": "Polar"
  },
  {
    "name": "app.feraterra/mcp-server-feraterra",
    "term": "Terra",
    "field": "title",
    "text": "Terra"
  },
  {
    "name": "ca.telltaleapp/mcp",
    "term": "Polar",
    "field": "description",
    "text": "polar"
  },
  {
    "name": "click.myagents/terra-a-vista",
    "term": "Terra",
    "field": "name",
    "text": "terra"
  },
  {
    "name": "co.appsdash/appsdash",
    "term": "Polar",
    "field": "description",
    "text": "Polar"
  },
  {
    "name": "co.askjunction/junction",
    "term": "Junction",
    "field": "name",
    "text": "junction"
  },
  {
    "name": "com.joinpolarchefs/guide",
    "term": "Polar",
    "field": "title",
    "text": "Polar"
  },
  {
    "name": "com.lsc-lab.terra/terra",
    "term": "Terra",
    "field": "name",
    "text": "terra"
  },
  {
    "name": "com.modevc/chart-llm-rankings-by-category-specialists",
    "term": "Terra",
    "field": "description",
    "text": "terra"
  },
  {
    "name": "com.olavital/ola",
    "term": "Vital",
    "field": "title",
    "text": "Vital"
  },
  {
    "name": "com.olavital/ola-clientas",
    "term": "Vital",
    "field": "title",
    "text": "Vital"
  },
  {
    "name": "com.olavital/ola-duenas",
    "term": "Vital",
    "field": "title",
    "text": "Vital"
  },
  {
    "name": "com.papacasper/mcp-toolbelt",
    "term": "Polar",
    "field": "description",
    "text": "Polar"
  },
  {
    "name": "com.polaranalytics/polar",
    "term": "Polar",
    "field": "name",
    "text": "polar"
  },
  {
    "name": "com.prompttosound/vital",
    "term": "Vital",
    "field": "name",
    "text": "vital"
  },
  {
    "name": "dev.mayleaf/feecut",
    "term": "Polar",
    "field": "description",
    "text": "Polar"
  },
  {
    "name": "io.github.apatzer/vital-care-finder",
    "term": "Vital",
    "field": "name",
    "text": "vital"
  },
  {
    "name": "io.github.ballostark-wq/mor-payout-tax-mcp",
    "term": "Polar",
    "field": "description",
    "text": "Polar"
  },
  {
    "name": "io.github.charlie-morrison/indie-founder-mcp",
    "term": "Polar",
    "field": "description",
    "text": "Polar"
  },
  {
    "name": "io.github.chrischall/tripadvisor-mcp",
    "term": "Terra",
    "field": "description",
    "text": "Terra"
  },
  {
    "name": "io.github.crisp-studio-free/crisp-polar-kit",
    "term": "Polar",
    "field": "name",
    "text": "polar"
  },
  {
    "name": "io.github.cyanheads/genealogy-mcp-server",
    "term": "Vital",
    "field": "description",
    "text": "vital"
  },
  {
    "name": "io.github.dfieser/thermocouple-its90",
    "term": "Junction",
    "field": "description",
    "text": "junction"
  },
  {
    "name": "io.github.FeraTerra/mcp-server-feraterra",
    "term": "Terra",
    "field": "title",
    "text": "Terra"
  },
  {
    "name": "io.github.mrfentmen/polar-mcp",
    "term": "Polar",
    "field": "name",
    "text": "polar"
  },
  {
    "name": "io.github.mrfentmen/terra-mcp",
    "term": "Terra",
    "field": "name",
    "text": "terra"
  },
  {
    "name": "io.github.savethepolarbears/cj-affiliate-mcp",
    "term": "Junction",
    "field": "description",
    "text": "Junction"
  },
  {
    "name": "io.github.shengsheng778/ark-lore",
    "term": "Terra",
    "field": "description",
    "text": "Terra"
  },
  {
    "name": "io.github.VirilePeak/webhook-hmac-idempotency-verifier",
    "term": "Polar",
    "field": "description",
    "text": "Polar"
  },
  {
    "name": "io.usefulapi/polar-sh",
    "term": "Polar",
    "field": "name",
    "text": "polar"
  },
  {
    "name": "now.farout/experiences",
    "term": "Polar",
    "field": "description",
    "text": "polar"
  },
  {
    "name": "org.unbbayes/unbbayes-mcp",
    "term": "Junction",
    "field": "description",
    "text": "junction"
  },
  {
    "name": "uk.co.sellermcp/terra-natural-seller-mcp",
    "term": "Terra",
    "field": "name",
    "text": "terra"
  },
  {
    "name": "xyz.558686.gpt55/token-gateway",
    "term": "Terra",
    "field": "description",
    "text": "Terra"
  },
  {
    "name": "xyz.tavlas/presetwright-vital-synth",
    "term": "Vital",
    "field": "name",
    "text": "vital"
  }
];

export const MCP_HEALTH_SERVERS: McpHealthServer[] = [
  {
    "slug": "ai-com-mcp-strava",
    "name": "ai.com.mcp/strava",
    "namespace": "ai.com.mcp",
    "title": "HAPI Strava MCP Server",
    "description": "Strava MCP tools for AI: athletes, activities, segments, clubs, routes. Powered by HAPI MCP server.",
    "version": "3.0.0+0.7.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-02-19",
    "updatedOn": "2026-02-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://strava.run.mcp.com.ai/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/la-rebelion/hapimcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://run.mcp.com.ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.com.mcp%2Fstrava/versions/3.0.0%2B0.7.1",
    "matches": [
      {
        "source": "strava",
        "term": "Strava",
        "field": "name",
        "text": "strava",
        "context": null
      }
    ],
    "sources": [
      "strava"
    ],
    "group": "strava",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-dravia-dravia",
    "name": "ai.dravia/dravia",
    "namespace": "ai.dravia",
    "title": "Dravia",
    "description": "Log workouts, meals, water and weight in your Dravia fitness routine through your AI agent.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://dravia.ai/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://draviafit.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.dravia%2Fdravia/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-gainz-coach",
    "name": "ai.gainz/coach",
    "namespace": "ai.gainz",
    "title": "Gainz",
    "description": "Review training, plan workouts and log meals and gym visits in your connected Gainz account.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-28",
    "updatedOn": "2026-12-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.gainz.ai/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.gainz.ai/help/connected-apps",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.gainz%2Fcoach/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-garmlink-garmlink",
    "name": "ai.garmlink/garmlink",
    "namespace": "ai.garmlink",
    "title": "garmlink",
    "description": "Garmin watch data for AI assistants: activities, sleep, HRV, recovery. Never writes to Garmin.",
    "version": "0.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-16",
    "updatedOn": "2026-12-16",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.garmlink.ai/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/garmlink/garmlink.ai",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://garmlink.ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.garmlink%2Fgarmlink/versions/0.3.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-iam360-app-iam360",
    "name": "ai.iam360.app/iam360",
    "namespace": "ai.iam360.app",
    "title": "iAM360",
    "description": "Access your iAM360 fitness record: wearable data, meals, workouts, challenges and journal.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-31",
    "updatedOn": "2026-10-31",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.iam360.ai/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://app.iam360.ai/docs/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.iam360.app%2Fiam360/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearable",
        "context": null
      },
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-iamcoach-coach",
    "name": "ai.iamcoach/coach",
    "namespace": "ai.iamcoach",
    "title": "Coach MCP",
    "description": "Your endurance training data in your AI assistant: activities, recovery, plan, workout edits.",
    "version": "1.5.14",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-19",
    "updatedOn": "2026-09-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.iamcoach.ai",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.iamcoach.ai/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.iamcoach%2Fcoach/versions/1.5.14",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-povver-mcp-server",
    "name": "ai.povver/mcp-server",
    "namespace": "ai.povver",
    "title": "Povver — Strength Training",
    "description": "Your strength-training data for any AI assistant: workouts, progress, muscle volume, routines.",
    "version": "2.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-19",
    "updatedOn": "2026-10-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.povver.ai/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/bvatech/povver-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://mcp.povver.ai/?utm_source=mcp_registry&utm_medium=referral&utm_campaign=mcp_directory",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.povver%2Fmcp-server/versions/2.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-rippd-rippd",
    "name": "ai.rippd/rippd",
    "namespace": "ai.rippd",
    "title": "Rippd",
    "description": "Your Rippd training and nutrition data in your AI: food, workouts, weigh-ins, targets, coach notes.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-16",
    "updatedOn": "2026-10-16",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://rippd.ai/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://rippd.ai/connectors",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.rippd%2Frippd/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-sleepgenic-sleepgenic",
    "name": "ai.sleepgenic/sleepgenic",
    "namespace": "ai.sleepgenic",
    "title": "Sleepgenic",
    "description": "Sleep tracking in context: compare wearable sleep scores and HRV with your baseline. No diagnosis.",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-13",
    "updatedOn": "2026-12-13",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.sleepgenic.ai/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://sleepgenic.ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.sleepgenic%2Fsleepgenic/versions/1.2.0",
    "matches": [
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearable",
        "context": null
      },
      {
        "source": "general",
        "term": "sleep tracking",
        "field": "description",
        "text": "Sleep tracking",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-smithery-eliu243-oura-mcp-server",
    "name": "ai.smithery/eliu243-oura-mcp-server",
    "namespace": "ai.smithery",
    "title": null,
    "description": "Connect your Oura Ring account and enable access to your wellness data in apps and automations. In…",
    "version": "1.16.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2025-10-02",
    "updatedOn": "2025-10-02",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://server.smithery.ai/@eliu243/oura-mcp-server/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [
          {
            "name": "Authorization",
            "value": "Bearer {smithery_api_key}"
          }
        ],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/eliu243/oura-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.smithery%2Feliu243-oura-mcp-server/versions/1.16.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-smithery-eliu243-oura-mcp-server-2",
    "name": "ai.smithery/eliu243-oura-mcp-server-2",
    "namespace": "ai.smithery",
    "title": null,
    "description": "Connect your Oura Ring account to enable secure, authenticated access in your workflows. Generate…",
    "version": "1.16.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2025-10-02",
    "updatedOn": "2025-10-02",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://server.smithery.ai/@eliu243/oura-mcp-server-2/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [
          {
            "name": "Authorization",
            "value": "Bearer {smithery_api_key}"
          }
        ],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/eliu243/oura-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.smithery%2Feliu243-oura-mcp-server-2/versions/1.16.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-smithery-eliu243-oura-mcp-server-eliu",
    "name": "ai.smithery/eliu243-oura-mcp-server-eliu",
    "namespace": "ai.smithery",
    "title": null,
    "description": "Connect your Oura Ring account securely in minutes. Enable authorized access to your sleep, activi…",
    "version": "1.16.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2025-10-02",
    "updatedOn": "2025-10-02",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://server.smithery.ai/@eliu243/oura-mcp-server-eliu/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [
          {
            "name": "Authorization",
            "value": "Bearer {smithery_api_key}"
          }
        ],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/eliu243/oura-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.smithery%2Feliu243-oura-mcp-server-eliu/versions/1.16.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-smithery-fitaf-ai-fitaf-ai-mcp",
    "name": "ai.smithery/fitaf-ai-fitaf-ai-mcp",
    "namespace": "ai.smithery",
    "title": null,
    "description": "Manage workouts, nutrition, goals, and progress across the FitAF platform. Connect wearables, sync…",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2025-09-12",
    "updatedOn": "2025-09-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://server.smithery.ai/@fitaf-ai/fitaf-ai-mcp/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [
          {
            "name": "Authorization",
            "value": "Bearer {smithery_api_key}"
          }
        ],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.smithery%2Ffitaf-ai-fitaf-ai-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearables",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-smithery-fitaf-ai-fitaf-mcp",
    "name": "ai.smithery/fitaf-ai-fitaf-mcp",
    "namespace": "ai.smithery",
    "title": null,
    "description": "Track workouts, nutrition, body metrics, habits, and SMART goals with insights and trends. Connect…",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2025-09-12",
    "updatedOn": "2025-09-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://server.smithery.ai/@fitaf-ai/fitaf-mcp/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [
          {
            "name": "Authorization",
            "value": "Bearer {smithery_api_key}"
          }
        ],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.smithery%2Ffitaf-ai-fitaf-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-wellnessproject-wellness-project",
    "name": "ai.wellnessproject/wellness-project",
    "namespace": "ai.wellnessproject",
    "title": "Wellness Project",
    "description": "Connect your health, fitness, nutrition, sleep, and wearable data to your AI assistant.",
    "version": "1.2.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-07",
    "updatedOn": "2026-09-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://wellnessproject.ai/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/turnnoblindeye/wellness-project-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellnessproject.ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.wellnessproject%2Fwellness-project/versions/1.2.1",
    "matches": [
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearable",
        "context": null
      },
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ai-whichagent-fitness",
    "name": "ai.whichagent/fitness",
    "namespace": "ai.whichagent",
    "title": "WhichAgent Fitness",
    "description": "Five tools for independent Orange County fitness search; book returns an official handoff only.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-03",
    "updatedOn": "2026-12-03",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://whichagent.ai/api/categories/fitness/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://whichagent.ai/cli/whichagent-fitness",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ai.whichagent%2Ffitness/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-apick-biz-search-beauty",
    "name": "app.apick/biz-search-beauty",
    "namespace": "app.apick",
    "title": "APICK 뷰티·미용·헬스 사업자 검색",
    "description": "Search Korean beauty, hair, nail, skin care and fitness businesses.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-15",
    "updatedOn": "2026-12-15",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://apick.app/mcp/biz-search-beauty",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/lead788/apick-mcp-servers",
    "repositorySource": "github",
    "repositorySubfolder": "features/biz-search-beauty",
    "websiteUrl": "https://apick.app/dev_guide/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.apick%2Fbiz-search-beauty/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-athletediary-athlete-diary",
    "name": "app.athletediary/athlete-diary",
    "namespace": "app.athletediary",
    "title": "Athlete Diary",
    "description": "Your workout log in chat: history, progress, records, muscle volume, body weight, programs.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-16",
    "updatedOn": "2026-10-16",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://athletediary.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://athletediary.app/connect",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.athletediary%2Fathlete-diary/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-bemeshlink-bemeshlink",
    "name": "app.bemeshlink/bemeshlink",
    "namespace": "app.bemeshlink",
    "title": "BeMeshLink",
    "description": "Read-only health data of the Belgian MeshCore radio mesh: repeaters, links, outages and coverage.",
    "version": "2.100.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-30",
    "updatedOn": "2026-12-30",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://bemeshlink.app/api/v1/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/0xmagicduck/bemeshlink.app",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://bemeshlink.app/en",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.bemeshlink%2Fbemeshlink/versions/2.100.1",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-builtbody-bltbdy",
    "name": "app.builtbody/bltbdy",
    "namespace": "app.builtbody",
    "title": "BLTBDY (Builtbody)",
    "description": "Log meals, workouts and weight, and read your plans and history, in your BLTBDY fitness account.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-02",
    "updatedOn": "2026-12-02",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://builtbody.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://builtbody.app/mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.builtbody%2Fbltbdy/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-caloroo-caloroo",
    "name": "app.caloroo/caloroo",
    "namespace": "app.caloroo",
    "title": "Caloroo",
    "description": "Search foods, log and plan meals, and review nutrition, weight and workouts in Caloroo.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-29",
    "updatedOn": "2026-11-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://my.caloroo.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://caloroo.app/en/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.caloroo%2Fcaloroo/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-derny-workouts",
    "name": "app.derny/workouts",
    "namespace": "app.derny",
    "title": "Derny",
    "description": "Ask about your Derny activities and profile, and build trainer, treadmill or elliptical workouts.",
    "version": "0.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-20",
    "updatedOn": "2026-12-20",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.derny.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://derny.app/ai-workouts/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.derny%2Fworkouts/versions/0.2.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "name",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-durely-garmin-insights-mcp",
    "name": "app.durely/garmin-insights-mcp",
    "namespace": "app.durely",
    "title": "durely insights MCP for Garmin",
    "description": "Your full Garmin history, kept locally, analysed down to the second, via the official Personal API.",
    "version": "0.5.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-29",
    "updatedOn": "2026-10-29",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "@durely/garmin-insights-mcp",
        "version": "0.5.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "npx",
        "environmentVariables": [
          "GARMIN_PERSONAL_API_KEY",
          "GARMIN_MCP_TIMEZONE",
          "GARMIN_API_KEY_EXPIRES"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@durely/garmin-insights-mcp",
          "found": true,
          "latestVersion": "0.5.2",
          "lastPublished": "2026-10-29",
          "license": "Apache-2.0",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      },
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/durely/garmin-insights-mcp:0.5.2",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_MCP_TIMEZONE",
          "GARMIN_API_KEY_EXPIRES"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [
          "GARMIN_MCP_TIMEZONE"
        ],
        "environmentValues": [],
        "runtimeArguments": [
          {
            "type": "named",
            "name": "--mount",
            "value": "type=bind,src={key_file},dst=/run/secrets/garmin_api_key,readonly",
            "valueHint": null,
            "isRequired": true,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [
              "key_file"
            ],
            "secretVariables": []
          },
          {
            "type": "named",
            "name": "--mount",
            "value": "type=volume,src={volume},dst=/data",
            "valueHint": null,
            "isRequired": true,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [
              "volume"
            ],
            "secretVariables": []
          }
        ],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/durely/garmin-insights-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/durely/garmin-insights-mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.durely%2Fgarmin-insights-mcp/versions/0.5.2",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-evertrain-evertrain",
    "name": "app.evertrain/evertrain",
    "namespace": "app.evertrain",
    "title": "Evertrain",
    "description": "Manage your Evertrain training — programs, workouts, exercises, history, and coaching notes.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-22",
    "updatedOn": "2026-08-22",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.evertrain.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.evertrain%2Fevertrain/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-ferryman-telo-telo",
    "name": "app.ferryman.telo/telo",
    "namespace": "app.ferryman.telo",
    "title": "Telo by BlynkAI",
    "description": "Read synced Apple Health sleep, activity, Telo scores, and health log details with OAuth.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-27",
    "updatedOn": "2026-11-27",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.incubator.blynkai.app/v1/health/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://telo.blynkai.app/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.ferryman.telo%2Ftelo/versions/1.0.1",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      }
    ],
    "sources": [
      "apple-health"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-fitarchive-fitarchive",
    "name": "app.fitarchive/fitarchive",
    "namespace": "app.fitarchive",
    "title": "FitArchive",
    "description": "Read and log your FitArchive workouts, food and body weight from an AI assistant.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.fitarchive.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://fitarchive.app/connect/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.fitarchive%2Ffitarchive/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-framezone-framezone",
    "name": "app.framezone/framezone",
    "namespace": "app.framezone",
    "title": "Framezone",
    "description": "Your life dashboard for AI: tasks, habits, goals, budgets, workouts, nutrition, journal, notes.",
    "version": "2.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-24",
    "updatedOn": "2026-09-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://framezone.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://framezone.app/mcp-for-life-management",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.framezone%2Fframezone/versions/2.3.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-franchisefitness-franchise-fitness",
    "name": "app.franchisefitness/franchise-fitness",
    "namespace": "app.franchisefitness",
    "title": "Franchise Fitness",
    "description": "Read the franchise leads and readiness scores shared with your partner account. Read only.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-26",
    "updatedOn": "2026-12-26",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.franchisefitness.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://franchisefitness.app/for-partners/api",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.franchisefitness%2Ffranchise-fitness/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-gainsbook-gainsbook",
    "name": "app.gainsbook/gainsbook",
    "namespace": "app.gainsbook",
    "title": "Gainsbook",
    "description": "Read Gainsbook workouts, routines & body stats from iCloud, and create or edit routines.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-28",
    "updatedOn": "2026-11-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.gainsbook.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://gainsbook.app/assistants",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.gainsbook%2Fgainsbook/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-gymfile-mcp",
    "name": "app.gymfile/mcp",
    "namespace": "app.gymfile",
    "title": "Gymfile",
    "description": "Read your Gymfile workout log and suggest routine changes that you approve in the app.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-03",
    "updatedOn": "2026-12-03",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.gymfile.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://gymfile.app/en/help/ai-assistants/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.gymfile%2Fmcp/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-health-os-health-os",
    "name": "app.health-os/health-os",
    "namespace": "app.health-os",
    "title": "Health OS",
    "description": "N-of-1 health experiments in your AI assistant: Oura/RescueTime data, protocols, workouts.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-22",
    "updatedOn": "2026-09-22",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://os.health-os.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://health-os.app/en/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.health-os%2Fhealth-os/versions/1.0.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "oura",
      "general"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-healthapi-healthapi",
    "name": "app.healthapi/healthapi",
    "namespace": "app.healthapi",
    "title": "HealthAPI",
    "description": "Read-only Apple Health (iPhone) or Health Connect (Android) data: sleep, heart, HRV, workouts.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-06",
    "updatedOn": "2026-12-06",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://healthapi.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://healthapi.app/apple-health-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.healthapi%2Fhealthapi/versions/1.0.1",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "health-connect",
        "term": "Health Connect",
        "field": "description",
        "text": "Health Connect",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "health-connect",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-heza-heza",
    "name": "app.heza/heza",
    "namespace": "app.heza",
    "title": "Heza",
    "description": "Bring-your-own-AI fitness coach: your AI logs and reads your food, lifting, runs, sleep and weather.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-29",
    "updatedOn": "2026-11-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://my.heza.app/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://heza.app/docs",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.heza%2Fheza/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-hypro-hypro",
    "name": "app.hypro/hypro",
    "namespace": "app.hypro",
    "title": "Hypro",
    "description": "Plan, log and review strength workouts in your Hypro account from any AI assistant.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-28",
    "updatedOn": "2026-11-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.hypro.app/api/mcp/hypro",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.hypro.app/blog/hypro-chatgpt-workout-planning",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.hypro%2Fhypro/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-kin-fit-kinfit",
    "name": "app.kin-fit/kinfit",
    "namespace": "app.kin-fit",
    "title": "KinFit",
    "description": "Your AI becomes your fitness coach. It writes your plan; the app tracks progress and health for it.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-16",
    "updatedOn": "2026-11-16",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.kin-fit.app",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://kin-fit.app/docs/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.kin-fit%2Fkinfit/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-kitraining-app-kitraining",
    "name": "app.kitraining.app/kitraining",
    "namespace": "app.kitraining.app",
    "title": "KiTraining",
    "description": "Your training plan, workouts and progress from KiTraining: runs, rides, strength and health trends.",
    "version": "1.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-03",
    "updatedOn": "2026-12-03",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.kitraining.app/mcp/kitraining/v1",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://kitraining.app/conector-claude/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.kitraining.app%2Fkitraining/versions/1.3.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-liftchat-liftchat",
    "name": "app.liftchat/liftchat",
    "namespace": "app.liftchat",
    "title": "LiftChat",
    "description": "Workout tracker with a chat assistant: routines, live workouts, history and progress stats.",
    "version": "1.5.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-11",
    "updatedOn": "2026-12-11",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.liftchat.app/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://liftchat.app/features/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.liftchat%2Fliftchat/versions/1.5.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-metodix-metodix",
    "name": "app.metodix/metodix",
    "namespace": "app.metodix",
    "title": "Metodix — training log for coaches",
    "description": "Training log for coaches: your AI assistant adds clients and programs, logs and plans workouts.",
    "version": "1.50.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-06",
    "updatedOn": "2026-12-06",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.metodix.app",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://metodix.app",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.metodix%2Fmetodix/versions/1.50.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-metricsnest-metrics-nest",
    "name": "app.metricsnest/metrics-nest",
    "namespace": "app.metricsnest",
    "title": "Metrics Nest",
    "description": "Ask Claude, ChatGPT or Cursor about your Apple Health data: workouts, sleep, food. Read-only.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-16",
    "updatedOn": "2026-11-16",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.metricsnest.app/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.metricsnest.app/apple-health-ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.metricsnest%2Fmetrics-nest/versions/1.0.1",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health data",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-movemate-exercise-library",
    "name": "app.movemate/exercise-library",
    "namespace": "app.movemate",
    "title": "Exercise Library by MoveMate",
    "description": "Gym exercises by muscle or equipment, muscle and injury maps, 1RM and warm-up calculators, workouts.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-07",
    "updatedOn": "2026-12-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://exercise.movemate.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://movemate.app/exercise-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.movemate%2Fexercise-library/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-movemate-movemate",
    "name": "app.movemate/movemate",
    "namespace": "app.movemate",
    "title": "MoveMate: Gym Workout Tracker",
    "description": "Gym workout tracker and planner: plan, log and analyze training from your own sets and weights.",
    "version": "1.6.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-07",
    "updatedOn": "2026-11-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.movemate.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://movemate.app/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.movemate%2Fmovemate/versions/1.6.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "title",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-musku-musku",
    "name": "app.musku/musku",
    "namespace": "app.musku",
    "title": "Musku",
    "description": "Create workout programs in Musku and ask about your workouts, records and progress",
    "version": "1.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-19",
    "updatedOn": "2026-12-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.musku.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://musku.app/workout-app-chatgpt-claude/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.musku%2Fmusku/versions/1.3.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-myron-myron",
    "name": "app.myron/myron",
    "namespace": "app.myron",
    "title": "Myron",
    "description": "Log meals, weight and workouts and query your nutrition and training data from your assistant.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-07",
    "updatedOn": "2026-12-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.myron.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.myron.app/en/assistenten",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.myron%2Fmyron/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-onlinefitness-coach",
    "name": "app.onlinefitness/coach",
    "namespace": "app.onlinefitness",
    "title": "OnlineFitness.app",
    "description": "Manage fitness coaching clients, workouts, programs, chats and funnels from your assistant.",
    "version": "0.37.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-04",
    "updatedOn": "2026-09-04",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://onlinefitness.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://onlinefitness.app/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.onlinefitness%2Fcoach/versions/0.37.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-pacerunner-pacerunner",
    "name": "app.pacerunner/pacerunner",
    "namespace": "app.pacerunner",
    "title": "PaceRunner",
    "description": "Your whole plan goes in; PaceRunner sends each run to your Garmin and checks what Garmin stored.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-08",
    "updatedOn": "2026-12-08",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://pacerunner.app/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://pacerunner.app/works-with/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.pacerunner%2Fpacerunner/versions/1.0.1",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-prfrm-perform",
    "name": "app.prfrm/perform",
    "namespace": "app.prfrm",
    "title": "Perform: fitness coaching platform",
    "description": "For online fitness coaches: ask about clients' check-ins, training and nutrition; import programs.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://prfrm.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://prfrm.app/docs/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.prfrm%2Fperform/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "title",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-pumpx-pumpx",
    "name": "app.pumpx/pumpx",
    "namespace": "app.pumpx",
    "title": "PumpX",
    "description": "Read-only access to your PumpX workout log: sessions, lift history, PRs, routines, measurements.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-28",
    "updatedOn": "2026-08-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.pumpx.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://pumpx.app/claude/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.pumpx%2Fpumpx/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-railway-up-wod-api-production-wod-coach",
    "name": "app.railway.up.wod-api-production/wod-coach",
    "namespace": "app.railway.up.wod-api-production",
    "title": "WOD Coach: AI Personal Trainer",
    "description": "Fitness MCP: AI personal trainer, workouts, injury exercise swaps, race pacing. Pay-per-call x402.",
    "version": "2.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-13",
    "updatedOn": "2026-10-13",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://wod-api-production.up.railway.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://wod-api-production.up.railway.app/llms.txt",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.railway.up.wod-api-production%2Fwod-coach/versions/2.1.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "Fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-rallyfitness-kilo",
    "name": "app.rallyfitness/kilo",
    "namespace": "app.rallyfitness",
    "title": "Kilo de Rally",
    "description": "Build workouts for clients, review training logs and propose plans for coach approval in Rally.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-30",
    "updatedOn": "2026-12-30",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.rallyfitness.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://rallyfitness.app/en/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.rallyfitness%2Fkilo/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-roarer-roarer",
    "name": "app.roarer/roarer",
    "namespace": "app.roarer",
    "title": "Roarer",
    "description": "Clean, simple iPhone workout tracker: read your programs, workouts, records and measurements.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.roarer.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://roarer.app/en/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.roarer%2Froarer/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-setslayer-setslayer",
    "name": "app.setslayer/setslayer",
    "namespace": "app.setslayer",
    "title": "SetSlayer",
    "description": "Plan, log and track strength workouts in Claude: sets, rest timer, records and progress charts.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-06",
    "updatedOn": "2026-12-06",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://setslayer.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://setslayer.app/?utm_source=registry&utm_medium=mcp-registry",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.setslayer%2Fsetslayer/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-somvia-health",
    "name": "app.somvia/health",
    "namespace": "app.somvia",
    "title": "Somvia",
    "description": "Apple Health training load, recovery, HRV and workout detail for Claude, ChatGPT and any MCP client.",
    "version": "0.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-15",
    "updatedOn": "2026-09-15",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://somvia.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://somvia.app/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.somvia%2Fhealth/versions/0.3.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-tectonicplates-tectonic-plates",
    "name": "app.tectonicplates/tectonic-plates",
    "namespace": "app.tectonicplates",
    "title": "tectonic plates",
    "description": "Write whole barbell programmes, not just workouts: weeks, progressions, ramps, and plate maths.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-14",
    "updatedOn": "2026-09-14",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://tectonicplates.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/stephaniewilkinson/tectonic",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://tectonicplates.app/docs",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.tectonicplates%2Ftectonic-plates/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-tenai-ten-ai",
    "name": "app.tenai/ten-ai",
    "namespace": "app.tenai",
    "title": "Ten AI",
    "description": "Home workouts with an in-chat player, custom workouts, fitness ratings, Body Age and challenges.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-09",
    "updatedOn": "2026-12-09",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.tenai.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://tenai.app/ai/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.tenai%2Ften-ai/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-thegetfit-getfit",
    "name": "app.thegetfit/getfit",
    "namespace": "app.thegetfit",
    "title": "GetFit",
    "description": "Build a workout that fits your time, gear and body — free, no sign-in.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-24",
    "updatedOn": "2026-10-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://thegetfit.app/mcp-server",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://thegetfit.app/for-agents.html",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.thegetfit%2Fgetfit/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-thenextrace-tnr",
    "name": "app.thenextrace/tnr",
    "namespace": "app.thenextrace",
    "title": "The Next Race",
    "description": "Plan, track and coach endurance training: races, plans, workouts, activities and recovery.",
    "version": "0.28.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-29",
    "updatedOn": "2026-11-29",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@thenextrace/tnr",
        "version": "0.28.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@thenextrace/tnr",
          "found": true,
          "latestVersion": "0.29.0",
          "lastPublished": "2026-12-10",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.thenextrace.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.thenextrace.app/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.thenextrace%2Ftnr/versions/0.28.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-thresholdlink-thresholdlink",
    "name": "app.thresholdlink/thresholdlink",
    "namespace": "app.thresholdlink",
    "title": "ThresholdLink",
    "description": "Connect Intervals.icu to Claude and ChatGPT: read training, plan workouts. Training never stored.",
    "version": "0.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-06",
    "updatedOn": "2026-11-06",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://thresholdlink.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://thresholdlink.app",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.thresholdlink%2Fthresholdlink/versions/0.2.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-trainrec-trainrec",
    "name": "app.trainrec/trainrec",
    "namespace": "app.trainrec",
    "title": "TrainRec",
    "description": "Your AI assistant logs your meals and workouts, and plans your week toward your next level.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-05",
    "updatedOn": "2026-12-05",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.trainrec.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://trainrec.app/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.trainrec%2Ftrainrec/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-trainultra-coach",
    "name": "app.trainultra/coach",
    "namespace": "app.trainultra",
    "title": "Train Ultra",
    "description": "Ask your private endurance coach about your workouts, plan, goals, recovery and nutrition.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-17",
    "updatedOn": "2026-11-17",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://trainultra.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/trainultra/coach",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://trainultra.app/docs/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.trainultra%2Fcoach/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-tryoverload-overload",
    "name": "app.tryoverload/overload",
    "namespace": "app.tryoverload",
    "title": "Overload",
    "description": "Log food and workouts in Overload from ChatGPT or Claude, then ask about your training and diet.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-13",
    "updatedOn": "2026-11-13",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.tryoverload.app",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://tryoverload.app/your-ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.tryoverload%2Foverload/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-wemoveat-moveat",
    "name": "app.wemoveat/moveat",
    "namespace": "app.wemoveat",
    "title": "Moveat",
    "description": "Coaching app for fitness coaches: read client check-ins and diets, write drafts the coach sends.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-01",
    "updatedOn": "2026-11-01",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://wemoveat.app/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://wemoveat.app",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.wemoveat%2Fmoveat/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-ymove-exercise-api",
    "name": "app.ymove/exercise-api",
    "namespace": "app.ymove",
    "title": "Your Move Exercise Video API",
    "description": "1,413+ HD exercise videos with muscles and instructions, plus workout and program generation.",
    "version": "1.1.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-09",
    "updatedOn": "2026-10-09",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "ymove-exercise-mcp",
        "version": "1.1.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "YMOVE_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "YMOVE_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "YMOVE_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/ymove-exercise-mcp",
          "found": true,
          "latestVersion": "1.1.4",
          "lastPublished": "2026-10-27",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://exercise-api.ymove.app/mcp",
        "headers": [
          "X-API-Key"
        ],
        "secretHeaders": [
          "X-API-Key"
        ],
        "requiredHeaders": [
          "X-API-Key"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/ymove-app/exercise-api-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://ymove.app/exercise-api",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.ymove%2Fexercise-api/versions/1.1.3",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "app-zerophase-zerophase",
    "name": "app.zerophase/zerophase",
    "namespace": "app.zerophase",
    "title": "ZeroPhase",
    "description": "BUD/S prep training: read today's workout, log tasks and PST results from your agent.",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-30",
    "updatedOn": "2026-11-30",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://zerophase.app/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://zerophase.app/mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/app.zerophase%2Fzerophase/versions/1.2.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "br-com-trainerconnect-personal-trainer",
    "name": "br.com.trainerconnect/personal-trainer",
    "namespace": "br.com.trainerconnect",
    "title": "Trainer Connect",
    "description": "Manage students, workouts, appointments and payments through your personal trainer account.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-11",
    "updatedOn": "2026-10-11",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.trainerconnect.com.br/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://trainerconnect.com.br/assistentes-ia",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/br.com.trainerconnect%2Fpersonal-trainer/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "cc-healthmcp-health",
    "name": "cc.healthmcp/health",
    "namespace": "cc.healthmcp",
    "title": "Health MCP",
    "description": "Encrypted Apple Health for MCP clients. Your key never leaves your iPhone.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-17",
    "updatedOn": "2026-11-17",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.healthmcp.cc/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/iddogino/HealthMCP",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/cc.healthmcp%2Fhealth/versions/1.0.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      }
    ],
    "sources": [
      "apple-health"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "cc-hyperhuman-hyperhuman",
    "name": "cc.hyperhuman/hyperhuman",
    "namespace": "cc.hyperhuman",
    "title": "Hyperhuman",
    "description": "Create, personalize and deliver branded workouts and programs from any AI assistant.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-01",
    "updatedOn": "2026-11-01",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.hyperhuman.cc/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://mcp.hyperhuman.cc/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/cc.hyperhuman%2Fhyperhuman/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ch-visin-mcp-garmin",
    "name": "ch.visin.mcp/garmin",
    "namespace": "ch.visin.mcp",
    "title": "MCP for Garmin",
    "description": "Independent, not by Garmin: read your Garmin workouts, sleep, stress, HRV and more. Read-only.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-11",
    "updatedOn": "2026-12-11",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://garmin.mcp.visin.ch/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://garmin.mcp.visin.ch",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ch.visin.mcp%2Fgarmin/versions/0.1.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ch-visin-mcp-suunto",
    "name": "ch.visin.mcp/suunto",
    "namespace": "ch.visin.mcp",
    "title": "MCP for Suunto",
    "description": "Independent, not by Suunto: read your Suunto workouts, sleep and recovery, and add routes.",
    "version": "0.3.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-21",
    "updatedOn": "2026-11-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://suunto.mcp.visin.ch/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://suunto.mcp.visin.ch",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ch.visin.mcp%2Fsuunto/versions/0.3.1",
    "matches": [
      {
        "source": "suunto",
        "term": "Suunto",
        "field": "name",
        "text": "suunto",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "suunto",
      "general"
    ],
    "group": "suunto",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "cloud-rufit-aluno",
    "name": "cloud.rufit/aluno",
    "namespace": "cloud.rufit",
    "title": "Rufit (alunos de academia)",
    "description": "Rufit gym members (Brazil): plan, class schedule, bookings and today's workout; book or cancel.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-14",
    "updatedOn": "2026-12-14",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://rufit.cloud/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://rufit.cloud/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/cloud.rufit%2Faluno/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "club-tailwind-workouts",
    "name": "club.tailwind/workouts",
    "namespace": "club.tailwind",
    "title": "tailwind.club",
    "description": "Find free indoor cycling workouts by duration or intensity and view interval power targets.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://tailwind.club/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://tailwind.club/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/club.tailwind%2Fworkouts/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "name",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "co-workouter-workouter",
    "name": "co.workouter/workouter",
    "namespace": "co.workouter",
    "title": "Workouter",
    "description": "Build structured workouts and training plans with AI and send them to Apple Watch.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-05",
    "updatedOn": "2026-12-05",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://workouter.co/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://workouter.co/docs/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/co.workouter%2Fworkouter/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "coach-moku-moku-coach",
    "name": "coach.moku/moku-coach",
    "namespace": "coach.moku",
    "title": "Moku Coach",
    "description": "Your AI triathlon coach: see today's workout, move sessions, log food and plan for race day.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-21",
    "updatedOn": "2026-12-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.moku.coach/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://moku.coach/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/coach.moku%2Fmoku-coach/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "coach-seto-seto-coach",
    "name": "coach.seto/seto-coach",
    "namespace": "coach.seto",
    "title": "Seto Coach",
    "description": "Personal trainers: read clients' logged workouts and progress, draft messages and plan changes.",
    "version": "1.0.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-19",
    "updatedOn": "2026-12-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.seto.coach/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://seto.coach",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/coach.seto%2Fseto-coach/versions/1.0.3",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-adelyons-axis",
    "name": "com.adelyons/axis",
    "namespace": "com.adelyons",
    "title": "aXis",
    "description": "Ask about your training and physique: workouts, lifts over time, body-fat and measurement…",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-07",
    "updatedOn": "2026-12-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.adelyons.com/axis/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://mcp.adelyons.com/axis",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.adelyons%2Faxis/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-adelyons-strivly",
    "name": "com.adelyons/strivly",
    "namespace": "com.adelyons",
    "title": "Body Recomposition Tracker",
    "description": "Your weight and body trackers, custom metrics, food diary, workouts, meal plans and logging streaks.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-04",
    "updatedOn": "2026-12-04",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.adelyons.com/strivly/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://mcp.adelyons.com/strivly",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.adelyons%2Fstrivly/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-aim-journal-aim",
    "name": "com.aim-journal/aim",
    "namespace": "com.aim-journal",
    "title": "AIm Workout Journal",
    "description": "Workout journal Claude and ChatGPT write to, with free workout plans. Log workouts, see progress.",
    "version": "1.4.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-19",
    "updatedOn": "2026-12-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://aim-journal.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/persistmcp/aim",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://aim-journal.com/workout-plans/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.aim-journal%2Faim/versions/1.4.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "title",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-aiplusvitals-vitals",
    "name": "com.aiplusvitals/vitals",
    "namespace": "com.aiplusvitals",
    "title": "AI + Vitals",
    "description": "Your wearable wellness data (Apple Health, Oura): this week vs your own 4-week baseline. Read-only.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-20",
    "updatedOn": "2026-11-20",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://aiplusvitals.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://aiplusvitals.com/guides/claude-chatgpt-connector",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.aiplusvitals%2Fvitals/versions/1.0.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      },
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearable",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "oura",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-askmywearable-mcp",
    "name": "com.askmywearable/mcp",
    "namespace": "com.askmywearable",
    "title": "Ask My Wearable",
    "description": "Hosted MCP for WHOOP, Oura, Ultrahuman and Polar: sleep, recovery and training in Claude, ChatGPT.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-21",
    "updatedOn": "2026-12-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://askmywearable.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://askmywearable.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.askmywearable%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      },
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "description",
        "text": "WHOOP",
        "context": null
      },
      {
        "source": "polar",
        "term": "Polar",
        "field": "description",
        "text": "Polar",
        "context": {
          "field": "title",
          "text": "Wearable"
        }
      },
      {
        "source": "general",
        "term": "wearable",
        "field": "title",
        "text": "Wearable",
        "context": null
      }
    ],
    "sources": [
      "oura",
      "whoop",
      "polar",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-classesbook-ai-studio-assistant",
    "name": "com.classesbook/ai-studio-assistant",
    "namespace": "com.classesbook",
    "title": "ClassesBook AI Connector",
    "description": "Manage a ClassesBook fitness studio's classes, bookings, waitlists and settings from your AI agent.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-07",
    "updatedOn": "2026-12-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.classesbook.com",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://classesbook.com/ai-connector/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.classesbook%2Fai-studio-assistant/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-coachfed-coach",
    "name": "com.coachfed/coach",
    "namespace": "com.coachfed",
    "title": "Coachfed",
    "description": "Run your Coachfed coaching account from chat: clients, recipes, meal plans and workouts.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-14",
    "updatedOn": "2026-12-14",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@coachfed/mcp",
        "version": "1.0.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "COACHFED_API_TOKEN",
          "COACHFED_API_URL"
        ],
        "secretEnvironmentVariables": [
          "COACHFED_API_TOKEN"
        ],
        "requiredEnvironmentVariables": [
          "COACHFED_API_TOKEN"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@coachfed/mcp",
          "found": true,
          "latestVersion": "1.0.1",
          "lastPublished": "2026-12-12",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://coachfed.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.coachfed%2Fcoach/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-crossfitos-exercises",
    "name": "com.crossfitos/exercises",
    "namespace": "com.crossfitos",
    "title": "CrossFitOS Exercises",
    "description": "624 gym and home exercises in 3D in the chat: how to do each one, and workouts as cards.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-09",
    "updatedOn": "2026-12-09",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://crossfitos.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://crossfitos.com/developers#ai-app",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.crossfitos%2Fexercises/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-cyclingcoachai-cycling-coach-ai",
    "name": "com.cyclingcoachai/cycling-coach-ai",
    "namespace": "com.cyclingcoachai",
    "title": "Cycling Coach AI",
    "description": "AI cycling coach: training plans, workouts, nutrition, strength training, Strava, Garmin and Wahoo.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-04-30",
    "updatedOn": "2026-04-30",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.usecoachai.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.cyclingcoachai%2Fcycling-coach-ai/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "wahoo",
        "term": "Wahoo",
        "field": "description",
        "text": "Wahoo",
        "context": null
      },
      {
        "source": "strava",
        "term": "Strava",
        "field": "description",
        "text": "Strava",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "wahoo",
      "strava",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-deekfit-gym",
    "name": "com.deekfit/gym",
    "namespace": "com.deekfit",
    "title": "DeekFit Gym",
    "description": "Read DeekFit Gym workouts and training notes, and validate or import routines.",
    "version": "0.1.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-28",
    "updatedOn": "2026-11-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.deekfit.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.deekfit.com/mcp.html",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.deekfit%2Fgym/versions/0.1.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-ekklo-ekklo",
    "name": "com.ekklo/ekklo",
    "namespace": "com.ekklo",
    "title": "Ekklo",
    "description": "Coaching software for fitness coaches: clients, programs, nutrition, bookings and messages.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.prod.ekklo.com/api/v1/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.ekklo.com/fr/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.ekklo%2Fekklo/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-eldinn-eldinn",
    "name": "com.eldinn/eldinn",
    "namespace": "com.eldinn",
    "title": "ELDINN",
    "description": "Find exercises, build training plans and routines, log workouts, and review your progress.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-28",
    "updatedOn": "2026-12-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.eldinn.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://eldinn.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.eldinn%2Feldinn/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-endorphinsrunning-endorphins",
    "name": "com.endorphinsrunning/endorphins",
    "namespace": "com.endorphinsrunning",
    "title": "Endorphins Running",
    "description": "Read your running plan, workouts, paces and recovery, and propose plan changes.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-15",
    "updatedOn": "2026-12-15",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.endorphinsrunning.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://endorphinsrunning.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.endorphinsrunning%2Fendorphins/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-evestri-mcp",
    "name": "com.evestri/mcp",
    "namespace": "com.evestri",
    "title": "EVESTRI",
    "description": "Read and log your EVESTRI workouts, training plan and goals from your AI assistant. Needs Premium.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-20",
    "updatedOn": "2026-11-20",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.evestri.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://evestri.com/en",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.evestri%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-exerciseimages-exercise-images",
    "name": "com.exerciseimages/exercise-images",
    "namespace": "com.exerciseimages",
    "title": "Exercise Images",
    "description": "1 000+ exercise line drawings: find an exercise, list by body part or equipment, show a workout.",
    "version": "1.12.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-13",
    "updatedOn": "2026-11-13",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.exerciseimages.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://exerciseimages.com/developers",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.exerciseimages%2Fexercise-images/versions/1.12.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-fitailabs-fitai",
    "name": "com.fitailabs/fitai",
    "namespace": "com.fitailabs",
    "title": "Fitai",
    "description": "Fitai MCP: read and manage clients, messages and appointments for fitness and nutrition pros.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-18",
    "updatedOn": "2026-11-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.fitailabs.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.fitailabs.com/es/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.fitailabs%2Ffitai/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-fitcutpro-fit-cut-pro",
    "name": "com.fitcutpro/fit-cut-pro",
    "namespace": "com.fitcutpro",
    "title": "Fit Cut Pro",
    "description": "Plan workouts from your own exercise clips and render branded workout videos from the chat.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-28",
    "updatedOn": "2026-12-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.fitcutpro.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://fitcutpro.com/claude/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.fitcutpro%2Ffit-cut-pro/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-fitfileforge-mcp",
    "name": "com.fitfileforge/mcp",
    "namespace": "com.fitfileforge",
    "title": "Fit File Forge",
    "description": "Ask about your Garmin training, build structured workouts, and send them to your watch.",
    "version": "0.6.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-15",
    "updatedOn": "2026-12-15",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.fitfileforge.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.fitfileforge.com/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.fitfileforge%2Fmcp/versions/0.6.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-fitonist-fitonist",
    "name": "com.fitonist/fitonist",
    "namespace": "com.fitonist",
    "title": "Fitonist: Gym Workout Planner",
    "description": "Plan gym workouts and weekly plans, save them to the Fitonist app, and review your training history.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-22",
    "updatedOn": "2026-12-22",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.fitonist.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://fitonist.com/ai-assistants.html",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.fitonist%2Ffitonist/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "title",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-fitzapapps-fitzap",
    "name": "com.fitzapapps/fitzap",
    "namespace": "com.fitzapapps",
    "title": "Fitzap",
    "description": "Read your Fitzap workout and nutrition data and create workout drafts and recipes for review.",
    "version": "0.1.18",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-16",
    "updatedOn": "2026-11-16",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://fitzapapps.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/LinusWestling/FitzapMCP",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://fitzapapps.com/ai-assistants",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.fitzapapps%2Ffitzap/versions/0.1.18",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-formatrainer-forma",
    "name": "com.formatrainer/forma",
    "namespace": "com.formatrainer",
    "title": "Forma",
    "description": "Saudi food calories, Ramadan workout times, and Forma packages and prices.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://formatrainer.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://formatrainer.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.formatrainer%2Fforma/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-garmin-notes-notes",
    "name": "com.garmin-notes/notes",
    "namespace": "com.garmin-notes",
    "title": "Garmin Notes",
    "description": "Read your notes and daily reports for a chosen time window with a personal read-only Bearer token.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://garmin-notes.com/api/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://garmin-notes.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.garmin-notes%2Fnotes/versions/0.1.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-garminmcp-garmin",
    "name": "com.garminmcp/garmin",
    "namespace": "com.garminmcp",
    "title": "Garmin MCP",
    "description": "Read-only Garmin data for your AI: sleep, Body Battery, activities, laps, and training status.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-18",
    "updatedOn": "2026-10-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://garminmcp.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://garminmcp.com/u/{user_id}/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [
          "user_id"
        ],
        "secretUrlVariables": [
          "user_id"
        ]
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://garminmcp.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.garminmcp%2Fgarmin/versions/1.1.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-getgymie-gymie",
    "name": "com.getgymie/gymie",
    "namespace": "com.getgymie",
    "title": "Gymie",
    "description": "Read your Gymie meals, workouts and weight; log meals and weigh-ins from your AI assistant.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-25",
    "updatedOn": "2026-11-25",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://getgymie.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://getgymie.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.getgymie%2Fgymie/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-getliftcompass-liftcompass",
    "name": "com.getliftcompass/liftcompass",
    "namespace": "com.getliftcompass",
    "title": null,
    "description": "Compare protein, creatine and pre-workout by price per serving, third-party testing and dose.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-29",
    "updatedOn": "2026-10-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://getliftcompass.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.getliftcompass%2Fliftcompass/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-getsimma-simma",
    "name": "com.getsimma/simma",
    "namespace": "com.getsimma",
    "title": "Simma",
    "description": "Your swim, run and ride training, explained. For coaches and athletes, computed from Garmin data.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-15",
    "updatedOn": "2026-09-15",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.getsimma.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://getsimma.com/resources/connect-simma-to-claude",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.getsimma%2Fsimma/versions/0.1.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-goblingains-workouts",
    "name": "com.goblingains/workouts",
    "namespace": "com.goblingains",
    "title": "goblingains",
    "description": "Conditioning workouts from a coached library: suggest, vary or invent one for your kit and time.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-01",
    "updatedOn": "2026-11-01",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.goblingains.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://goblingains.com/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.goblingains%2Fworkouts/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "name",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-gonextset-nextset",
    "name": "com.gonextset/nextset",
    "namespace": "com.gonextset",
    "title": "Nextset",
    "description": "Workout tracker your AI can edit: build programs, plan today's session, swap exercises, read logs.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-07",
    "updatedOn": "2026-12-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.gonextset.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.gonextset.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.gonextset%2Fnextset/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-gymnavigator-coach",
    "name": "com.gymnavigator/coach",
    "namespace": "com.gymnavigator",
    "title": "Gym Navigator Coach",
    "description": "Plan workouts, find exercises and gyms, log sessions and track progress with Gym Navigator.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-27",
    "updatedOn": "2026-09-27",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://coach.gymnavigator.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://gymnavigator.com/coach/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.gymnavigator%2Fcoach/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-gymsnj-directory",
    "name": "com.gymsnj/directory",
    "namespace": "com.gymsnj",
    "title": "Gyms NJ directory",
    "description": "Gyms and fitness studios across New Jersey: hours, prices, free trials, and booking.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-01",
    "updatedOn": "2026-11-01",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://gymsnj.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://gymsnj.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.gymsnj%2Fdirectory/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-healthaccessmcp-healthaccess-mcp",
    "name": "com.healthaccessmcp/healthaccess-mcp",
    "namespace": "com.healthaccessmcp",
    "title": "Health Access MCP",
    "description": "Apple Health and Apple Watch workouts for your AI, from local files. Plans go back to the Watch.",
    "version": "1.1.7",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "healthaccess-mcp",
        "version": "1.1.7",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "named",
            "name": "--dir",
            "value": null,
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": true,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/healthaccess-mcp",
          "found": true,
          "latestVersion": "1.1.7",
          "lastPublished": "2026-12-29",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/leonhardprinz/healthaccess-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://healthaccessmcp.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.healthaccessmcp%2Fhealthaccess-mcp/versions/1.1.7",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-hellogymmy-gymmy",
    "name": "com.hellogymmy/gymmy",
    "namespace": "com.hellogymmy",
    "title": "Gymmy",
    "description": "Find gyms and fitness classes in France and Europe: schedules, prices, trial links, class booking.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-03",
    "updatedOn": "2026-12-03",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://hellogymmy.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://hellogymmy.com/api/mcp/member",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/zdeadex/gymmy-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://hellogymmy.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.hellogymmy%2Fgymmy/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-isbookable-isbookable",
    "name": "com.isbookable/isbookable",
    "namespace": "com.isbookable",
    "title": "Is Bookable",
    "description": "Live bookable slots at saunas, escape rooms, massage and fitness, read from venues' booking systems",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-14",
    "updatedOn": "2026-12-14",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://isbookable.com/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://isbookable.com/developers/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.isbookable%2Fisbookable/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-jigumbuy-life-lab",
    "name": "com.jigumbuy/life-lab",
    "namespace": "com.jigumbuy",
    "title": "지금사 (jigumbuy.com) Life Lab",
    "description": "60 Korean calculators: Garmin, LG, Mac LLM, recall, warranty, Roborock, Dyson; 84 tools.",
    "version": "1.24.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://jigumbuy.com/mcp-life-lab",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/suhany558-cmd/jigumbuy1",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://jigumbuy.com/mcp-life-lab",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.jigumbuy%2Flife-lab/versions/1.24.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-justgains-mcp-server",
    "name": "com.justgains/mcp-server",
    "namespace": "com.justgains",
    "title": "JustGains",
    "description": "Save workouts, read training history and progress, search exercises, and log food in JustGains.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-12",
    "updatedOn": "2026-10-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://justgains.com/connect/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/JustGains/justgains-connector",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://justgains.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.justgains%2Fmcp-server/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-kompetic-joti",
    "name": "com.kompetic/joti",
    "namespace": "com.kompetic",
    "title": "Joti",
    "description": "Read your workouts, history, and stats; create and schedule new workouts. Writes are additive only.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-02",
    "updatedOn": "2026-09-02",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://joti.kompetic.com/api/ai/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.kompetic%2Fjoti/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-kovejournal-kove",
    "name": "com.kovejournal/kove",
    "namespace": "com.kovejournal",
    "title": "Kove Journal",
    "description": "Private health journal for your AI assistant: food looked up, calories added up, workouts, sleep.",
    "version": "1.0.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-03",
    "updatedOn": "2026-12-03",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.kovejournal.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/kovejournal/kove-skills",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://kovejournal.com/connect/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.kovejournal%2Fkove/versions/1.0.3",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-kracey-mcp",
    "name": "com.kracey/mcp",
    "namespace": "com.kracey",
    "title": "Kracey",
    "description": "Your training, fitness and race predictions, HYROX pacing, a race finder and training plans.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-17",
    "updatedOn": "2026-11-17",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.kracey.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://kracey.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.kracey%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-kushalsm-nexus-nexus",
    "name": "com.kushalsm.nexus/nexus",
    "namespace": "com.kushalsm.nexus",
    "title": "Nexus",
    "description": "Calorie, workout and body-weight log inside ChatGPT and Claude. Log meals by text, photo or voice.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-29",
    "updatedOn": "2026-10-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.nexus.kushalsm.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://nexus.kushalsm.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.kushalsm.nexus%2Fnexus/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-lanternfit-lanternfit",
    "name": "com.lanternfit/lanternfit",
    "namespace": "com.lanternfit",
    "title": "Lanternfit",
    "description": "Your AI agent as fitness coach: log food, weight, workouts; weekly review. Not a medical service.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-07",
    "updatedOn": "2026-12-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://lanternfit.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://lanternfit.com/?ref=mcpreg",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.lanternfit%2Flanternfit/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-leanraceplan-lean-race-plan",
    "name": "com.leanraceplan/lean-race-plan",
    "namespace": "com.leanraceplan",
    "title": "Lean Race Plan",
    "description": "AI cycling coach: plan workouts, read CTL/ATL/TSB, manage calorie targets. Syncs to Zwift & Wahoo.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-02",
    "updatedOn": "2026-12-02",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.leanraceplan.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://www.leanraceplan.com/api/mcp/{token}",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [
          "token"
        ],
        "secretUrlVariables": [
          "token"
        ]
      }
    ],
    "repositoryUrl": "https://github.com/Lean-Race-Plan/lean-race-plan-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://www.leanraceplan.com/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.leanraceplan%2Flean-race-plan/versions/1.1.0",
    "matches": [
      {
        "source": "wahoo",
        "term": "Wahoo",
        "field": "description",
        "text": "Wahoo",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "wahoo",
      "general"
    ],
    "group": "wahoo",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-lifttrackapp-lifttrack",
    "name": "com.lifttrackapp/lifttrack",
    "namespace": "com.lifttrackapp",
    "title": "LiftTrack",
    "description": "Manage strength workouts and track exercise progress. Requires a LiftTrack account.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-09",
    "updatedOn": "2026-09-09",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.lifttrackapp.com/",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://lifttrackapp.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.lifttrackapp%2Flifttrack/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-lorchlabs-fitness-data-exporter",
    "name": "com.lorchlabs/fitness-data-exporter",
    "namespace": "com.lorchlabs",
    "title": "Fitness Data Exporter",
    "description": "Turn Fitbit, Samsung Health, Garmin, Apple Health and other exports into CSV, Excel and GPX.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://fitness-mcp.lorchlabs.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/LorchZachery/fitness-data-exporter",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://lorchlabs.com/skills/fitness-data-exporter",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.lorchlabs%2Ffitness-data-exporter/versions/1.0.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "fitbit",
        "term": "Fitbit",
        "field": "description",
        "text": "Fitbit",
        "context": null
      },
      {
        "source": "samsung-health",
        "term": "Samsung Health",
        "field": "description",
        "text": "Samsung Health",
        "context": null
      },
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "fitbit",
      "samsung-health",
      "garmin",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-lorchlabs-wrapped-anything",
    "name": "com.lorchlabs/wrapped-anything",
    "namespace": "com.lorchlabs",
    "title": "Wrapped Anything",
    "description": "Wrapped-style year in review cards from any app's data download: Netflix, YouTube, Strava...",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://wrapped-mcp.lorchlabs.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/LorchZachery/wrapped-anything",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://lorchlabs.com/skills/wrapped-anything",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.lorchlabs%2Fwrapped-anything/versions/1.0.0",
    "matches": [
      {
        "source": "strava",
        "term": "Strava",
        "field": "description",
        "text": "Strava",
        "context": null
      }
    ],
    "sources": [
      "strava"
    ],
    "group": "strava",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-marrowhealthapp-apple-health",
    "name": "com.marrowhealthapp/apple-health",
    "namespace": "com.marrowhealthapp",
    "title": "Marrow Health: Apple Health and Garmin for AI",
    "description": "Connect Apple Health and new Garmin syncs to ChatGPT, Claude or Gemini. Allow access on iPhone. Pro.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-20",
    "updatedOn": "2026-12-20",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://connect.marrowhealthapp.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://marrowhealthapp.com/connect",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.marrowhealthapp%2Fapple-health/versions/1.0.1",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "name",
        "text": "apple health",
        "context": null
      },
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "title",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "garmin"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-misminiapps-mis-mini-apps",
    "name": "com.misminiapps/mis-mini-apps",
    "namespace": "com.misminiapps",
    "title": "mis mini apps",
    "description": "Habits, tasks, recipes, workouts, flashcards and more from mis mini apps; edits only if you allow.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-10",
    "updatedOn": "2026-12-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.misminiapps.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://misminiapps.com/en/connectors",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.misminiapps%2Fmis-mini-apps/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-missingmcp-garmin",
    "name": "com.missingmcp/garmin",
    "namespace": "com.missingmcp",
    "title": "Garmin — MissingMCP",
    "description": "Garmin data in Claude: 135 tools — activities, sleep, HRV, training, workouts. Free, open source.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-12",
    "updatedOn": "2026-07-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://missingmcp.com/garmin/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/VelkyVenik/missingmcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://missingmcp.com/garmin",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.missingmcp%2Fgarmin/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-missingmcp-whoop",
    "name": "com.missingmcp/whoop",
    "namespace": "com.missingmcp",
    "title": "WHOOP — MissingMCP",
    "description": "WHOOP recovery, strain, sleep and workouts in Claude via official WHOOP OAuth. Free, open source.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-12",
    "updatedOn": "2026-07-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://missingmcp.com/whoop/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/VelkyVenik/missingmcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://missingmcp.com/whoop",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.missingmcp%2Fwhoop/versions/1.0.0",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-myoamigo-myoamigo",
    "name": "com.myoamigo/myoamigo",
    "namespace": "com.myoamigo",
    "title": "MyoAmigo",
    "description": "Agent-first strength-training platform across iOS, Web & MCP: read & write workouts, PRs & plans.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-06-19",
    "updatedOn": "2026-06-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.myoamigo.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.myoamigo.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.myoamigo%2Fmyoamigo/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-nagakaze-health-vitals-for-ai",
    "name": "com.nagakaze.health/vitals-for-ai",
    "namespace": "com.nagakaze.health",
    "title": "Vitals for AI",
    "description": "Apple Health daily summaries, sleep, workouts and nutrition logging, synced from an iOS app.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-09",
    "updatedOn": "2026-12-09",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://health.nagakaze.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/mengchangfeng/vitals-for-ai-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://health.nagakaze.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.nagakaze.health%2Fvitals-for-ai/versions/1.0.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-nutricloudpro-nutrical",
    "name": "com.nutricloudpro/nutrical",
    "namespace": "com.nutricloudpro",
    "title": "NutriCal",
    "description": "NutriCal for fitness coaches and nutritionists: clients, meal plans, workouts, progress, calendar.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-17",
    "updatedOn": "2026-12-17",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.nutricloudpro.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://landing.nutricloudpro.com/features/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.nutricloudpro%2Fnutrical/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-olyport-cdc-places",
    "name": "com.olyport/cdc-places",
    "namespace": "com.olyport",
    "title": "CDC PLACES Health Data",
    "description": "County and tract-level health outcomes, behaviors, and preventive services from CDC PLACES",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-04-03",
    "updatedOn": "2026-04-03",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.olyport.com/cdc-places/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://olyport.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.olyport%2Fcdc-places/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "title",
        "text": "Health Data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-onyxcoach-mcp",
    "name": "com.onyxcoach/mcp",
    "namespace": "com.onyxcoach",
    "title": "Onyx Coach",
    "description": "Manage personal training clients, workouts, programs and progress in Onyx Coach with OAuth.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-04",
    "updatedOn": "2026-12-04",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.onyxcoach.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://onyxcoach.com/en/connect-claude/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.onyxcoach%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-openvalens-openvalens",
    "name": "com.openvalens/openvalens",
    "namespace": "com.openvalens",
    "title": "OpenValens",
    "description": "Labs, sleep, workouts, food and your watch, in one private health record.",
    "version": "1.4.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-22",
    "updatedOn": "2026-12-22",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.openvalens.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/nip10/openvalens",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://openvalens.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.openvalens%2Fopenvalens/versions/1.4.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-oura-mcp-mcp",
    "name": "com.oura-mcp/mcp",
    "namespace": "com.oura-mcp",
    "title": "Oura MCP",
    "description": "Hosted Oura Ring MCP server: sleep, readiness, activity, stress and heart rate in Claude, ChatGPT.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-21",
    "updatedOn": "2026-12-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://oura-mcp.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://oura-mcp.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.oura-mcp%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-pacelabintervals-workouts",
    "name": "com.pacelabintervals/workouts",
    "namespace": "com.pacelabintervals",
    "title": "Pacelab Intervals",
    "description": "Create and schedule interval workouts (Tabata, AMRAP, EMOM) from your real training history.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-20",
    "updatedOn": "2026-09-20",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://pacelabintervals.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://pacelabintervals.com/claude",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.pacelabintervals%2Fworkouts/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "name",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-pack4back-nutrition",
    "name": "com.pack4back/nutrition",
    "namespace": "com.pack4back",
    "title": "Nutrition by Pack4Back",
    "description": "Log meals, water, and weight to Garmin Connect from Claude or ChatGPT.",
    "version": "0.7.25",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-03",
    "updatedOn": "2026-12-03",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://nutrition.pack4back.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/pack4back/garmin-nutrition",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://nutrition.pack4back.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.pack4back%2Fnutrition/versions/0.7.25",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-parameterfit-parameter",
    "name": "com.parameterfit/parameter",
    "namespace": "com.parameterfit",
    "title": "Parameter",
    "description": "Your AI writes training plans that arrive as structured workouts on iPhone and Apple Watch.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-06",
    "updatedOn": "2026-08-06",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.parameterfit.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://parameterfit.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.parameterfit%2Fparameter/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-playthislife-play-this-life",
    "name": "com.playthislife/play-this-life",
    "namespace": "com.playthislife",
    "title": "Play This Life",
    "description": "Your whole life in one planner: projects, tasks, habits, routines, workouts and chores.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-12",
    "updatedOn": "2026-11-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.playthislife.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.playthislife.com/facts",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.playthislife%2Fplay-this-life/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-polar-flow-mcp-mcp",
    "name": "com.polar-flow-mcp/mcp",
    "namespace": "com.polar-flow-mcp",
    "title": "Polar Flow MCP",
    "description": "Hosted Polar Flow MCP server: sleep, Nightly Recharge, activity and workouts in Claude and ChatGPT.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-21",
    "updatedOn": "2026-12-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://polar-flow-mcp.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://polar-flow-mcp.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.polar-flow-mcp%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "polar",
        "term": "Polar",
        "field": "name",
        "text": "polar",
        "context": {
          "field": "description",
          "text": "sleep"
        }
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "polar",
      "general"
    ],
    "group": "polar",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-polarwatchmcp-polar",
    "name": "com.polarwatchmcp/polar",
    "namespace": "com.polarwatchmcp",
    "title": "Polar Watch MCP",
    "description": "Polar Flow data for your AI, read-only: sleep, Nightly Recharge, HRV, Cardio Load, workouts.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://polarwatchmcp.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://polarwatchmcp.com/u/{user_id}/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [
          "user_id"
        ],
        "secretUrlVariables": [
          "user_id"
        ]
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://polarwatchmcp.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.polarwatchmcp%2Fpolar/versions/1.0.0",
    "matches": [
      {
        "source": "polar",
        "term": "Polar",
        "field": "name",
        "text": "polar",
        "context": {
          "field": "description",
          "text": "sleep"
        }
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "polar",
      "general"
    ],
    "group": "polar",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-primuscreative-fitness",
    "name": "com.primuscreative/fitness",
    "namespace": "com.primuscreative",
    "title": "Primus Fitness",
    "description": "Calories, pace, steps and heart-rate zones, from the makers of Pacescape.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.primuscreative.com/fitness/mcp",
        "headers": [
          "X-Api-Key"
        ],
        "secretHeaders": [
          "X-Api-Key"
        ],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://api.primuscreative.com/developers",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.primuscreative%2Ffitness/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-protoductai-hearth",
    "name": "com.protoductai/hearth",
    "namespace": "com.protoductai",
    "title": "Hearth",
    "description": "Log meals, weight and workouts in Hearth and review your progress. Subscription required.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-28",
    "updatedOn": "2026-10-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.hearth.protoductai.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://legal.hearth.protoductai.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.protoductai%2Fhearth/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-pulsvy-pulsvy",
    "name": "com.pulsvy/pulsvy",
    "namespace": "com.pulsvy",
    "title": "PulsVy",
    "description": "Your Google Health data (Fitbit, Pixel Watch): sleep, HRV, readiness and biological age.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-05",
    "updatedOn": "2026-11-05",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://pulsvy.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://pulsvy.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.pulsvy%2Fpulsvy/versions/0.1.0",
    "matches": [
      {
        "source": "google-health",
        "term": "Google Health",
        "field": "description",
        "text": "Google Health",
        "context": null
      },
      {
        "source": "fitbit",
        "term": "Fitbit",
        "field": "description",
        "text": "Fitbit",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health data",
        "context": null
      }
    ],
    "sources": [
      "google-health",
      "fitbit",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-repsworkout-reps",
    "name": "com.repsworkout/reps",
    "namespace": "com.repsworkout",
    "title": "Reps: Gym Workout Log",
    "description": "Gym workout log for iPhone and Android: ask Claude or ChatGPT about your lifts, PRs and plans.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-06",
    "updatedOn": "2026-11-06",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.repsworkout.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://repsworkout.com/connect?utm_source=mcp-registry",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.repsworkout%2Freps/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "title",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-rhylthyme-rhylthyme",
    "name": "com.rhylthyme/rhylthyme",
    "namespace": "com.rhylthyme",
    "title": "Rhylthyme",
    "description": "Real-time multi-track schedules for cooking, lab protocols, events and workouts. Validate and share.",
    "version": "1.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-17",
    "updatedOn": "2026-09-17",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.rhylthyme.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/rhylthyme/rhylthyme-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://www.rhylthyme.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.rhylthyme%2Frhylthyme/versions/1.3.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-rirlift-rirlift",
    "name": "com.rirlift/rirlift",
    "namespace": "com.rirlift",
    "title": "RIRLift",
    "description": "Your RIRLift strength training log: workouts, progress, volume, recovery and program drafts.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-11",
    "updatedOn": "2026-10-11",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.rirlift.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.rirlift.com/ai/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.rirlift%2Frirlift/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-scoreathlon-scoreathlon",
    "name": "com.scoreathlon/scoreathlon",
    "namespace": "com.scoreathlon",
    "title": "Scoreathlon",
    "description": "Fitness assessment and progress: your test results, personal bests, workouts and body measures.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-05",
    "updatedOn": "2026-12-05",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.scoreathlon.com/api/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [
          {
            "name": "Authorization",
            "value": "Bearer {token}"
          }
        ],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://scoreathlon.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.scoreathlon%2Fscoreathlon/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "Fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-sellbehavioralhealthdatatoai-site",
    "name": "com.sellbehavioralhealthdatatoai/site",
    "namespace": "com.sellbehavioralhealthdatatoai",
    "title": null,
    "description": "Sell Behavioral Health Data to AI: the site's own MCP server — enquiry (enquiry = a human...",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-23",
    "updatedOn": "2026-11-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://sellbehavioralhealthdatatoai.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://sellbehavioralhealthdatatoai.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.sellbehavioralhealthdatatoai%2Fsite/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health Data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-sellhomehealthdatatoai-site",
    "name": "com.sellhomehealthdatatoai/site",
    "namespace": "com.sellhomehealthdatatoai",
    "title": null,
    "description": "Sell Home Health Data to AI: the site's own MCP server — enquiry (enquiry = a human handoff, not...",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-23",
    "updatedOn": "2026-11-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://sellhomehealthdatatoai.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://sellhomehealthdatatoai.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.sellhomehealthdatatoai%2Fsite/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health Data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-setmere-guides",
    "name": "com.setmere/guides",
    "namespace": "com.setmere",
    "title": "Setmere Guides",
    "description": "Setmere is an iPhone strength training app that adapts workouts to your schedule and equipment.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://setmere.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://setmere.com/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.setmere%2Fguides/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-shakeyapp-shakey",
    "name": "com.shakeyapp/shakey",
    "namespace": "com.shakeyapp",
    "title": "Shakey",
    "description": "Log meals, macros and habits in Claude, see your lifts, and save workouts to the Shakey app.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-22",
    "updatedOn": "2026-12-22",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://connect.shakeyapp.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://shakeyapp.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.shakeyapp%2Fshakey/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-shapecalendar-shape",
    "name": "com.shapecalendar/shape",
    "namespace": "com.shapecalendar",
    "title": "Shape",
    "description": "Training calendar, workouts and health data from Garmin, Wahoo, Polar, Apple Health and more",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-08",
    "updatedOn": "2026-11-08",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://shapecalendar.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://shapecalendar.com/help/mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.shapecalendar%2Fshape/versions/1.0.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "polar",
        "term": "Polar",
        "field": "description",
        "text": "Polar",
        "context": {
          "field": "description",
          "text": "Training"
        }
      },
      {
        "source": "wahoo",
        "term": "Wahoo",
        "field": "description",
        "text": "Wahoo",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "garmin",
      "polar",
      "wahoo",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-sport-mcp-sport-mcp",
    "name": "com.sport-mcp/sport-mcp",
    "namespace": "com.sport-mcp",
    "title": "Sport MCP",
    "description": "Strength-training log for iPhone: read workouts, records and progress; plan and log training.",
    "version": "3.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-22",
    "updatedOn": "2026-10-22",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://sport-mcp.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://sport-mcp.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.sport-mcp%2Fsport-mcp/versions/3.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-stravastitch-merge-activities-and-gpx",
    "name": "com.stravastitch/merge-activities-and-gpx",
    "namespace": "com.stravastitch",
    "title": "Stitch · Activity and GPX merge guide",
    "description": "Plan a Strava activity merge or a local GPX merge. Check gaps and try a sample ride. Read-only.",
    "version": "1.1.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-28",
    "updatedOn": "2026-12-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://stravastitch.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/barclayd/strava-stitch",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://stravastitch.com/agents",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.stravastitch%2Fmerge-activities-and-gpx/versions/1.1.1",
    "matches": [
      {
        "source": "strava",
        "term": "Strava",
        "field": "description",
        "text": "Strava",
        "context": null
      }
    ],
    "sources": [
      "strava"
    ],
    "group": "strava",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-stravastitch-stitch",
    "name": "com.stravastitch/stitch",
    "namespace": "com.stravastitch",
    "title": "Stitch · Activity merging",
    "description": "Check Strava merge compatibility, calculate gaps, choose GPX or FIT and preview a sample ride.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "deprecated",
    "statusMessage": "Stitch has moved to com.stravastitch/merge-activities-and-gpx. Existing connections to https://stravastitch.com/api/mcp continue to work.",
    "publishedOn": "2026-12-14",
    "updatedOn": "2026-12-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://stravastitch.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/barclayd/strava-stitch",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://stravastitch.com/agents",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.stravastitch%2Fstitch/versions/1.1.0",
    "matches": [
      {
        "source": "strava",
        "term": "Strava",
        "field": "description",
        "text": "Strava",
        "context": null
      }
    ],
    "sources": [
      "strava"
    ],
    "group": "strava",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-strengthara-strengthara",
    "name": "com.strengthara/strengthara",
    "namespace": "com.strengthara",
    "title": "Strengthara",
    "description": "Review your strength training, explore workouts and prepare changes for approval in Strengthara.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-21",
    "updatedOn": "2026-12-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api-v2.strengthara.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.strengthara.com/connect-your-ai/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.strengthara%2Fstrengthara/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-stridee-mcp",
    "name": "com.stridee/mcp",
    "namespace": "com.stridee",
    "title": "Stridee",
    "description": "Connect your smartwatch or ring (Garmin, Apple Watch, Oura, WHOOP…) to Claude or ChatGPT.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-09",
    "updatedOn": "2026-12-09",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.stridee.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://stridee.com/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.stridee%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      },
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "description",
        "text": "WHOOP",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "oura",
      "whoop"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-styrki-training",
    "name": "com.styrki/training",
    "namespace": "com.styrki",
    "title": "Styrki Training",
    "description": "Your Styrki workouts, records, programs and exercise library for AI assistants.",
    "version": "1.13.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://styrki.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://styrki.com/help/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.styrki%2Ftraining/versions/1.13.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-supersetapp-training",
    "name": "com.supersetapp/training",
    "namespace": "com.supersetapp",
    "title": "Superset Fitness Coaching",
    "description": "Fitness MCP for coaches and gyms: build workouts and read clients' training from live Superset data.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-30",
    "updatedOn": "2026-10-30",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.supersetapp.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.supersetapp.com/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.supersetapp%2Ftraining/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "title",
        "text": "Fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-trace-training-trace",
    "name": "com.trace-training/trace",
    "namespace": "com.trace-training",
    "title": "Trace",
    "description": "Gym workout log. Your assistant analyses every set: progress, records, stalls and muscle balance.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-20",
    "updatedOn": "2026-11-20",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://trace-training.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://trace-training.com/connect?utm_source=mcp-registry",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.trace-training%2Ftrace/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-trailgenic-trailgenic",
    "name": "com.trailgenic/trailgenic",
    "namespace": "com.trailgenic",
    "title": "TrailGenic",
    "description": "Zone 2, VO2 max, HRV and fasted training, biological age calculator, rucking and hiking trail data.",
    "version": "1.11.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-13",
    "updatedOn": "2026-12-13",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.trailgenic.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.trailgenic.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.trailgenic%2Ftrailgenic/versions/1.11.0",
    "matches": [
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-trainwithapollo-apollo",
    "name": "com.trainwithapollo/apollo",
    "namespace": "com.trainwithapollo",
    "title": "Apollo",
    "description": "Training and nutrition from one goal: log workouts and meals, plan sessions, read progress.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-21",
    "updatedOn": "2026-12-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.trainwithapollo.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://trainwithapollo.com/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.trainwithapollo%2Fapollo/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-tredict-mcp-server",
    "name": "com.tredict/mcp-server",
    "namespace": "com.tredict",
    "title": "Tredict",
    "description": "Analyse activities, build training plans and sync structured workouts to your sports watch.",
    "version": "0.9.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-04-18",
    "updatedOn": "2026-04-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.tredict.com/api/mcp/v2",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "sse",
        "url": "https://www.tredict.com/api/mcp/v2",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/tredict-com/mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://www.tredict.com/blog/mcp_server_docs/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.tredict%2Fmcp-server/versions/0.9.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-trellistraining-trellis-training",
    "name": "com.trellistraining/trellis-training",
    "namespace": "com.trellistraining",
    "title": "Trellis Training",
    "description": "Beginner strength training MCP server for workout plans, exercises, goals, and history.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-25",
    "updatedOn": "2026-12-25",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://trellistraining.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://trellistraining.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.trellistraining%2Ftrellis-training/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-tri-train-tri-train",
    "name": "com.tri-train/tri-train",
    "namespace": "com.tri-train",
    "title": "tri-train",
    "description": "Your triathlon training in Claude: activities, PMC load, plans pushed to Garmin, races, recovery.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-21",
    "updatedOn": "2026-10-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://tri-train.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://tri-train.com/en/claude",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.tri-train%2Ftri-train/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-unpharmad-unpharmad",
    "name": "com.unpharmad/unpharmad",
    "namespace": "com.unpharmad",
    "title": "Unpharma'd",
    "description": "Log food, workouts, doses and fasts to your Unpharma'd account and get daily and weekly summaries.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-30",
    "updatedOn": "2026-12-30",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://unpharmad.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://unpharmad.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.unpharmad%2Funpharmad/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-vital-today-news",
    "name": "com.vital-today/news",
    "namespace": "com.vital-today",
    "title": "Vital Today news",
    "description": "Free health research and prevention coverage for agents. Search stories and read linked sources.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-15",
    "updatedOn": "2026-12-15",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://vital-today.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://vital-today.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.vital-today%2Fnews/versions/1.0.0",
    "matches": [
      {
        "source": "junction",
        "term": "Vital",
        "field": "name",
        "text": "vital",
        "context": {
          "field": "description",
          "text": "health"
        }
      }
    ],
    "sources": [
      "junction"
    ],
    "group": "junction",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-weight-forecast-weight-forecast",
    "name": "com.weight-forecast/weight-forecast",
    "namespace": "com.weight-forecast",
    "title": "Weight Forecast",
    "description": "Know your goal-weight date. Log food, sync Garmin, get a daily AI coach in Telegram.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-29",
    "updatedOn": "2026-11-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://weight-forecast.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/josefwebdeveloper/burn-work-go",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://www.weight-forecast.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.weight-forecast%2Fweight-forecast/versions/1.0.2",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-wellnizz-health",
    "name": "com.wellnizz/health",
    "namespace": "com.wellnizz",
    "title": "Wellnizz",
    "description": "Your lab results, DNA files and wearable data explained in your agent, with action plans. EU-hosted.",
    "version": "0.6.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-17",
    "updatedOn": "2026-11-17",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.wellnizz.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://wellnizz.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.wellnizz%2Fhealth/versions/0.6.0",
    "matches": [
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearable",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-whoop-mcp-mcp",
    "name": "com.whoop-mcp/mcp",
    "namespace": "com.whoop-mcp",
    "title": "Whoop MCP",
    "description": "Hosted WHOOP MCP server: recovery, HRV, sleep, strain and workouts in Claude and ChatGPT.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-08",
    "updatedOn": "2026-12-08",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://whoop-mcp.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://whoop-mcp.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.whoop-mcp%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-wodcat-mcp",
    "name": "com.wodcat/mcp",
    "namespace": "com.wodcat",
    "title": "Wodcat Fitness & CrossFit",
    "description": "Search CrossFit WODs, exercises, plans, gyms, events, articles & log workout results on Wodcat.",
    "version": "2.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-27",
    "updatedOn": "2026-11-27",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://wodcat.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "sse",
        "url": "https://wodcat.com/mcp/sse",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://wodcat.com/software/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.wodcat%2Fmcp/versions/2.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "title",
        "text": "Fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-workoutlogpro-workoutlog",
    "name": "com.workoutlogpro/workoutlog",
    "namespace": "com.workoutlogpro",
    "title": "WorkoutLog Pro",
    "description": "Workout log your AI fills in: sets from text or notebook photos, daily plans, history and records.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-26",
    "updatedOn": "2026-10-26",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://workoutlogpro.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://workoutlogpro.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.workoutlogpro%2Fworkoutlog/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "com-zelvus-zelvus",
    "name": "com.zelvus/zelvus",
    "namespace": "com.zelvus",
    "title": "Zelvus",
    "description": "Personal health and nutrition tracking: meals, recipes, workouts, weight, and an AI coach.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-27",
    "updatedOn": "2026-12-27",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://zelvus.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://zelvus.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/com.zelvus%2Fzelvus/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "de-innov-ai-tive-coachaize-coachaize",
    "name": "de.innov-ai-tive.coachaize/coachaize",
    "namespace": "de.innov-ai-tive.coachaize",
    "title": "CoachAIze",
    "description": "Booking and course platform for yoga, fitness and sports studios: schedule, bookings, members.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-21",
    "updatedOn": "2026-11-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://coachaize.innov-ai-tive.de/functions/v1/mcp-server",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://coachaize.innov-ai-tive.de/connect",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/de.innov-ai-tive.coachaize%2Fcoachaize/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "de-runtimeforge-mcp-health-mcp",
    "name": "de.runtimeforge.mcp/health-mcp",
    "namespace": "de.runtimeforge.mcp",
    "title": "Health MCP",
    "description": "Let your AI read sleep, workouts and heart trends from Apple Health with your permission.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-24",
    "updatedOn": "2026-12-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.runtimeforge.de/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://mcp.runtimeforge.de/guides",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/de.runtimeforge.mcp%2Fhealth-mcp/versions/0.1.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-anatome-anatome",
    "name": "dev.anatome/anatome",
    "namespace": "dev.anatome",
    "title": null,
    "description": "Log workouts and meals by telling your AI. 873 exercises, muscle diagrams, food lookup.",
    "version": "2.6.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-12",
    "updatedOn": "2026-08-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://anatome.dev/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://anatome.dev",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.anatome%2Fanatome/versions/2.6.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-classpass",
    "name": "dev.cotlet/classpass",
    "namespace": "dev.cotlet",
    "title": "ClassPass MCP Server and API by Cotlet",
    "description": "ClassPass fitness class booking marketplace MCP server: search classes, list reservations.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/classpass/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/classpass",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/classpass-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fclasspass/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-coachingportal",
    "name": "dev.cotlet/coachingportal",
    "namespace": "dev.cotlet",
    "title": "CoachingPortal by Cotlet",
    "description": "Manage clients, workout and meal plans, check-ins, habits.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-11",
    "updatedOn": "2026-11-11",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/coachingportal/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/coachingportal",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/coachingportal-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fcoachingportal/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-cronometer",
    "name": "dev.cotlet/cronometer",
    "namespace": "dev.cotlet",
    "title": "Cronometer MCP Server and API by Cotlet",
    "description": "Cronometer personal nutrition tracker MCP server: get diary day, log food, get nutrition summary.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/cronometer/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/cronometer",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/cronometer-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fcronometer/versions/1.0.2",
    "matches": [
      {
        "source": "cronometer",
        "term": "Cronometer",
        "field": "name",
        "text": "cronometer",
        "context": null
      }
    ],
    "sources": [
      "cronometer"
    ],
    "group": "cronometer",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-fitbudd",
    "name": "dev.cotlet/fitbudd",
    "namespace": "dev.cotlet",
    "title": "FitBudd MCP Server and API by Cotlet",
    "description": "FitBudd fitness coach client management MCP server: add client, schedule workout, review check-ins.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/fitbudd/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/fitbudd",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/fitbudd-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Ffitbudd/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-fitsw",
    "name": "dev.cotlet/fitsw",
    "namespace": "dev.cotlet",
    "title": "FitSW MCP Server and API by Cotlet",
    "description": "FitSW personal trainer management MCP server: add client, assign program, create workout.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/fitsw/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/fitsw",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/fitsw-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Ffitsw/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-garmin",
    "name": "dev.cotlet/garmin",
    "namespace": "dev.cotlet",
    "title": "Garmin Connect MCP Server and API by Cotlet",
    "description": "Garmin Connect fitness and health tracking MCP server: list activities, download FIT file.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/garmin/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/garmin",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/cotlet-connect/garmin-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/garmin-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fgarmin/versions/1.0.2",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-kahunas",
    "name": "dev.cotlet/kahunas",
    "namespace": "dev.cotlet",
    "title": "Kahunas MCP Server and API by Cotlet",
    "description": "Kahunas fitness coaching platform MCP server: list check-ins, assign workout plan, add client.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/kahunas/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/kahunas",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/kahunas-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fkahunas/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-mariana-tek",
    "name": "dev.cotlet/mariana-tek",
    "namespace": "dev.cotlet",
    "title": "Mariana Tek MCP Server and API by Cotlet",
    "description": "Mariana Tek boutique fitness studio management MCP server: list classes, book reservation.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/mariana-tek/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/mariana-tek",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/mariana-tek-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fmariana-tek/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-mindbody",
    "name": "dev.cotlet/mindbody",
    "namespace": "dev.cotlet",
    "title": "Mindbody MCP Server and API by Cotlet",
    "description": "Mindbody fitness wellness studio management MCP server: list classes, get class roster.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/mindbody/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/mindbody",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/mindbody-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fmindbody/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-momence",
    "name": "dev.cotlet/momence",
    "namespace": "dev.cotlet",
    "title": "Momence MCP Server and API by Cotlet",
    "description": "Momence fitness wellness studio booking MCP server: list sessions, book customer into class.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/momence/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/momence",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/momence-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fmomence/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-myfitnesspal",
    "name": "dev.cotlet/myfitnesspal",
    "namespace": "dev.cotlet",
    "title": "MyFitnessPal MCP Server and API by Cotlet",
    "description": "MyFitnessPal calorie and nutrition tracking MCP server: get diary day, search foods, log food.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/myfitnesspal/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/myfitnesspal",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/myfitnesspal-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fmyfitnesspal/versions/1.0.2",
    "matches": [
      {
        "source": "myfitnesspal",
        "term": "MyFitnessPal",
        "field": "name",
        "text": "myfitnesspal",
        "context": null
      }
    ],
    "sources": [
      "myfitnesspal"
    ],
    "group": "myfitnesspal",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-strava",
    "name": "dev.cotlet/strava",
    "namespace": "dev.cotlet",
    "title": "Strava MCP Server and API by Cotlet",
    "description": "Strava running cycling activity tracking MCP server: list activities, update activity gear.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/strava/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/strava",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/cotlet-connect/strava-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/strava-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fstrava/versions/1.0.2",
    "matches": [
      {
        "source": "strava",
        "term": "Strava",
        "field": "name",
        "text": "strava",
        "context": null
      }
    ],
    "sources": [
      "strava"
    ],
    "group": "strava",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-trainingpeaks",
    "name": "dev.cotlet/trainingpeaks",
    "namespace": "dev.cotlet",
    "title": "TrainingPeaks MCP Server and API by Cotlet",
    "description": "TrainingPeaks endurance training platform MCP server: list calendar workouts, get workout details.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/trainingpeaks/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/trainingpeaks",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/trainingpeaks-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Ftrainingpeaks/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-wellnessliving",
    "name": "dev.cotlet/wellnessliving",
    "namespace": "dev.cotlet",
    "title": "WellnessLiving MCP Server and API by Cotlet",
    "description": "WellnessLiving fitness and wellness management MCP server: book client into class, book appointment.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/wellnessliving/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/wellnessliving",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/wellnessliving-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fwellnessliving/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-cotlet-whoop",
    "name": "dev.cotlet/whoop",
    "namespace": "dev.cotlet",
    "title": "WHOOP MCP Server and API by Cotlet",
    "description": "WHOOP fitness and recovery tracking MCP server: get day summary, list recoveries, list sleeps.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/whoop/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://cotlet.dev/mcp/v1/whoop",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://cotlet.dev/integrations/whoop-api-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.cotlet%2Fwhoop/versions/1.0.2",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-mayleaf-studiomath",
    "name": "dev.mayleaf/studiomath",
    "namespace": "dev.mayleaf",
    "title": "StudioMath — Boutique Fitness & Pilates Profit",
    "description": "Model Pilates/yoga fill-rate break-even, ClassPass drag, software TCO & draft studio policies.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-21",
    "updatedOn": "2026-12-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://studiomath.mayleaf.dev/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/mayleaf/studiomath",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://studiomath.mayleaf.dev",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.mayleaf%2Fstudiomath/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "title",
        "text": "Fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-pages-sourcelab-apis-exercise-db",
    "name": "dev.pages.sourcelab-apis/exercise-db",
    "namespace": "dev.pages.sourcelab-apis",
    "title": "Exercise Database and Workout Generator API",
    "description": "880+ exercises by muscle and equipment, workouts. 880+健身动作库与训练计划生成",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://sourcelab-apis.pages.dev/api/exercise-db/mcp",
        "headers": [
          "X-API-Key"
        ],
        "secretHeaders": [
          "X-API-Key"
        ],
        "requiredHeaders": [
          "X-API-Key"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://sourcelab-apis.pages.dev/exercise-db/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.pages.sourcelab-apis%2Fexercise-db/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "title",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-ryanjhamby-benchsane",
    "name": "dev.ryanjhamby/benchsane",
    "namespace": "dev.ryanjhamby",
    "title": "benchsane",
    "description": "Read-only benchmark checks for agents: machine fitness, env capture, sound A/B, 119 cards.",
    "version": "0.3.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "benchsane",
        "version": "0.3.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/benchsane/",
          "found": true,
          "latestVersion": "0.3.1",
          "lastPublished": "2026-12-24",
          "license": "Apache-2.0",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/RyanJHamby/benchsane",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://ryanjhamby.dev/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.ryanjhamby%2Fbenchsane/versions/0.3.1",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-stumason-tallyalong-tallyalong",
    "name": "dev.stumason.tallyalong/tallyalong",
    "namespace": "dev.stumason.tallyalong",
    "title": "Tallyalong",
    "description": "Dated 30-day fitness, habit and savings challenge plans, tick charts and shared group boards.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-19",
    "updatedOn": "2026-12-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://tallyalong.stumason.dev/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://tallyalong.stumason.dev/assistants",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.stumason.tallyalong%2Ftallyalong/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "dev-workers-mtfit-mcp-mtfit-mcp-programming",
    "name": "dev.workers.mtfit-mcp.mtfit-mcp/programming",
    "namespace": "dev.workers.mtfit-mcp.mtfit-mcp",
    "title": "MTFIT Programming",
    "description": "Workout plans, meal plans and macros from a real personal trainer's rules. Pay per call with x402.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-17",
    "updatedOn": "2026-11-17",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mtfit-mcp.mtfit-mcp.workers.dev/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://mtfit.ca",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/dev.workers.mtfit-mcp.mtfit-mcp%2Fprogramming/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "es-fitnessencasa-catalogo",
    "name": "es.fitnessencasa/catalogo",
    "namespace": "es.fitnessencasa",
    "title": "Fitness en Casa",
    "description": "Home fitness equipment catalog for Spain: sourced specs, prices, where to buy and buying guides.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-14",
    "updatedOn": "2026-12-14",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://fitnessencasa.es/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://fitnessencasa.es/agentes",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/es.fitnessencasa%2Fcatalogo/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "title",
        "text": "Fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "eu-clubrides-clubrides",
    "name": "eu.clubrides/clubrides",
    "namespace": "eu.clubrides",
    "title": "clubrides.eu",
    "description": "Cycling club rides: find rides and weather, sign up, send routes to Garmin or Wahoo, create rides.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-10",
    "updatedOn": "2026-12-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.clubrides.eu/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://clubrides.eu/en/ai-assistant-cycling-club",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/eu.clubrides%2Fclubrides/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "wahoo",
        "term": "Wahoo",
        "field": "description",
        "text": "Wahoo",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "wahoo"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fit-hardly-hardly",
    "name": "fit.hardly/hardly",
    "namespace": "fit.hardly",
    "title": "Hardly",
    "description": "Strength training log: read workouts and progress, log a workout, build training plans.",
    "version": "0.4.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-10",
    "updatedOn": "2026-12-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.hardly.fit/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/sysarttech/hardly-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://hardly.fit/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fit.hardly%2Fhardly/versions/0.4.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fit-hornbeam-hornbeam",
    "name": "fit.hornbeam/hornbeam",
    "namespace": "fit.hornbeam",
    "title": "Hornbeam",
    "description": "Strength-training log: plan workouts from muscle readiness, log sets, track progress.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-12",
    "updatedOn": "2026-12-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://hornbeam.fit/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://hornbeam.fit",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fit.hornbeam%2Fhornbeam/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fit-mako-makofit",
    "name": "fit.mako/makofit",
    "namespace": "fit.mako",
    "title": "MakoFit",
    "description": "Gym diary for iPhone and Apple Watch: read workouts, manage routines, schedule and live workout.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-03",
    "updatedOn": "2026-12-03",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mako.fit/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://mako.fit/help/connect-an-ai-assistant/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fit.mako%2Fmakofit/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fit-outpace-outpace",
    "name": "fit.outpace/outpace",
    "namespace": "fit.outpace",
    "title": "OutPace",
    "description": "Free step and fitness challenges on OutPace for friends, run clubs, teams and military units.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-11",
    "updatedOn": "2026-11-11",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.outpace.fit/api/mcp/open",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.outpace.fit/developers/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fit.outpace%2Foutpace/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fit-retone-tonal",
    "name": "fit.retone/tonal",
    "namespace": "fit.retone",
    "title": "re:tone",
    "description": "Ask your AI about your Tonal strength training, and have it build and schedule Tonal workouts.",
    "version": "0.4.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-07",
    "updatedOn": "2026-12-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.retone.fit/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.retone.fit/?utm_source=mcp_registry&utm_medium=directory&utm_campaign=listing",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fit.retone%2Ftonal/versions/0.4.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fit-seto-seto",
    "name": "fit.seto/seto",
    "namespace": "fit.seto",
    "title": "seto",
    "description": "Gym workout tracker: read your workouts, records, progress and body weight, plan a workout.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-19",
    "updatedOn": "2026-12-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.seto.fit/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://seto.fit",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fit.seto%2Fseto/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fit-splyt-splyt",
    "name": "fit.splyt/splyt",
    "namespace": "fit.splyt",
    "title": "Splyt",
    "description": "Read-only access to your Splyt workouts, records, training plan, habits and sleep.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-14",
    "updatedOn": "2026-11-14",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://splyt.fit/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://splyt.fit/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fit.splyt%2Fsplyt/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fit-swole-swole",
    "name": "fit.swole/swole",
    "namespace": "fit.swole",
    "title": "Swole.fit",
    "description": "Swole.fit: your training plan, workout history and food log for your AI assistant (read-only).",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-28",
    "updatedOn": "2026-10-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.swole.fit/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.swole.fit",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fit.swole%2Fswole/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fit-tensora-tensora",
    "name": "fit.tensora/tensora",
    "namespace": "fit.tensora",
    "title": "Tensora",
    "description": "Ask about your strength training in Tensora, and create workout routines and programs.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-27",
    "updatedOn": "2026-12-27",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.tensora.fit/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://tensora.fit",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fit.tensora%2Ftensora/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fit-workoutcontext-workoutcontext",
    "name": "fit.workoutcontext/workoutcontext",
    "namespace": "fit.workoutcontext",
    "title": "WorkoutContext",
    "description": "Hosted MCP server for Intervals.icu, Hevy, Withings & Oura training data.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-28",
    "updatedOn": "2026-12-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://workoutcontext.fit/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/agiantwhale/workoutcontext",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://workoutcontext.fit",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fit.workoutcontext%2Fworkoutcontext/versions/1.0.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      },
      {
        "source": "withings",
        "term": "Withings",
        "field": "description",
        "text": "Withings",
        "context": null
      }
    ],
    "sources": [
      "oura",
      "withings"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fitness-depot-strength-programs",
    "name": "fitness.depot/strength-programs",
    "namespace": "fitness.depot",
    "title": "depot.fitness",
    "description": "Search 101 structured strength-training programs, exercises and guides from depot.fitness.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-12",
    "updatedOn": "2026-10-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://nihheurtdimdezbhrdba.supabase.co/functions/v1/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://depot.fitness",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fitness.depot%2Fstrength-programs/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fitness-embark-embark",
    "name": "fitness.embark/embark",
    "namespace": "fitness.embark",
    "title": "Embark",
    "description": "Ask about your training, log sessions and query your history in Embark.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-01",
    "updatedOn": "2026-11-01",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.embark.fitness",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.embark.fitness/features/ai-assistants",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fitness.embark%2Fembark/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fitness-pair-www-pair-fitness",
    "name": "fitness.pair.www/pair-fitness",
    "namespace": "fitness.pair.www",
    "title": "Pair Fitness",
    "description": "Workout and food log for couples and friends. Read your week, log meals, sets and cardio.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.pair.fitness/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.pair.fitness/agents",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fitness.pair.www%2Fpair-fitness/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "fr-runningworkout-running-workout",
    "name": "fr.runningworkout/running-workout",
    "namespace": "fr.runningworkout",
    "title": "Running Workout",
    "description": "AI coach for Garmin: builds training plans and structured workouts, synced straight to your watch.",
    "version": "1.6.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-24",
    "updatedOn": "2026-09-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.runningworkout.fr/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.runningworkout.fr/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/fr.runningworkout%2Frunning-workout/versions/1.6.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "name",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "health-athletedata-mcp",
    "name": "health.athletedata/mcp",
    "namespace": "health.athletedata",
    "title": "athletedata",
    "description": "Your Garmin, Oura, WHOOP, Hevy and 35 more fitness apps, queryable from your own AI.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-22",
    "updatedOn": "2026-10-22",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.athletedata.health/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/athletedata-health/mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://www.athletedata.health/mcp?utm_source=mcp-registry&utm_medium=mcp-directory",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/health.athletedata%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      },
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "description",
        "text": "WHOOP",
        "context": null
      },
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "oura",
      "whoop",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "health-telo-telo",
    "name": "health.telo/telo",
    "namespace": "health.telo",
    "title": "telo",
    "description": "Hosted Apple Health MCP for Claude and ChatGPT, works outside the US. iPhone app, no local server.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-15",
    "updatedOn": "2026-11-15",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://telo.health/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://telo.health/apple-health-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/health.telo%2Ftelo/versions/1.0.2",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      }
    ],
    "sources": [
      "apple-health"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "healthcare-crimson-mcp-crimson-health-mcp",
    "name": "healthcare.crimson.mcp/crimson-health-mcp",
    "namespace": "healthcare.crimson.mcp",
    "title": "Crimson Health",
    "description": "Connect your AI assistant to your Crimson Health record: medications, wearables, labs, goals",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-10",
    "updatedOn": "2026-12-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.crimson.healthcare/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.crimson.healthcare/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/healthcare.crimson.mcp%2Fcrimson-health-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearables",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "icu-icusync-garmin",
    "name": "icu.icusync/garmin",
    "namespace": "icu.icusync",
    "title": "IcuSync for Garmin Connect™",
    "description": "Garmin Connect™ connector: your activities, health data and workouts to your watch or bike computer.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-07",
    "updatedOn": "2026-12-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.icusync.icu/garmin",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/tobstar6/garmin-connect-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://icusync.icu/garmin-connect",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/icu.icusync%2Fgarmin/versions/1.0.2",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "icu-icusync-intervals-icu",
    "name": "icu.icusync/intervals-icu",
    "namespace": "icu.icusync",
    "title": "IcuSync for Intervals.icu",
    "description": "Intervals.icu connector: history, fitness, power curves and workouts to your watch or bike computer.",
    "version": "1.0.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-09",
    "updatedOn": "2026-12-09",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.icusync.icu/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/tobstar6/intervals-icu-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://icusync.icu",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/icu.icusync%2Fintervals-icu/versions/1.0.3",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "il-co-ftb-studios",
    "name": "il.co.ftb/studios",
    "namespace": "il.co.ftb",
    "title": "FTB Studios",
    "description": "Rent a fitness studio by the hour in the Krayot (Haifa Bay), Israel; studios manage bookings.",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-24",
    "updatedOn": "2026-12-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.ftb.co.il",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://ftb.co.il/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/il.co.ftb%2Fstudios/versions/1.2.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-bodywise-mcp",
    "name": "io.bodywise/mcp",
    "namespace": "io.bodywise",
    "title": "Bodywise Fitness and Nutrition",
    "description": "Public fitness and nutrition calculators, exercise information, and evidence-based guides.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-19",
    "updatedOn": "2026-10-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://bodywise.io/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://bodywise.io",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.bodywise%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "title",
        "text": "Fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-abhaymettu-bodylog",
    "name": "io.github.abhaymettu/bodylog",
    "namespace": "io.github.abhaymettu",
    "title": "bodylog",
    "description": "Agent-first workout and food log: sets and meals from chat, USDA and Open Food Facts macros, cards.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-23",
    "updatedOn": "2026-09-23",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "bodylog",
        "version": "0.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "BODYLOG_DB",
          "BODYLOG_CARDS",
          "FDC_API_KEY",
          "BODYLOG_OFFLINE"
        ],
        "secretEnvironmentVariables": [
          "FDC_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/bodylog/",
          "found": true,
          "latestVersion": "0.1.0",
          "lastPublished": "2026-09-23",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/abhaymettu/bodylog",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.abhaymettu%2Fbodylog/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-aderaaij-loopback-training-server",
    "name": "io.github.aderaaij/loopback-training-server",
    "namespace": "io.github.aderaaij",
    "title": "Loopback Running Coach",
    "description": "Self-hosted running coach: reads Apple Health history, writes plans, sends workouts to Apple Watch.",
    "version": "0.1.66",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/aderaaij/loopback-training-server:0.1.66",
        "version": null,
        "transport": "streamable-http",
        "transportUrl": "http://localhost:8001/mcp",
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://{host}/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [],
        "headerValues": [
          {
            "name": "Authorization",
            "value": "Bearer {token}"
          }
        ],
        "urlVariables": [
          "host"
        ],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/aderaaij/loopback-training-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://loopback.ardenlab.dev/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.aderaaij%2Floopback-training-server/versions/0.1.66",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-ag-itacademy-home-fitness-exercise-library",
    "name": "io.github.AG-ITAcademy/home-fitness-exercise-library",
    "namespace": "io.github.AG-ITAcademy",
    "title": "Joy2Move Home Exercise Library",
    "description": "Find home exercises, equipment variations and reviewed 15-second video demonstrations.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-01",
    "updatedOn": "2026-11-01",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.joy2move.net/api/exercises/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/AG-ITAcademy/home-fitness-exercise-library",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://www.joy2move.net/exercises",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.AG-ITAcademy%2Fhome-fitness-exercise-library/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-aidlab-aidlab-mcp",
    "name": "io.github.Aidlab/aidlab-mcp",
    "namespace": "io.github.Aidlab",
    "title": "Aidlab MCP",
    "description": "Read your Aidlab sleep, heart rate, HRV, steps and workouts through OAuth. Read-only access.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-14",
    "updatedOn": "2026-11-14",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://my.aidlab.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/Aidlab/aidlab-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://www.aidlab.com/developer/docs/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Aidlab%2Faidlab-mcp/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-akutishevsky-withings",
    "name": "io.github.akutishevsky/withings",
    "namespace": "io.github.akutishevsky",
    "title": "Withings Health Data",
    "description": "MCP server for Withings health data — sleep, activity, heart, and body metrics.",
    "version": "2.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-12",
    "updatedOn": "2026-12-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://withings-mcp.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/akutishevsky/withings-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.akutishevsky%2Fwithings/versions/2.2.0",
    "matches": [
      {
        "source": "withings",
        "term": "Withings",
        "field": "name",
        "text": "withings",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "title",
        "text": "Health Data",
        "context": null
      }
    ],
    "sources": [
      "withings",
      "general"
    ],
    "group": "withings",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-alexdissi-lithe",
    "name": "io.github.alexdissi/lithe",
    "namespace": "io.github.alexdissi",
    "title": "Lithe",
    "description": "Your sleep, recovery, HRV, resting heart rate, activity and workouts from your watch, for any AI.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-04",
    "updatedOn": "2026-12-04",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.lithe.health/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://lithe.health/en/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.alexdissi%2Flithe/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-almostjacked-fitness-tools",
    "name": "io.github.almostjacked/fitness-tools",
    "namespace": "io.github.almostjacked",
    "title": "Fitness Tools",
    "description": "Deterministic fitness calculators — TDEE, adaptive TDEE, body fat, 1RM, macros — with consensus.",
    "version": "0.3.4",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-24",
    "updatedOn": "2026-07-24",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@almostjacked/fitness-tools-mcp",
        "version": "0.3.4",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@almostjacked/fitness-tools-mcp",
          "found": true,
          "latestVersion": "0.3.4",
          "lastPublished": "2026-07-24",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://fitness-tools-mcp.ajwallacemusic.workers.dev/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/almostjacked/fitness-tools",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.almostjacked%2Ffitness-tools/versions/0.3.4",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-almostjacked-health-mcp",
    "name": "io.github.almostjacked/health-mcp",
    "namespace": "io.github.almostjacked",
    "title": "Health Data (your own Supabase)",
    "description": "Your health data (weight, macros, weigh-ins) as MCP tools — in your own Supabase, zero custody.",
    "version": "0.1.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-07",
    "updatedOn": "2026-08-07",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@almostjacked/health-mcp",
        "version": "0.1.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "SUPABASE_URL",
          "SUPABASE_SECRET_KEY"
        ],
        "secretEnvironmentVariables": [
          "SUPABASE_SECRET_KEY"
        ],
        "requiredEnvironmentVariables": [
          "SUPABASE_URL",
          "SUPABASE_SECRET_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@almostjacked/health-mcp",
          "found": true,
          "latestVersion": "0.1.3",
          "lastPublished": "2026-08-07",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/almostjacked/health-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.almostjacked%2Fhealth-mcp/versions/0.1.3",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "title",
        "text": "Health Data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-andronaft-health-os",
    "name": "io.github.andronaft/health-os",
    "namespace": "io.github.andronaft",
    "title": "health-os",
    "description": "Local-first personal health record: labs, meds, wearables, food log, deterministic safety checks",
    "version": "0.6.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-27",
    "updatedOn": "2026-12-27",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/andronaft/health-os:0.6.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "DATABASE_URL",
          "READONLY_DATABASE_URL"
        ],
        "secretEnvironmentVariables": [
          "DATABASE_URL",
          "READONLY_DATABASE_URL"
        ],
        "requiredEnvironmentVariables": [
          "DATABASE_URL"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/andronaft/health-os",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/andronaft/health-os",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.andronaft%2Fhealth-os/versions/0.6.0",
    "matches": [
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearables",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-ankur11235-side-by-side-health-mcp",
    "name": "io.github.ankur11235/side-by-side-health-mcp",
    "namespace": "io.github.ankur11235",
    "title": "Side-by-Side Health MCP",
    "description": "Health tracking in Claude across Fitbit and Apple Watch, labelled by source. Read-only, self-hosted.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-25",
    "updatedOn": "2026-12-25",
    "packages": [],
    "remotes": [],
    "repositoryUrl": "https://github.com/ankur11235/side-by-side-health-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/ankur11235/side-by-side-health-mcp#set-it-up",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.ankur11235%2Fside-by-side-health-mcp/versions/0.1.0",
    "matches": [
      {
        "source": "fitbit",
        "term": "Fitbit",
        "field": "description",
        "text": "Fitbit",
        "context": null
      }
    ],
    "sources": [
      "fitbit"
    ],
    "group": "fitbit",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-anthesiallc-meddata",
    "name": "io.github.anthesiallc/meddata",
    "namespace": "io.github.anthesiallc",
    "title": null,
    "description": "Drug & supplement lookup and interaction checks from free U.S. government health data.",
    "version": "0.2.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-06-20",
    "updatedOn": "2026-06-20",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "meddata-mcp",
        "version": "0.2.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "MEDDATA_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "MEDDATA_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "MEDDATA_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/meddata-mcp/",
          "found": true,
          "latestVersion": "0.2.1",
          "lastPublished": "2026-06-20",
          "license": "MIT",
          "licenseEvidence": "PyPI license field",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/anthesiallc/meddata-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.anthesiallc%2Fmeddata/versions/0.2.1",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-antvsl-oura-mcp",
    "name": "io.github.AntVsl/oura-mcp",
    "namespace": "io.github.AntVsl",
    "title": "Oura Ring",
    "description": "Sleep, readiness, HRV, resting heart rate, activity and stress from your Oura Ring",
    "version": "0.4.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-04",
    "updatedOn": "2026-12-04",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "my-oura-mcp",
        "version": "0.4.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET",
          "OURA_REDIRECT_URI",
          "OURA_API_MODE",
          "OURA_TZ",
          "OURA_TOKEN_STORE",
          "OURA_PUBLIC_URL",
          "OURA_OAUTH_ALLOWED_REDIRECT_ORIGINS"
        ],
        "secretEnvironmentVariables": [
          "OURA_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/my-oura-mcp/",
          "found": true,
          "latestVersion": "0.4.3",
          "lastPublished": "2026-12-04",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      },
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "docker.io/iican/oura-mcp:0.4.3",
        "version": null,
        "transport": "streamable-http",
        "transportUrl": "http://localhost:8000/mcp",
        "runtimeHint": null,
        "environmentVariables": [
          "OURA_MCP_TOKEN",
          "OURA_PUBLIC_URL",
          "OURA_OAUTH_ALLOWED_REDIRECT_ORIGINS",
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET",
          "OURA_TZ"
        ],
        "secretEnvironmentVariables": [
          "OURA_MCP_TOKEN",
          "OURA_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [
          "OURA_MCP_TOKEN"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/AntVsl/oura_mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/AntVsl/oura_mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.AntVsl%2Foura-mcp/versions/0.4.3",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "oura",
      "general"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-anup-shesh-garmin-local-mcp",
    "name": "io.github.anup-shesh/garmin-local-mcp",
    "namespace": "io.github.anup-shesh",
    "title": null,
    "description": "Local-first Garmin data warehouse: sync once to SQLite, analyze trends and correlations offline.",
    "version": "0.1.9",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-04",
    "updatedOn": "2026-10-04",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "garmin-local-mcp",
        "version": "0.1.9",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_MCP_DATA_DIR"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/garmin-local-mcp/",
          "found": true,
          "latestVersion": "0.1.9",
          "lastPublished": "2026-10-04",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/anup-shesh/garmin-local-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.anup-shesh%2Fgarmin-local-mcp/versions/0.1.9",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-arjanlig-strava-mcp",
    "name": "io.github.ArjanLig/strava-mcp",
    "namespace": "io.github.ArjanLig",
    "title": "Strava Training MCP",
    "description": "Connect Strava training data to Claude for training load analysis and activity insights",
    "version": "0.3.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-03-26",
    "updatedOn": "2026-03-26",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "strava-training-mcp",
        "version": "0.3.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/strava-training-mcp/",
          "found": true,
          "latestVersion": "0.3.2",
          "lastPublished": "2026-03-26",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/ArjanLig/strava-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.ArjanLig%2Fstrava-mcp/versions/0.3.2",
    "matches": [
      {
        "source": "strava",
        "term": "Strava",
        "field": "name",
        "text": "strava",
        "context": null
      }
    ],
    "sources": [
      "strava"
    ],
    "group": "strava",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-asherlc-dofek",
    "name": "io.github.Asherlc/dofek",
    "namespace": "io.github.Asherlc",
    "title": "Dofek",
    "description": "Private health and fitness analytics through a secure remote MCP connection.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-03",
    "updatedOn": "2026-09-03",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://dofek.fit/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Asherlc%2Fdofek/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-ashwanthramkl-whoop-mcp",
    "name": "io.github.AshwanthramKL/whoop-mcp",
    "namespace": "io.github.AshwanthramKL",
    "title": null,
    "description": "Read-only WHOOP v2 data with a local SQLite cache, analytics, Markdown notes sync, and exports.",
    "version": "0.9.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "whoop-mcp",
        "version": "0.9.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET",
          "WHOOP_REDIRECT_URI",
          "WHOOP_LOG_LEVEL",
          "WHOOP_LOG_FILE",
          "WHOOP_LOG_JSON",
          "WHOOP_NOTES_DIR",
          "WHOOP_UPDATE_CHECK"
        ],
        "secretEnvironmentVariables": [
          "WHOOP_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/whoop-mcp/",
          "found": true,
          "latestVersion": "0.9.2",
          "lastPublished": "2026-12-23",
          "license": "MIT",
          "licenseEvidence": "PyPI license field",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/AshwanthramKL/whoop-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.AshwanthramKL%2Fwhoop-mcp/versions/0.9.2",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      }
    ],
    "sources": [
      "whoop"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-attachmentnerd-houseexhale",
    "name": "io.github.attachmentnerd/houseexhale",
    "namespace": "io.github.attachmentnerd",
    "title": "HouseExhale",
    "description": "Explain bedroom CO2 readings, check certified HRV/ERV airflow, and find US installers and rebates.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-22",
    "updatedOn": "2026-10-22",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://houseexhale.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://houseexhale.com/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.attachmentnerd%2Fhouseexhale/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-atticoos-cronometer-mcp",
    "name": "io.github.atticoos/cronometer-mcp",
    "namespace": "io.github.atticoos",
    "title": "Cronometer MCP",
    "description": "Review nutrition, log meals, and manage foods and recipes in your Cronometer account.",
    "version": "0.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-07",
    "updatedOn": "2026-11-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.cronometer-mcp.dev/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/atticoos/cronometer-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://cronometer-mcp.dev",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.atticoos%2Fcronometer-mcp/versions/0.3.0",
    "matches": [
      {
        "source": "cronometer",
        "term": "Cronometer",
        "field": "name",
        "text": "cronometer",
        "context": null
      }
    ],
    "sources": [
      "cronometer"
    ],
    "group": "cronometer",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-badisbenhamida-ownmetrics-mcp",
    "name": "io.github.badisbenhamida/ownmetrics-mcp",
    "namespace": "io.github.badisbenhamida",
    "title": "OwnMetrics",
    "description": "Ask AI apps about your own Garmin data via Garmin's official Personal API. Unofficial.",
    "version": "0.3.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-28",
    "updatedOn": "2026-10-28",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "ownmetrics-mcp",
        "version": "0.3.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/ownmetrics-mcp/",
          "found": true,
          "latestVersion": "0.3.1",
          "lastPublished": "2026-10-28",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/badisbenhamida/ownmetrics-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.badisbenhamida%2Fownmetrics-mcp/versions/0.3.1",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-berkkilicoglu-google-health-fitbit-mcp",
    "name": "io.github.BerkKilicoglu/google-health-fitbit-mcp",
    "namespace": "io.github.BerkKilicoglu",
    "title": null,
    "description": "Privacy-first Google Health API MCP server for health, sleep, activity and HR agents",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-16",
    "updatedOn": "2026-07-16",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "google-health-fitbit-mcp",
        "version": "1.0.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GOOGLE_HEALTH_CLIENT_ID",
          "GOOGLE_HEALTH_CLIENT_SECRET",
          "GOOGLE_HEALTH_REDIRECT_URI",
          "GOOGLE_HEALTH_TOKEN_PATH",
          "GOOGLE_HEALTH_PRIVACY_MODE",
          "GOOGLE_HEALTH_CACHE",
          "GOOGLE_HEALTH_CACHE_PATH",
          "GOOGLE_HEALTH_NO_CACHE"
        ],
        "secretEnvironmentVariables": [
          "GOOGLE_HEALTH_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/google-health-fitbit-mcp",
          "found": true,
          "latestVersion": "1.0.3",
          "lastPublished": "2026-07-27",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/BerkKilicoglu/google-health-fitbit-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/BerkKilicoglu/google-health-fitbit-mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.BerkKilicoglu%2Fgoogle-health-fitbit-mcp/versions/1.0.2",
    "matches": [
      {
        "source": "google-health",
        "term": "Google Health",
        "field": "name",
        "text": "google health",
        "context": null
      },
      {
        "source": "fitbit",
        "term": "Fitbit",
        "field": "name",
        "text": "fitbit",
        "context": null
      }
    ],
    "sources": [
      "google-health",
      "fitbit"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-bidulelabs-garmin-codemode",
    "name": "io.github.bidulelabs/garmin-codemode",
    "namespace": "io.github.bidulelabs",
    "title": "Garmin Connect (code mode)",
    "description": "Garmin Connect in code mode: the model writes a Python script, only its answer reaches the context",
    "version": "0.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-10",
    "updatedOn": "2026-12-10",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "garmin-codemode-mcp",
        "version": "0.2.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "GARMINTOKENS",
          "GARMIN_CODEMODE_ALLOW_WRITES"
        ],
        "secretEnvironmentVariables": [
          "GARMINTOKENS"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/garmin-codemode-mcp/",
          "found": true,
          "latestVersion": "0.2.0",
          "lastPublished": "2026-12-10",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/bidulelabs/garmin-codemode-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.bidulelabs%2Fgarmin-codemode/versions/0.2.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-blainomd-solvinghealth-data-tools",
    "name": "io.github.blainomd/solvinghealth-data-tools",
    "namespace": "io.github.blainomd",
    "title": "SolvingHealth federal health data",
    "description": "Read-only US federal health data with sources: NPI, FDA 510(k), recalls, trials, hospitals.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-19",
    "updatedOn": "2026-11-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://solvinghealth.com/api/data-mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/blainomd/solvinghealth-data-tools",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://solvinghealth.com/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.blainomd%2Fsolvinghealth-data-tools/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "title",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-briangaoo-whoop-mcp",
    "name": "io.github.briangaoo/whoop-mcp",
    "namespace": "io.github.briangaoo",
    "title": null,
    "description": "Full read + write access to your Whoop fitness data via the private iOS API. 48 tools.",
    "version": "1.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-06-01",
    "updatedOn": "2026-06-01",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@briangaoo/whoop-mcp",
        "version": "1.3.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "WHOOP_IOS_BEARER_TOKEN",
          "WHOOP_COGNITO_REFRESH_TOKEN",
          "WHOOP_EMAIL",
          "WHOOP_USER_ID",
          "WHOOP_TIMEZONE"
        ],
        "secretEnvironmentVariables": [
          "WHOOP_IOS_BEARER_TOKEN",
          "WHOOP_COGNITO_REFRESH_TOKEN"
        ],
        "requiredEnvironmentVariables": [
          "WHOOP_IOS_BEARER_TOKEN",
          "WHOOP_COGNITO_REFRESH_TOKEN",
          "WHOOP_EMAIL"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@briangaoo/whoop-mcp",
          "found": true,
          "latestVersion": "1.3.0",
          "lastPublished": "2026-06-01",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": "Renamed to @briangaoo/totem — install that instead."
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/briangaoo/whoop-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.briangaoo%2Fwhoop-mcp/versions/1.3.0",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-cdutr-sisrun-mcp",
    "name": "io.github.cdutr/sisrun-mcp",
    "namespace": "io.github.cdutr",
    "title": "SisRUN Training Plan",
    "description": "Read your SisRUN (appsisrun.com.br) training plan: prescribed workouts, pace/HR windows, structure",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-23",
    "updatedOn": "2026-08-23",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "sisrun-mcp",
        "version": "0.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "SISRUN_EMAIL",
          "SISRUN_PASSWORD"
        ],
        "secretEnvironmentVariables": [
          "SISRUN_PASSWORD"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/sisrun-mcp/",
          "found": true,
          "latestVersion": "0.1.0",
          "lastPublished": "2026-08-23",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/cdutr/sisrun-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.cdutr%2Fsisrun-mcp/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-chenhunghan-garmin-mcp-app",
    "name": "io.github.chenhunghan/garmin-mcp-app",
    "namespace": "io.github.chenhunghan",
    "title": "garmin-mcp-app",
    "description": "Garmin data with interactive charts: daily briefing, training trends, workout planning. Unofficial.",
    "version": "0.18.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-25",
    "updatedOn": "2026-12-25",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "garmin-mcp-app",
        "version": "0.18.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/garmin-mcp-app",
          "found": true,
          "latestVersion": "0.18.3",
          "lastPublished": "2026-12-25",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/chenhunghan/garmin-mcp-app",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/chenhunghan/garmin-mcp-app#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.chenhunghan%2Fgarmin-mcp-app/versions/0.18.3",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-chenhunghan-pola-mcp-app",
    "name": "io.github.chenhunghan/pola-mcp-app",
    "namespace": "io.github.chenhunghan",
    "title": "Pola: your Polar watch data (unofficial, read-only)",
    "description": "Unofficial: your own Polar watch's sleep, recovery, workouts and steps. Read-only. You run it.",
    "version": "0.2.4",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-26",
    "updatedOn": "2026-12-26",
    "packages": [],
    "remotes": [],
    "repositoryUrl": "https://github.com/chenhunghan/pola-mcp-app",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/chenhunghan/pola-mcp-app#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.chenhunghan%2Fpola-mcp-app/versions/0.2.4",
    "matches": [
      {
        "source": "polar",
        "term": "Polar",
        "field": "title",
        "text": "Polar",
        "context": {
          "field": "description",
          "text": "sleep"
        }
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "polar",
      "general"
    ],
    "group": "polar",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-chrisdoc-hevy-mcp",
    "name": "io.github.chrisdoc/hevy-mcp",
    "namespace": "io.github.chrisdoc",
    "title": "Hevy MCP Server",
    "description": "MCP server for managing workouts, routines, and exercise data through the Hevy API",
    "version": "3.2.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-17",
    "updatedOn": "2026-07-17",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "hevy-mcp",
        "version": "3.2.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "HEVY_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "HEVY_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "HEVY_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/hevy-mcp",
          "found": true,
          "latestVersion": "6.2.7",
          "lastPublished": "2026-12-08",
          "license": null,
          "licenseEvidence": null,
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/chrisdoc/hevy-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.chrisdoc%2Fhevy-mcp/versions/3.2.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-cloudcorprecords-exercisedb",
    "name": "io.github.CloudCorpRecords/exercisedb",
    "namespace": "io.github.CloudCorpRecords",
    "title": null,
    "description": "YMove exercise video API: search exercises, generate workouts and multi-week programs.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-03",
    "updatedOn": "2026-11-03",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "@reneturcios/exercisedb",
        "version": "0.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "npx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@reneturcios/exercisedb",
          "found": true,
          "latestVersion": "0.1.0",
          "lastPublished": "2026-11-03",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      },
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/cloudcorprecords/exercisedb:0.1.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "docker",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [
          {
            "type": "named",
            "name": "--rm",
            "value": null,
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "named",
            "name": "-i",
            "value": null,
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/CloudCorpRecords/exercisedb",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.CloudCorpRecords%2Fexercisedb/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-cloudcorprecords-healthfolder",
    "name": "io.github.CloudCorpRecords/healthfolder",
    "namespace": "io.github.CloudCorpRecords",
    "title": null,
    "description": "Read a Health Access folder of Apple Watch workouts and vitals; write training plans back as files.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-05",
    "updatedOn": "2026-11-05",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "@reneturcios/healthfolder",
        "version": "0.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "npx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@reneturcios/healthfolder",
          "found": true,
          "latestVersion": "0.1.0",
          "lastPublished": "2026-11-05",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      },
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/cloudcorprecords/healthfolder:0.1.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "docker",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [
          {
            "type": "named",
            "name": "--rm",
            "value": null,
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "named",
            "name": "-i",
            "value": null,
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/CloudCorpRecords/healthfolder",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.CloudCorpRecords%2Fhealthfolder/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-cloudcorprecords-supprecord",
    "name": "io.github.CloudCorpRecords/supprecord",
    "namespace": "io.github.CloudCorpRecords",
    "title": null,
    "description": "Dated formula history, confirmed changes, and evidence for U.S. pre-workout supplements.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-04",
    "updatedOn": "2026-11-04",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "@reneturcios/supprecord",
        "version": "0.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "npx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@reneturcios/supprecord",
          "found": true,
          "latestVersion": "0.1.0",
          "lastPublished": "2026-11-04",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      },
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/cloudcorprecords/supprecord:0.1.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "docker",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [
          {
            "type": "named",
            "name": "--rm",
            "value": null,
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "named",
            "name": "-i",
            "value": null,
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/CloudCorpRecords/supprecord",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.CloudCorpRecords%2Fsupprecord/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-coacheroapp-calculators",
    "name": "io.github.coacheroapp/calculators",
    "namespace": "io.github.coacheroapp",
    "title": "Coachero calculators",
    "description": "Fitness and nutrition calculators: maintenance from a food log, TDEE, macros, one-rep max.",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.coachero.co/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.coacheroapp%2Fcalculators/versions/1.2.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "Fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-colincooperio-garmin-mcp",
    "name": "io.github.colincooperio/garmin-mcp",
    "namespace": "io.github.colincooperio",
    "title": null,
    "description": "Ask your AI assistant about your Garmin training, sleep and recovery data",
    "version": "2.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "garmin-mcp",
        "version": "2.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "GARMIN_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/garmin-mcp",
          "found": true,
          "latestVersion": "2.1.0",
          "lastPublished": "2026-12-23",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/colincooperio/garmin-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.colincooperio%2Fgarmin-mcp/versions/2.1.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-coroslab-coros-mcp",
    "name": "io.github.coroslab/coros-mcp",
    "namespace": "io.github.coroslab",
    "title": "COROS",
    "description": "Access COROS activity, training and health data, and manage training plans and workouts.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-22",
    "updatedOn": "2026-10-22",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcpus.coros.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://mcpeu.coros.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://mcpcn.coros.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/coroslab/COROS-MCP",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/coroslab/COROS-MCP",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.coroslab%2Fcoros-mcp/versions/1.0.1",
    "matches": [
      {
        "source": "coros",
        "term": "COROS",
        "field": "name",
        "text": "coros",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "coros",
      "general"
    ],
    "group": "coros",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-cowerxdev-apitoolcalls",
    "name": "io.github.cowerxdev/apitoolcalls",
    "namespace": "io.github.cowerxdev",
    "title": "API Tool Calls",
    "description": "94 tools, one small door: home costs, fitness, QR, barcodes, Markdown, SEO, recalls.",
    "version": "0.2.5",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-15",
    "updatedOn": "2026-10-15",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://apitoolcalls.com/mcp?tools=all",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://apitoolcalls.com/agent.html",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.cowerxdev%2Fapitoolcalls/versions/0.2.5",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-cphoskins-cronometer",
    "name": "io.github.cphoskins/cronometer",
    "namespace": "io.github.cphoskins",
    "title": null,
    "description": "MCP server for Cronometer — food logs, macros, fasting, biometrics, and recurring foods",
    "version": "2.5.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-14",
    "updatedOn": "2026-12-14",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "cronometer-mcp",
        "version": "2.5.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "CRONOMETER_USERNAME",
          "CRONOMETER_PASSWORD",
          "CRONOMETER_DATA_DIR"
        ],
        "secretEnvironmentVariables": [
          "CRONOMETER_PASSWORD"
        ],
        "requiredEnvironmentVariables": [
          "CRONOMETER_USERNAME",
          "CRONOMETER_PASSWORD"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/cronometer-mcp/",
          "found": true,
          "latestVersion": "2.5.0",
          "lastPublished": "2026-12-14",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/cphoskins/cronometer-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.cphoskins%2Fcronometer/versions/2.5.0",
    "matches": [
      {
        "source": "cronometer",
        "term": "Cronometer",
        "field": "name",
        "text": "cronometer",
        "context": null
      }
    ],
    "sources": [
      "cronometer"
    ],
    "group": "cronometer",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-csjoblom-musclesworked",
    "name": "io.github.csjoblom/musclesworked",
    "namespace": "io.github.csjoblom",
    "title": "MusclesWorked",
    "description": "Exercise-to-muscle mapping: 856 exercises, 65 muscles, workout analysis & alternatives.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-02-17",
    "updatedOn": "2026-02-17",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "musclesworked-mcp",
        "version": "0.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "MUSCLESWORKED_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "MUSCLESWORKED_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "MUSCLESWORKED_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/musclesworked-mcp",
          "found": true,
          "latestVersion": "0.1.0",
          "lastPublished": "2026-02-17",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/csjoblom/musclesworked-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.csjoblom%2Fmusclesworked/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-csoai-org-fitness-ai-mcp",
    "name": "io.github.CSOAI-ORG/fitness-ai-mcp",
    "namespace": "io.github.CSOAI-ORG",
    "title": null,
    "description": "Fitness Ai MCP Server by MEOK AI Labs",
    "version": "1.0.11",
    "versionRule": "registry isLatest",
    "status": "deprecated",
    "statusMessage": "Superseded by ai.councilof/gspc (remote https://councilof.ai/mcp). Kept visible; not deleted.",
    "publishedOn": "2026-08-19",
    "updatedOn": "2026-10-31",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "fitness-ai-mcp",
        "version": "1.0.11",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "python",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/fitness-ai-mcp/",
          "found": true,
          "latestVersion": "1.0.11",
          "lastPublished": "2026-06-27",
          "license": "MIT License",
          "licenseEvidence": "PyPI classifier \"License :: OSI Approved :: MIT License\"",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/CSOAI-ORG/fitness-ai-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.CSOAI-ORG%2Ffitness-ai-mcp/versions/1.0.11",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-csoai-org-sleep-tracker-ai-mcp",
    "name": "io.github.CSOAI-ORG/sleep-tracker-ai-mcp",
    "namespace": "io.github.CSOAI-ORG",
    "title": null,
    "description": "Sleep Tracker Ai MCP Server by MEOK AI Labs",
    "version": "1.0.9",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-19",
    "updatedOn": "2026-08-19",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "sleep-tracker-ai-mcp",
        "version": "1.0.9",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "python",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/sleep-tracker-ai-mcp/",
          "found": true,
          "latestVersion": "1.0.9",
          "lastPublished": "2026-06-13",
          "license": "MIT License",
          "licenseEvidence": "PyPI classifier \"License :: OSI Approved :: MIT License\"",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/CSOAI-ORG/sleep-tracker-ai-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.CSOAI-ORG%2Fsleep-tracker-ai-mcp/versions/1.0.9",
    "matches": [
      {
        "source": "general",
        "term": "sleep tracking",
        "field": "name",
        "text": "sleep tracker",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-csoai-org-workout-planner-ai-mcp",
    "name": "io.github.CSOAI-ORG/workout-planner-ai-mcp",
    "namespace": "io.github.CSOAI-ORG",
    "title": null,
    "description": "MCP server for workout planner ai. Features create workout, track progress, suggest exercises. From",
    "version": "1.0.10",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-19",
    "updatedOn": "2026-08-19",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "workout-planner-ai-mcp",
        "version": "1.0.10",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "python",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/workout-planner-ai-mcp/",
          "found": true,
          "latestVersion": "1.0.10",
          "lastPublished": "2026-06-13",
          "license": "MIT License",
          "licenseEvidence": "PyPI classifier \"License :: OSI Approved :: MIT License\"",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/CSOAI-ORG/workout-planner-ai-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.CSOAI-ORG%2Fworkout-planner-ai-mcp/versions/1.0.10",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "name",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-cunicopia-dev-whoop-postgres-mcp",
    "name": "io.github.cunicopia-dev/whoop-postgres-mcp",
    "namespace": "io.github.cunicopia-dev",
    "title": "WHOOP MCP",
    "description": "Sync WHOOP recovery, sleep, strain, and workouts into Postgres and query them from any MCP client.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-13",
    "updatedOn": "2026-09-13",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "whoop-postgres-mcp",
        "version": "0.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET",
          "WHOOP_REDIRECT_URI",
          "WHOOP_DB_URL"
        ],
        "secretEnvironmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET",
          "WHOOP_DB_URL"
        ],
        "requiredEnvironmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET",
          "WHOOP_REDIRECT_URI",
          "WHOOP_DB_URL"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/whoop-postgres-mcp/",
          "found": true,
          "latestVersion": "0.1.0",
          "lastPublished": "2026-09-13",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/cunicopia-dev/whoop-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.cunicopia-dev%2Fwhoop-postgres-mcp/versions/0.1.0",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-cyan-eclipse-technologies-llc-zenith",
    "name": "io.github.CYAN-ECLIPSE-TECHNOLOGIES-LLC/zenith",
    "namespace": "io.github.CYAN-ECLIPSE-TECHNOLOGIES-LLC",
    "title": "Eclipse Zenith MCP",
    "description": "The fitness module of Eclipse Procure — reads the machine, turns the dial under a safety ladder",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-26",
    "updatedOn": "2026-10-26",
    "packages": [],
    "remotes": [],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://eclipsebazaar.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.CYAN-ECLIPSE-TECHNOLOGIES-LLC%2Fzenith/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-cyanheads-cdc-health-mcp-server",
    "name": "io.github.cyanheads/cdc-health-mcp-server",
    "namespace": "io.github.cyanheads",
    "title": null,
    "description": "Search and query CDC public health data — mortality, vaccinations, surveillance, behavioral risk.",
    "version": "0.14.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-30",
    "updatedOn": "2026-12-30",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "@cyanheads/cdc-health-mcp-server",
        "version": "0.14.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "npx",
        "environmentVariables": [
          "CDC_APP_TOKEN",
          "CANVAS_PROVIDER_TYPE",
          "MCP_LOG_LEVEL"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@cyanheads/cdc-health-mcp-server",
          "found": true,
          "latestVersion": "0.14.0",
          "lastPublished": "2026-12-30",
          "license": "Apache-2.0",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      },
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "@cyanheads/cdc-health-mcp-server",
        "version": "0.14.0",
        "transport": "streamable-http",
        "transportUrl": "http://localhost:3010/mcp",
        "runtimeHint": "npx",
        "environmentVariables": [
          "MCP_TRANSPORT_TYPE",
          "CDC_APP_TOKEN",
          "CANVAS_PROVIDER_TYPE",
          "MCP_HTTP_HOST",
          "MCP_HTTP_PORT",
          "MCP_HTTP_ENDPOINT_PATH",
          "MCP_AUTH_MODE",
          "MCP_LOG_LEVEL"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [
          {
            "name": "MCP_TRANSPORT_TYPE",
            "value": "http"
          }
        ],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@cyanheads/cdc-health-mcp-server",
          "found": true,
          "latestVersion": "0.14.0",
          "lastPublished": "2026-12-30",
          "license": "Apache-2.0",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://cdc.caseyjhand.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/cyanheads/cdc-health-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.cyanheads%2Fcdc-health-mcp-server/versions/0.14.0",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-davidmosiah-apple-health-mcp",
    "name": "io.github.davidmosiah/apple-health-mcp",
    "namespace": "io.github.davidmosiah",
    "title": null,
    "description": "Unofficial local-first MCP server for Apple Health export data.",
    "version": "0.5.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-05-29",
    "updatedOn": "2026-05-29",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "apple-health-mcp-unofficial",
        "version": "0.5.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "APPLE_HEALTH_EXPORT_PATH",
          "APPLE_HEALTH_TIMEZONE",
          "APPLE_HEALTH_PRIVACY_MODE",
          "APPLE_HEALTH_WATCH_PATH"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/apple-health-mcp-unofficial",
          "found": true,
          "latestVersion": "0.8.1",
          "lastPublished": "2026-12-25",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/davidmosiah/apple-health-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellness.delx.ai/connectors/apple-health",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.davidmosiah%2Fapple-health-mcp/versions/0.5.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "name",
        "text": "apple health",
        "context": null
      }
    ],
    "sources": [
      "apple-health"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-davidmosiah-fitbitmcp",
    "name": "io.github.davidmosiah/fitbitmcp",
    "namespace": "io.github.davidmosiah",
    "title": null,
    "description": "Privacy-first, unofficial Fitbit MCP server for AI health, sleep, activity and heart-rate agents.",
    "version": "0.4.5",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-05-29",
    "updatedOn": "2026-05-29",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "fitbit-mcp-unofficial",
        "version": "0.4.5",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "FITBIT_CLIENT_ID",
          "FITBIT_CLIENT_SECRET",
          "FITBIT_REDIRECT_URI",
          "FITBIT_TOKEN_PATH",
          "FITBIT_PRIVACY_MODE",
          "FITBIT_CACHE",
          "FITBIT_CACHE_PATH",
          "FITBIT_NO_CACHE"
        ],
        "secretEnvironmentVariables": [
          "FITBIT_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/fitbit-mcp-unofficial",
          "found": true,
          "latestVersion": "0.7.0",
          "lastPublished": "2026-11-05",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/davidmosiah/fitbit-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellness.delx.ai/connectors/fitbit",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.davidmosiah%2Ffitbitmcp/versions/0.4.5",
    "matches": [
      {
        "source": "fitbit",
        "term": "Fitbit",
        "field": "description",
        "text": "Fitbit",
        "context": null
      }
    ],
    "sources": [
      "fitbit"
    ],
    "group": "fitbit",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-davidmosiah-garminmcp",
    "name": "io.github.davidmosiah/garminmcp",
    "namespace": "io.github.davidmosiah",
    "title": null,
    "description": "Privacy-first unofficial Garmin Connect MCP for AI health, sleep, activity & recovery agents.",
    "version": "0.5.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-03",
    "updatedOn": "2026-07-03",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "garmin-mcp-unofficial",
        "version": "0.5.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_TOKEN_PATH",
          "GARMIN_PRIVACY_MODE",
          "GARMIN_CACHE",
          "GARMIN_CACHE_PATH",
          "GARMIN_DOMAIN",
          "GARMIN_NO_CACHE"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/garmin-mcp-unofficial",
          "found": true,
          "latestVersion": "0.8.0",
          "lastPublished": "2026-11-05",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/davidmosiah/garmin-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellness.delx.ai/connectors/garmin",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.davidmosiah%2Fgarminmcp/versions/0.5.3",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-davidmosiah-google-health-mcp",
    "name": "io.github.davidmosiah/google-health-mcp",
    "namespace": "io.github.davidmosiah",
    "title": null,
    "description": "Privacy-first unofficial Google Health API v4 MCP server for health, sleep, activity, HR agents",
    "version": "0.5.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-13",
    "updatedOn": "2026-07-13",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "google-health-mcp-unofficial",
        "version": "0.5.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GOOGLE_HEALTH_CLIENT_ID",
          "GOOGLE_HEALTH_CLIENT_SECRET",
          "GOOGLE_HEALTH_REDIRECT_URI",
          "GOOGLE_HEALTH_TOKEN_PATH",
          "GOOGLE_HEALTH_PRIVACY_MODE",
          "GOOGLE_HEALTH_CACHE",
          "GOOGLE_HEALTH_CACHE_PATH",
          "GOOGLE_HEALTH_NO_CACHE"
        ],
        "secretEnvironmentVariables": [
          "GOOGLE_HEALTH_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/google-health-mcp-unofficial",
          "found": true,
          "latestVersion": "0.8.0",
          "lastPublished": "2026-11-05",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/davidmosiah/google-health-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellness.delx.ai/connectors/google-health",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.davidmosiah%2Fgoogle-health-mcp/versions/0.5.2",
    "matches": [
      {
        "source": "google-health",
        "term": "Google Health",
        "field": "name",
        "text": "google health",
        "context": null
      }
    ],
    "sources": [
      "google-health"
    ],
    "group": "google-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-davidmosiah-ouramcp",
    "name": "io.github.davidmosiah/ouramcp",
    "namespace": "io.github.davidmosiah",
    "title": null,
    "description": "Privacy-first, unofficial Oura MCP server for AI health, sleep, activity and heart-rate agents.",
    "version": "0.4.6",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-05-29",
    "updatedOn": "2026-05-29",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "oura-mcp-unofficial",
        "version": "0.4.6",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET",
          "OURA_REDIRECT_URI",
          "OURA_TOKEN_PATH",
          "OURA_PRIVACY_MODE",
          "OURA_CACHE",
          "OURA_CACHE_PATH",
          "OURA_NO_CACHE"
        ],
        "secretEnvironmentVariables": [
          "OURA_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/oura-mcp-unofficial",
          "found": true,
          "latestVersion": "0.8.0",
          "lastPublished": "2026-11-05",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/davidmosiah/oura-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellness.delx.ai/connectors/oura",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.davidmosiah%2Fouramcp/versions/0.4.6",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-davidmosiah-polarmcp",
    "name": "io.github.davidmosiah/polarmcp",
    "namespace": "io.github.davidmosiah",
    "title": null,
    "description": "Privacy-first unofficial Polar AccessLink v4 MCP server for AI health, sleep and training agents.",
    "version": "0.3.6",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-13",
    "updatedOn": "2026-07-13",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "polar-mcp-unofficial",
        "version": "0.3.6",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "POLAR_CLIENT_ID",
          "POLAR_CLIENT_SECRET",
          "POLAR_REDIRECT_URI",
          "POLAR_TOKEN_PATH",
          "POLAR_PRIVACY_MODE",
          "POLAR_CACHE",
          "POLAR_CACHE_PATH",
          "POLAR_NO_CACHE"
        ],
        "secretEnvironmentVariables": [
          "POLAR_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/polar-mcp-unofficial",
          "found": true,
          "latestVersion": "0.6.0",
          "lastPublished": "2026-11-05",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/davidmosiah/polar-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellness.delx.ai/connectors/polar",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.davidmosiah%2Fpolarmcp/versions/0.3.6",
    "matches": [
      {
        "source": "polar",
        "term": "Polar",
        "field": "description",
        "text": "Polar",
        "context": {
          "field": "description",
          "text": "health"
        }
      }
    ],
    "sources": [
      "polar"
    ],
    "group": "polar",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-davidmosiah-samsung-health-mcp",
    "name": "io.github.davidmosiah/samsung-health-mcp",
    "namespace": "io.github.davidmosiah",
    "title": null,
    "description": "Unofficial local-first MCP server for Samsung Health personal-data CSV/ZIP exports.",
    "version": "0.5.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-05-29",
    "updatedOn": "2026-05-29",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "samsung-health-mcp-unofficial",
        "version": "0.5.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "SAMSUNG_HEALTH_EXPORT_PATH",
          "SAMSUNG_HEALTH_TIMEZONE",
          "SAMSUNG_HEALTH_PRIVACY_MODE",
          "SAMSUNG_HEALTH_WATCH_PATH"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/samsung-health-mcp-unofficial",
          "found": true,
          "latestVersion": "0.8.1",
          "lastPublished": "2026-12-25",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/davidmosiah/samsung-health-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellness.delx.ai/connectors/samsung-health",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.davidmosiah%2Fsamsung-health-mcp/versions/0.5.0",
    "matches": [
      {
        "source": "samsung-health",
        "term": "Samsung Health",
        "field": "name",
        "text": "samsung health",
        "context": null
      }
    ],
    "sources": [
      "samsung-health"
    ],
    "group": "samsung-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-davidmosiah-strava-mcp",
    "name": "io.github.davidmosiah/strava-mcp",
    "namespace": "io.github.davidmosiah",
    "title": null,
    "description": "Privacy-first MCP server for Strava activities, streams, routes and training.",
    "version": "0.4.6",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-05-29",
    "updatedOn": "2026-05-29",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "strava-mcp-unofficial",
        "version": "0.4.6",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "STRAVA_CLIENT_ID",
          "STRAVA_CLIENT_SECRET",
          "STRAVA_REDIRECT_URI",
          "STRAVA_TOKEN_PATH",
          "STRAVA_PRIVACY_MODE",
          "STRAVA_CACHE",
          "STRAVA_CACHE_PATH",
          "STRAVA_NO_CACHE"
        ],
        "secretEnvironmentVariables": [
          "STRAVA_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/strava-mcp-unofficial",
          "found": true,
          "latestVersion": "0.7.0",
          "lastPublished": "2026-11-05",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/davidmosiah/strava-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellness.delx.ai/connectors/strava",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.davidmosiah%2Fstrava-mcp/versions/0.4.6",
    "matches": [
      {
        "source": "strava",
        "term": "Strava",
        "field": "name",
        "text": "strava",
        "context": null
      }
    ],
    "sources": [
      "strava"
    ],
    "group": "strava",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-davidmosiah-wellness-cgm-mcp",
    "name": "io.github.davidmosiah/wellness-cgm-mcp",
    "namespace": "io.github.davidmosiah",
    "title": null,
    "description": "Local-first CGM MCP for AI agents: Dexcom Developer API + FreeStyle Libre via LibreLink Up.",
    "version": "0.4.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-05-29",
    "updatedOn": "2026-05-29",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "wellness-cgm-mcp",
        "version": "0.4.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/wellness-cgm-mcp",
          "found": true,
          "latestVersion": "0.6.4",
          "lastPublished": "2026-08-29",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/davidmosiah/wellness-cgm-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellness.delx.ai/connectors/cgm",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.davidmosiah%2Fwellness-cgm-mcp/versions/0.4.0",
    "matches": [
      {
        "source": "dexcom",
        "term": "Dexcom",
        "field": "description",
        "text": "Dexcom",
        "context": null
      }
    ],
    "sources": [
      "dexcom"
    ],
    "group": "dexcom",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-davidmosiah-whoop-mcp",
    "name": "io.github.davidmosiah/whoop-mcp",
    "namespace": "io.github.davidmosiah",
    "title": null,
    "description": "Privacy-first, unofficial WHOOP MCP server for AI health, sleep, recovery, and performance agents.",
    "version": "0.5.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-03",
    "updatedOn": "2026-07-03",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "whoop-mcp-unofficial",
        "version": "0.5.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET",
          "WHOOP_REDIRECT_URI",
          "WHOOP_TOKEN_PATH",
          "WHOOP_PRIVACY_MODE",
          "WHOOP_CACHE",
          "WHOOP_CACHE_PATH",
          "WHOOP_NO_CACHE"
        ],
        "secretEnvironmentVariables": [
          "WHOOP_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/whoop-mcp-unofficial",
          "found": true,
          "latestVersion": "0.7.0",
          "lastPublished": "2026-11-05",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/davidmosiah/whoop-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellness.delx.ai/connectors/whoop",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.davidmosiah%2Fwhoop-mcp/versions/0.5.3",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      }
    ],
    "sources": [
      "whoop"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-davidmosiah-withingsmcp",
    "name": "io.github.davidmosiah/withingsmcp",
    "namespace": "io.github.davidmosiah",
    "title": null,
    "description": "Privacy-first, unofficial Withings MCP server for AI health, sleep, activity and heart-rate agents.",
    "version": "0.4.7",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-03",
    "updatedOn": "2026-07-03",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "withings-mcp-unofficial",
        "version": "0.4.7",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "WITHINGS_CLIENT_ID",
          "WITHINGS_CLIENT_SECRET",
          "WITHINGS_REDIRECT_URI",
          "WITHINGS_TOKEN_PATH",
          "WITHINGS_PRIVACY_MODE",
          "WITHINGS_CACHE",
          "WITHINGS_CACHE_PATH",
          "WITHINGS_NO_CACHE"
        ],
        "secretEnvironmentVariables": [
          "WITHINGS_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/withings-mcp-unofficial",
          "found": true,
          "latestVersion": "0.6.0",
          "lastPublished": "2026-11-05",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/davidmosiah/withings-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wellness.delx.ai/connectors/withings",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.davidmosiah%2Fwithingsmcp/versions/0.4.7",
    "matches": [
      {
        "source": "withings",
        "term": "Withings",
        "field": "description",
        "text": "Withings",
        "context": null
      }
    ],
    "sources": [
      "withings"
    ],
    "group": "withings",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-declankra-healthsql",
    "name": "io.github.declankra/healthsql",
    "namespace": "io.github.declankra",
    "title": "HealthSQL",
    "description": "Your whole Apple Health record as a local SQLite database. Read-only SQL, on your Mac.",
    "version": "0.1.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-30",
    "updatedOn": "2026-12-30",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "healthsql",
        "version": "0.1.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": true,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/healthsql/",
          "found": true,
          "latestVersion": "0.1.3",
          "lastPublished": "2026-12-30",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      },
      {
        "registryType": "mcpb",
        "registryBaseUrl": null,
        "identifier": "https://github.com/declankra/healthsql/releases/download/v0.1.3/healthsql.mcpb",
        "version": "0.1.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/declankra/healthsql",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://healthsql.app",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.declankra%2Fhealthsql/versions/0.1.3",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      }
    ],
    "sources": [
      "apple-health"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-degenbmp-25-executive-performance",
    "name": "io.github.degenbmp-25/executive-performance",
    "namespace": "io.github.degenbmp-25",
    "title": null,
    "description": "Free executive fitness diagnostic. Finds the primary performance lever.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-15",
    "updatedOn": "2026-11-15",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://bmphumanengineering.com/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/degenbmp-25/bmphumanengineering",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://bmphumanengineering.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.degenbmp-25%2Fexecutive-performance/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-dengxuhui-igpsport-mcp",
    "name": "io.github.dengxuhui/igpsport-mcp",
    "namespace": "io.github.dengxuhui",
    "title": null,
    "description": "iGPSport cycling data with training metrics (NP/IF/TSS/CTL/ATL/TSB) and workout generation",
    "version": "0.7.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-06-30",
    "updatedOn": "2026-06-30",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "igpsport-mcp",
        "version": "0.7.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "IGPSPORT_USERNAME",
          "IGPSPORT_PASSWORD",
          "IGPSPORT_REGION",
          "IGPSPORT_FTP",
          "IGPSPORT_LTHR"
        ],
        "secretEnvironmentVariables": [
          "IGPSPORT_USERNAME",
          "IGPSPORT_PASSWORD"
        ],
        "requiredEnvironmentVariables": [
          "IGPSPORT_USERNAME",
          "IGPSPORT_PASSWORD"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/igpsport-mcp/",
          "found": true,
          "latestVersion": "0.7.1",
          "lastPublished": "2026-06-30",
          "license": "MIT",
          "licenseEvidence": "PyPI license field",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/dengxuhui/igpsport-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.dengxuhui%2Figpsport-mcp/versions/0.7.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-deugene-connect-iq-mcp",
    "name": "io.github.deugene/connect-iq-mcp",
    "namespace": "io.github.deugene",
    "title": "ConnectIQ MCP Server",
    "description": "MCP server for Garmin ConnectIQ SDK documentation and resources",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-03-14",
    "updatedOn": "2026-03-14",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "connectiq-mcp-server",
        "version": "1.2.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/connectiq-mcp-server",
          "found": true,
          "latestVersion": "1.3.0",
          "lastPublished": "2026-03-18",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/deugene/connect-iq-mcp.git",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/deugene/connect-iq-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.deugene%2Fconnect-iq-mcp/versions/1.2.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-diecoscai-hevy-mcp",
    "name": "io.github.diecoscai/hevy-mcp",
    "namespace": "io.github.diecoscai",
    "title": "Hevy MCP",
    "description": "MCP server for the Hevy fitness API — spec-generated schemas, dry-run-safe writes, easy setup.",
    "version": "0.5.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-05-22",
    "updatedOn": "2026-05-22",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@diecoscai/hevy-mcp",
        "version": "0.5.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@diecoscai/hevy-mcp",
          "found": true,
          "latestVersion": "0.5.0",
          "lastPublished": "2026-05-22",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/diecoscai/hevy-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.diecoscai%2Fhevy-mcp/versions/0.5.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-dream77r-endurance-hunters",
    "name": "io.github.dream77r/endurance-hunters",
    "namespace": "io.github.dream77r",
    "title": "Endurance Hunters",
    "description": "Read endurance workouts, wellness and plans with consent. Propose plan changes for approval.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-27",
    "updatedOn": "2026-12-27",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://endurance-hunters.org/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/dream77r/endurance-hunters",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://endurance-hunters.ru/en/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.dream77r%2Fendurance-hunters/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-dropflyai-fitfly-engine",
    "name": "io.github.dropflyai/fitfly-engine",
    "namespace": "io.github.dropflyai",
    "title": null,
    "description": "Deterministic fitness coaching engine: adaptive programs, progression math, readiness autoregulation",
    "version": "0.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-02",
    "updatedOn": "2026-07-02",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://workout-engine-production-5dd7.up.railway.app/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://workout-engine-production-5dd7.up.railway.app/connect",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.dropflyai%2Ffitfly-engine/versions/0.2.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-dynamicsninja-garmin-connect-personal-api",
    "name": "io.github.DynamicsNinja/garmin-connect-personal-api",
    "namespace": "io.github.DynamicsNinja",
    "title": "Garmin Connect Personal API",
    "description": "Read your Garmin sleep, HRV, steps, stress, Body Battery, and activities (unofficial)",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-23",
    "updatedOn": "2026-10-23",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "garmin-connect-personal-api-mcp",
        "version": "1.0.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/garmin-connect-personal-api-mcp",
          "found": true,
          "latestVersion": "1.0.0",
          "lastPublished": "2026-10-23",
          "license": "Apache-2.0",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/DynamicsNinja/connect-personal-api-js",
    "repositorySource": "github",
    "repositorySubfolder": "mcp",
    "websiteUrl": "https://github.com/DynamicsNinja/connect-personal-api-js/tree/main/mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.DynamicsNinja%2Fgarmin-connect-personal-api/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-dynamicsninja-garminconnect",
    "name": "io.github.DynamicsNinja/garminconnect",
    "namespace": "io.github.DynamicsNinja",
    "title": "Garmin Connect",
    "description": "Unofficial Garmin Connect access: sleep, HRV, training, activities, workouts and weight.",
    "version": "0.13.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-24",
    "updatedOn": "2026-11-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://garmin.ficdev.xyz/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/DynamicsNinja/garminconnect-js",
    "repositorySource": "github",
    "repositorySubfolder": "mcp",
    "websiteUrl": "https://garmin.ficdev.xyz/claude",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.DynamicsNinja%2Fgarminconnect/versions/0.13.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "title",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-edxleon-runspector",
    "name": "io.github.edxleon/runspector",
    "namespace": "io.github.edxleon",
    "title": "Runspector — AI running coach for Garmin",
    "description": "AI running coach for Garmin: HRV, readiness and VO2max explained, workouts on your watch",
    "version": "0.10.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-02",
    "updatedOn": "2026-11-02",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "runspector",
        "version": "0.10.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/runspector/",
          "found": true,
          "latestVersion": "0.10.0",
          "lastPublished": "2026-11-02",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/edxleon/runspector",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.edxleon%2Frunspector/versions/0.10.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "title",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-ekelly95-cronometer-mcp",
    "name": "io.github.ekelly95/cronometer-mcp",
    "namespace": "io.github.ekelly95",
    "title": "Cronometer",
    "description": "Your Cronometer diary, nutrition with honest coverage (missing is never zero), and safe writes.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-18",
    "updatedOn": "2026-10-18",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@ekelly95/cronometer-mcp",
        "version": "1.0.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "CRONOMETER_USERNAME",
          "CRONOMETER_PASSWORD",
          "CRONOMETER_LIVE_ENABLED",
          "CRONOMETER_TOTP_SECRET",
          "CRONOMETER_TIMEZONE",
          "CRONOMETER_READ_ONLY"
        ],
        "secretEnvironmentVariables": [
          "CRONOMETER_PASSWORD",
          "CRONOMETER_TOTP_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@ekelly95/cronometer-mcp",
          "found": true,
          "latestVersion": "1.0.2",
          "lastPublished": "2026-10-18",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/ekelly95/cronometer-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.ekelly95%2Fcronometer-mcp/versions/1.0.2",
    "matches": [
      {
        "source": "cronometer",
        "term": "Cronometer",
        "field": "name",
        "text": "cronometer",
        "context": null
      }
    ],
    "sources": [
      "cronometer"
    ],
    "group": "cronometer",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-endurancetools-garmin-mcp",
    "name": "io.github.endurancetools/garmin-mcp",
    "namespace": "io.github.endurancetools",
    "title": null,
    "description": "Unofficial Garmin Connect server: training load, form, HRV readiness and workouts for your watch",
    "version": "0.8.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-22",
    "updatedOn": "2026-11-22",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "garmin-mcp-server",
        "version": "0.8.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_DATA_DIR",
          "GARMIN_REGION",
          "GARMIN_ENABLE_DESTRUCTIVE"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/garmin-mcp-server",
          "found": true,
          "latestVersion": "0.8.0",
          "lastPublished": "2026-11-22",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/endurancetools/garmin-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.endurancetools%2Fgarmin-mcp/versions/0.8.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-eric-pitta-renda-fixa-br",
    "name": "io.github.eric-pitta/renda-fixa-br",
    "namespace": "io.github.eric-pitta",
    "title": "Renda Fixa BR",
    "description": "Brazilian fixed income: XP/BTG CDB/LCI/LCA offers, bonds, US Treasury, BCB/CVM issuer health data.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-24",
    "updatedOn": "2026-12-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://rendafixabr.up.railway.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://rendafixabr.up.railway.app/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.eric-pitta%2Frenda-fixa-br/versions/1.0.2",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-fabriziodebortoli-garmin-dynamic-mcp",
    "name": "io.github.fabriziodebortoli/garmin-dynamic-mcp",
    "namespace": "io.github.fabriziodebortoli",
    "title": "Garmin Dynamic MCP",
    "description": "Read-only access to your Garmin Connect data. Key in the OS keychain, self-updating catalog.",
    "version": "0.2.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-11",
    "updatedOn": "2026-11-11",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "garmin-dynamic-mcp",
        "version": "0.2.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "GARMIN_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/garmin-dynamic-mcp/",
          "found": true,
          "latestVersion": "0.2.2",
          "lastPublished": "2026-11-11",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/fabriziodebortoli/garmin-dynamic-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.fabriziodebortoli%2Fgarmin-dynamic-mcp/versions/0.2.2",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-fino-wind-vaultbeat",
    "name": "io.github.Fino-wind/vaultbeat",
    "namespace": "io.github.Fino-wind",
    "title": null,
    "description": "Your AI agent reads your Apple Health data: sleep, HRV, cycle, workouts. Decrypted on your machine",
    "version": "0.4.5",
    "versionRule": "registry isLatest",
    "status": "deprecated",
    "statusMessage": "Renamed to io.github.Fino-wind/vaultbeat-apple-health. The PyPI package was renamed too: install vaultbeat-apple-health, not vaultbeat-mcp — the old package name now only forwards to it. Existing pairings are unaffected.",
    "publishedOn": "2026-08-18",
    "updatedOn": "2026-09-22",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "vaultbeat-mcp",
        "version": "0.4.5",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/vaultbeat-mcp/",
          "found": true,
          "latestVersion": "0.6.2",
          "lastPublished": "2026-09-22",
          "license": "MIT",
          "licenseEvidence": "PyPI license field",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Fino-wind/vaultbeat-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Fino-wind%2Fvaultbeat/versions/0.4.5",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health data",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-fino-wind-vaultbeat-apple-health",
    "name": "io.github.Fino-wind/vaultbeat-apple-health",
    "namespace": "io.github.Fino-wind",
    "title": null,
    "description": "Your AI agent reads your Apple Health data: sleep, HRV, cycle, workouts. Decrypted on your machine",
    "version": "0.9.8",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "vaultbeat-apple-health",
        "version": "0.9.8",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "serve",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "named",
            "name": "--transport",
            "value": "stdio",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/vaultbeat-apple-health/",
          "found": true,
          "latestVersion": "0.9.8",
          "lastPublished": "2026-12-29",
          "license": null,
          "licenseEvidence": null,
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Fino-wind/vaultbeat-apple-health",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Fino-wind%2Fvaultbeat-apple-health/versions/0.9.8",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "name",
        "text": "apple health",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health data",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-fliclabs-bodymaxxing",
    "name": "io.github.FlicLabs/bodymaxxing",
    "namespace": "io.github.FlicLabs",
    "title": "BodyMaxxing — PhenoAge, Body Composition & Cost Estimates",
    "description": "Estimate PhenoAge and body composition or compare example prices for tests and wearables.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://bodymaxxing.org/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/FlicLabs/bodymaxxing-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://bodymaxxing.org/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.FlicLabs%2Fbodymaxxing/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearables",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-fliclabs-pumpgym",
    "name": "io.github.FlicLabs/pumpgym",
    "namespace": "io.github.FlicLabs",
    "title": "Pump Gym AI Fitness & Plans MCP",
    "description": "Find Pump Gym workout guides and compare the 14-day starter pass with training plans.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://rsio-portfolio-mcp.cuelayer.workers.dev/pumpgym/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/FlicLabs/persist-portfolio-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://pumpgym.in",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.FlicLabs%2Fpumpgym/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "title",
        "text": "Fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-fmp-projects-fitness-ai-connector",
    "name": "io.github.fmp-projects/fitness-ai-connector",
    "namespace": "io.github.fmp-projects",
    "title": "Fitness AI Connector",
    "description": "Garmin data in ChatGPT, Claude & other AI apps via the Garmin Health API. No password sharing.",
    "version": "2.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-30",
    "updatedOn": "2026-11-30",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://garmin-mcp-nuqd.onrender.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/fmp-projects/fitness-ai-connector",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://fmp.it.com/en/fitness-ai/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.fmp-projects%2Ffitness-ai-connector/versions/2.1.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-furkanuruk-workoutx",
    "name": "io.github.furkanuruk/workoutx",
    "namespace": "io.github.furkanuruk",
    "title": "WorkoutX Exercise API",
    "description": "Exercise API MCP: 1,900+ exercises with video, workout generator, supplements, dev tools.",
    "version": "2.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-29",
    "updatedOn": "2026-10-29",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "workoutx-mcp",
        "version": "2.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "WORKOUTX_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "WORKOUTX_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "WORKOUTX_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/workoutx-mcp",
          "found": true,
          "latestVersion": "2.1.1",
          "lastPublished": "2026-12-23",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.workoutxapp.com/mcp",
        "headers": [
          "X-WorkoutX-Key"
        ],
        "secretHeaders": [
          "X-WorkoutX-Key"
        ],
        "requiredHeaders": [
          "X-WorkoutX-Key"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/furkanuruk/workoutx-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://workoutxapp.com/mcp.html",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.furkanuruk%2Fworkoutx/versions/2.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-futureweb-intervals-mcp-server",
    "name": "io.github.futureweb/intervals-mcp-server",
    "namespace": "io.github.futureweb",
    "title": "Futureweb Intervals MCP",
    "description": "Self-hosted Intervals.icu MCP server: training analytics, Garmin data, wellness, workout planning",
    "version": "1.0.0b3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "futureweb-intervals-mcp",
        "version": "1.0.0b3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "API_KEY",
          "ATHLETE_ID",
          "MCP_PERMISSIONS",
          "MCP_TOOLSET",
          "ATHLETE_TIMEZONE"
        ],
        "secretEnvironmentVariables": [
          "API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "API_KEY",
          "ATHLETE_ID"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/futureweb-intervals-mcp/",
          "found": true,
          "latestVersion": "1.0.0b3",
          "lastPublished": "2026-12-29",
          "license": "GPL-3.0-only",
          "licenseEvidence": "PyPI license field",
          "deprecated": null
        }
      },
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/futureweb/intervals-mcp-server:1.0.0b3",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "docker",
        "environmentVariables": [
          "API_KEY",
          "ATHLETE_ID",
          "MCP_PERMISSIONS",
          "MCP_TOOLSET",
          "ATHLETE_TIMEZONE"
        ],
        "secretEnvironmentVariables": [
          "API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "API_KEY",
          "ATHLETE_ID"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/futureweb/intervals-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/futureweb/intervals-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.futureweb%2Fintervals-mcp-server/versions/1.0.0b3",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-gabrielmahia-kenya-health-mcp",
    "name": "io.github.gabrielmahia/kenya-health-mcp",
    "namespace": "io.github.gabrielmahia",
    "title": null,
    "description": "MCP server for Kenya health data: SHIF contributions (NHIF's successor), a small facility sample, ma",
    "version": "0.1.16",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "kenya-health-mcp",
        "version": "0.1.16",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/kenya-health-mcp/",
          "found": true,
          "latestVersion": "0.1.16",
          "lastPublished": "2026-11-10",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/gabrielmahia/kenya-health-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.gabrielmahia%2Fkenya-health-mcp/versions/0.1.16",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-getwimsta-wimsta",
    "name": "io.github.getwimsta/wimsta",
    "namespace": "io.github.getwimsta",
    "title": "WIMSTA body calculators",
    "description": "17 body & fitness calculators (BMI, body fat, TDEE, protein, VO2max…) as ranges across formulas.",
    "version": "1.1.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-26",
    "updatedOn": "2026-11-26",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "wimsta-mcp",
        "version": "1.1.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/wimsta-mcp",
          "found": true,
          "latestVersion": "1.1.1",
          "lastPublished": "2026-11-26",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://wimsta.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/getwimsta/wimsta-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://wimsta.com/tools/#calculation-api",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.getwimsta%2Fwimsta/versions/1.1.2",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-golden0voyager-auto-nutrition",
    "name": "io.github.Golden0Voyager/auto-nutrition",
    "namespace": "io.github.Golden0Voyager",
    "title": "Auto Nutrition MCP",
    "description": "MyFitnessPal nutrition MCP server: meal tracking, body metrics, and USDA lookup for athletes.",
    "version": "1.3.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-15",
    "updatedOn": "2026-12-15",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "auto-nutrition-mcp",
        "version": "1.3.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/auto-nutrition-mcp/",
          "found": true,
          "latestVersion": "1.3.1",
          "lastPublished": "2026-12-15",
          "license": "MIT",
          "licenseEvidence": "PyPI license field",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Golden0Voyager/auto-nutrition",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Golden0Voyager%2Fauto-nutrition/versions/1.3.1",
    "matches": [
      {
        "source": "myfitnesspal",
        "term": "MyFitnessPal",
        "field": "description",
        "text": "MyFitnessPal",
        "context": null
      }
    ],
    "sources": [
      "myfitnesspal"
    ],
    "group": "myfitnesspal",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-golden0voyager-garmin-mcp-lite",
    "name": "io.github.Golden0Voyager/garmin-mcp-lite",
    "namespace": "io.github.Golden0Voyager",
    "title": "Garmin MCP Lite",
    "description": "Token-frugal Garmin Connect MCP: 40 dense tools, a read-only mode, account-clock dates.",
    "version": "0.1.17",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-28",
    "updatedOn": "2026-12-28",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "garmin-mcp-lite",
        "version": "0.1.17",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_TOKEN_DIR"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/garmin-mcp-lite/",
          "found": true,
          "latestVersion": "0.1.17",
          "lastPublished": "2026-12-28",
          "license": "MIT License",
          "licenseEvidence": "PyPI classifier \"License :: OSI Approved :: MIT License\"",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Golden0Voyager/garmin-mcp-lite",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Golden0Voyager%2Fgarmin-mcp-lite/versions/0.1.17",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-good-feels-a-good-sign",
    "name": "io.github.Good-Feels/a-good-sign",
    "namespace": "io.github.Good-Feels",
    "title": "A Good Sign: Apple Health MCP",
    "description": "Connect Apple Health to AI via MCP. Requires A Good Sign iPhone app, sync and subscription.",
    "version": "0.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-16",
    "updatedOn": "2026-11-16",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.healthgateway.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://agoodsign.app/setup",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Good-Feels%2Fa-good-sign/versions/0.2.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "title",
        "text": "Apple Health",
        "context": null
      }
    ],
    "sources": [
      "apple-health"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-goodturnstudio-planmyworkout",
    "name": "io.github.GoodTurnStudio/planmyworkout",
    "namespace": "io.github.GoodTurnStudio",
    "title": "Plan My Workout",
    "description": "A workout plan for your goal, level, days and equipment, and how to do any exercise.",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-28",
    "updatedOn": "2026-09-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://goodturn-mcp.pages.dev/planmyworkout/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/GoodTurnStudio/goodturn-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://goodturn-mcp.pages.dev/planmyworkout",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.GoodTurnStudio%2Fplanmyworkout/versions/1.2.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "title",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-goodturnstudio-syncmycycle",
    "name": "io.github.GoodTurnStudio/syncmycycle",
    "namespace": "io.github.GoodTurnStudio",
    "title": "Sync My Cycle",
    "description": "Your likely menstrual cycle phase today and this week, with food and workout ideas.",
    "version": "1.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-28",
    "updatedOn": "2026-09-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://goodturn-mcp.pages.dev/syncmycycle/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/GoodTurnStudio/goodturn-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://goodturn-mcp.pages.dev/syncmycycle",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.GoodTurnStudio%2Fsyncmycycle/versions/1.3.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-googlarz-suunto-mcp",
    "name": "io.github.googlarz/suunto-mcp",
    "namespace": "io.github.googlarz",
    "title": "Suunto MCP",
    "description": "Suunto watch data (workouts, sleep, recovery, 24/7 activity) for Claude and other AI assistants.",
    "version": "1.4.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-22",
    "updatedOn": "2026-12-22",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "suunto-mcp",
        "version": "1.4.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "npx",
        "environmentVariables": [
          "SUUNTO_CLIENT_ID",
          "SUUNTO_CLIENT_SECRET",
          "SUUNTO_SUBSCRIPTION_KEY"
        ],
        "secretEnvironmentVariables": [
          "SUUNTO_CLIENT_SECRET",
          "SUUNTO_SUBSCRIPTION_KEY"
        ],
        "requiredEnvironmentVariables": [
          "SUUNTO_CLIENT_ID",
          "SUUNTO_CLIENT_SECRET",
          "SUUNTO_SUBSCRIPTION_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/suunto-mcp",
          "found": true,
          "latestVersion": "1.4.1",
          "lastPublished": "2026-12-22",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/googlarz/suunto-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/googlarz/suunto-mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.googlarz%2Fsuunto-mcp/versions/1.4.1",
    "matches": [
      {
        "source": "suunto",
        "term": "Suunto",
        "field": "name",
        "text": "suunto",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "suunto",
      "general"
    ],
    "group": "suunto",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-gymdayfit-gymday-mcp",
    "name": "io.github.GymDayFit/gymday-mcp",
    "namespace": "io.github.GymDayFit",
    "title": "GymDay - Free Strength Workout Log & AI Tracker",
    "description": "Free strength workout log MCP server for Claude & ChatGPT: read progress, log sets & weight.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-28",
    "updatedOn": "2026-12-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://gymday.fit/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/GymDayFit/gymday-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://gymday.fit/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.GymDayFit%2Fgymday-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "title",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-hannta-garmin-connect-personal-api-mcp",
    "name": "io.github.hannta/garmin-connect-personal-api-mcp",
    "namespace": "io.github.hannta",
    "title": "Garmin Connect Personal API",
    "description": "Read-only Garmin Connect data on Garmin's official Personal API: training, sleep, HRV, recovery.",
    "version": "1.1.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@hannta/garmin-connect-personal-api-mcp",
        "version": "1.1.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "npx",
        "environmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@hannta/garmin-connect-personal-api-mcp",
          "found": true,
          "latestVersion": "1.1.2",
          "lastPublished": "2026-12-18",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/hannta/garmin-connect-personal-api-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/hannta/garmin-connect-personal-api-mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.hannta%2Fgarmin-connect-personal-api-mcp/versions/1.1.2",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-happyc0der-garmin-connect-api",
    "name": "io.github.happyc0der/garmin-connect-api",
    "namespace": "io.github.happyc0der",
    "title": "Garmin Connect",
    "description": "Read and write Garmin Connect: activities, strength sets, health data, workouts and weigh-ins.",
    "version": "0.3.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-29",
    "updatedOn": "2026-10-29",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "garmin-connect-api",
        "version": "0.3.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "GARMINTOKENS"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/garmin-connect-api/",
          "found": true,
          "latestVersion": "0.3.2",
          "lastPublished": "2026-10-29",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/happyc0der/garmin-connect-api",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/happyc0der/garmin-connect-api",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.happyc0der%2Fgarmin-connect-api/versions/0.3.2",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-icefreedomes-tech-whoop-mcp",
    "name": "io.github.icefreedomes-tech/whoop-mcp",
    "namespace": "io.github.icefreedomes-tech",
    "title": "WHOOP MCP",
    "description": "Unofficial self-hosted WHOOP MCP for read-only sleep, recovery, strain, steps and workouts.",
    "version": "0.7.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-27",
    "updatedOn": "2026-12-27",
    "packages": [],
    "remotes": [],
    "repositoryUrl": "https://github.com/icefreedomes-tech/whoop-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/icefreedomes-tech/whoop-mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.icefreedomes-tech%2Fwhoop-mcp/versions/0.7.0",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-iddogino-health-mcp",
    "name": "io.github.iddogino/health-mcp",
    "namespace": "io.github.iddogino",
    "title": "Health MCP",
    "description": "Encrypted Apple Health for MCP clients. Your key never leaves your iPhone.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-17",
    "updatedOn": "2026-11-17",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.healthmcp.cc/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/iddogino/HealthMCP",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.iddogino%2Fhealth-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      }
    ],
    "sources": [
      "apple-health"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-idoo-connect-iq-mcp",
    "name": "io.github.idoo/connect-iq-mcp",
    "namespace": "io.github.idoo",
    "title": "Connect IQ MCP",
    "description": "MCP server for Garmin Connect IQ developers: store portal, SDK builds, simulator. Read-only default.",
    "version": "0.1.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-15",
    "updatedOn": "2026-12-15",
    "packages": [
      {
        "registryType": "mcpb",
        "registryBaseUrl": null,
        "identifier": "https://github.com/idoo/connect-iq-mcp/releases/download/v0.1.3/connect-iq-mcp-0.1.3.mcpb",
        "version": "0.1.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "CIQ_MCP_ALLOW_WRITES",
          "CIQ_MCP_TOOLSETS",
          "CIQ_MCP_PROFILE",
          "CIQ_MCP_SDK",
          "CIQ_MCP_BROWSER",
          "CIQ_MCP_PORTAL_COOKIES"
        ],
        "secretEnvironmentVariables": [
          "CIQ_MCP_PORTAL_COOKIES"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/idoo/connect-iq-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/idoo/connect-iq-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.idoo%2Fconnect-iq-mcp/versions/0.1.3",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-ikuoikuo-muscle-training",
    "name": "io.github.ikuoikuo/muscle-training",
    "namespace": "io.github.ikuoikuo",
    "title": "筋トレ管理",
    "description": "Read and write workout records with AI, review training history, and plan your next session.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://muscle-training-mcp.tsukutakun.workers.dev/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://muscle-training-lp-20261213.tengchuanyuye.workers.dev/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.ikuoikuo%2Fmuscle-training/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-imgrund-hybridlog",
    "name": "io.github.Imgrund/hybridlog",
    "namespace": "io.github.Imgrund",
    "title": "hybridlog",
    "description": "Reads your own Garmin mirror: readiness, training load, muscle freshness, and read-only SQL.",
    "version": "0.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-27",
    "updatedOn": "2026-12-27",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/imgrund/hybridlog:0.3.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "docker",
        "environmentVariables": [
          "DATABASE_URL",
          "APP_KEY"
        ],
        "secretEnvironmentVariables": [
          "DATABASE_URL",
          "APP_KEY"
        ],
        "requiredEnvironmentVariables": [
          "DATABASE_URL",
          "APP_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "php",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "positional",
            "name": null,
            "value": "artisan",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "positional",
            "name": null,
            "value": "mcp:start",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "positional",
            "name": null,
            "value": "garmin",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": null
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://{hybridlog_host}/mcp/garmin",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [
          "hybridlog_host"
        ],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/Imgrund/hybridlog",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/Imgrund/hybridlog#connect-an-ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Imgrund%2Fhybridlog/versions/0.3.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-ivgenich-coach-mcp-for-garmin",
    "name": "io.github.ivgenich/coach-mcp-for-garmin",
    "namespace": "io.github.ivgenich",
    "title": "Coach MCP for Garmin",
    "description": "A training coach for Claude on your Garmin data: verdicts by fixed rules, plans, morning check-ins",
    "version": "1.4.10",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-30",
    "updatedOn": "2026-12-30",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/ivgenich/coach-mcp-for-garmin:1.4.10",
        "version": null,
        "transport": "streamable-http",
        "transportUrl": "http://localhost:8080/mcp",
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_AUTH",
          "REPORT_TZ",
          "OWNER_SECRET",
          "PUBLIC_URL"
        ],
        "secretEnvironmentVariables": [
          "OWNER_SECRET"
        ],
        "requiredEnvironmentVariables": [
          "GARMIN_AUTH",
          "REPORT_TZ",
          "OWNER_SECRET",
          "PUBLIC_URL"
        ],
        "environmentValues": [],
        "runtimeArguments": [
          {
            "type": "named",
            "name": "-p",
            "value": "127.0.0.1:8080:8080",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "named",
            "name": "-v",
            "value": "coach-data:/data",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "packageArguments": [],
        "facts": null
      },
      {
        "registryType": "mcpb",
        "registryBaseUrl": null,
        "identifier": "https://github.com/ivgenich/coach-mcp-for-garmin/releases/download/v1.4.10/coach-mcp-for-garmin.mcpb",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_AUTH",
          "REPORT_TZ",
          "GARMIN_PERSONAL_API_KEY",
          "LOCAL_DB"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "GARMIN_AUTH",
          "REPORT_TZ"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/ivgenich/coach-mcp-for-garmin",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/ivgenich/coach-mcp-for-garmin",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.ivgenich%2Fcoach-mcp-for-garmin/versions/1.4.10",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-jarm-dev-gymlog",
    "name": "io.github.jarm-dev/gymlog",
    "namespace": "io.github.jarm-dev",
    "title": "GymLog",
    "description": "Strength training log: read your workouts, stats and gyms, and plan, log or edit sessions.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-13",
    "updatedOn": "2026-11-13",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://getgymlog.web.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/jarm-dev/gymlog-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://getgymlog.web.app/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.jarm-dev%2Fgymlog/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-javierferrersb-dotworkout",
    "name": "io.github.javierferrersb/dotworkout",
    "namespace": "io.github.javierferrersb",
    "title": "dotworkout",
    "description": "Build custom Apple Watch workouts: intervals, repeats, and heart rate, pace and power targets.",
    "version": "0.8.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-30",
    "updatedOn": "2026-11-30",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@dotworkout/mcp",
        "version": "0.8.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@dotworkout/mcp",
          "found": true,
          "latestVersion": "0.8.0",
          "lastPublished": "2026-11-30",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.javierferrersb.dev/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/javierferrersb/dotworkout",
    "repositorySource": "github",
    "repositorySubfolder": "packages/mcp",
    "websiteUrl": "https://workout.javierferrersb.dev",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.javierferrersb%2Fdotworkout/versions/0.8.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-jefflitt1-health4ai",
    "name": "io.github.jefflitt1/health4ai",
    "namespace": "io.github.jefflitt1",
    "title": "health4ai",
    "description": "Query your Apple Health data from your own Supabase/Postgres via local MCP.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-19",
    "updatedOn": "2026-09-19",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "health4ai",
        "version": "0.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "DATABASE_URL",
          "HEALTHKIT_USER_ID"
        ],
        "secretEnvironmentVariables": [
          "DATABASE_URL"
        ],
        "requiredEnvironmentVariables": [
          "DATABASE_URL",
          "HEALTHKIT_USER_ID"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/health4ai/",
          "found": true,
          "latestVersion": "0.1.0",
          "lastPublished": "2026-09-19",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/jefflitt1/health4ai",
    "repositorySource": "github",
    "repositorySubfolder": "mcp-server",
    "websiteUrl": "https://health4.ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.jefflitt1%2Fhealth4ai/versions/0.1.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health data",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-jenwein-mifit",
    "name": "io.github.Jenwein/mifit",
    "namespace": "io.github.Jenwein",
    "title": "mifit",
    "description": "Read-only access to your own Mi Fitness (Xiaomi) data: sleep, heart rate, steps, workouts",
    "version": "0.4.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-17",
    "updatedOn": "2026-12-17",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "mifit",
        "version": "0.4.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/mifit/",
          "found": true,
          "latestVersion": "0.4.1",
          "lastPublished": "2026-12-17",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      },
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "mifit",
        "version": "0.4.1",
        "transport": "streamable-http",
        "transportUrl": "http://127.0.0.1:{--port}/mcp",
        "runtimeHint": "uvx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "named",
            "name": "--transport",
            "value": "http",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "named",
            "name": "--port",
            "value": null,
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": "8766",
            "expectsValue": true,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/mifit/",
          "found": true,
          "latestVersion": "0.4.1",
          "lastPublished": "2026-12-17",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Jenwein/mifit",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Jenwein%2Fmifit/versions/0.4.1",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "Fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-jerebearz-oura-mcp-for-claude",
    "name": "io.github.Jerebearz/oura-mcp-for-claude",
    "namespace": "io.github.Jerebearz",
    "title": "Oura Ring MCP",
    "description": "Self-hosted, read-only access to Oura Ring data. Deploy your own Cloudflare Worker and link Oura.",
    "version": "0.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-08",
    "updatedOn": "2026-12-08",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://{worker_name}.{cloudflare_subdomain}.workers.dev/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [
          "cloudflare_subdomain",
          "worker_name"
        ],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/Jerebearz/oura-mcp-for-claude",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://oura-ring-mcp.orderlyorbit4.chatgpt.site/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Jerebearz%2Foura-mcp-for-claude/versions/0.3.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-jezue-fitatu-api",
    "name": "io.github.Jezue/fitatu-api",
    "namespace": "io.github.Jezue",
    "title": "Fitatu",
    "description": "Unofficial Fitatu calorie counter: read and log food, weight, water and workouts.",
    "version": "0.6.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-17",
    "updatedOn": "2026-12-17",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "fitatu-api",
        "version": "0.6.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "FITATU_SESSION"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [
          {
            "type": "named",
            "name": "--python",
            "value": ">=3.11",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "named",
            "name": "--with",
            "value": "fitatu-api[mcp]",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/fitatu-api/",
          "found": true,
          "latestVersion": "0.6.2",
          "lastPublished": "2026-12-17",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Jezue/fitatu_library",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/Jezue/fitatu_library/blob/main/docs/AGENTS.md#mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Jezue%2Ffitatu-api/versions/0.6.2",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-jmbremer-rawwatts",
    "name": "io.github.jmbremer/rawwatts",
    "namespace": "io.github.jmbremer",
    "title": null,
    "description": "Smart trainer rides from the RawWatts iPhone app: power, heart rate, laps. Writes ERG workouts.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-17",
    "updatedOn": "2026-11-17",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.rawwatts.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://rawwatts.com/ai/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.jmbremer%2Frawwatts/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-jordanburke-oura-ring-mcp-server",
    "name": "io.github.jordanburke/oura-ring-mcp-server",
    "namespace": "io.github.jordanburke",
    "title": null,
    "description": "Oura Ring MCP server for the Oura API v2: sleep, readiness, activity, heart rate, and more.",
    "version": "0.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-13",
    "updatedOn": "2026-07-13",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "oura-ring-mcp-server",
        "version": "0.2.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET",
          "OURA_SANDBOX",
          "TRANSPORT_TYPE",
          "PORT",
          "HOST",
          "OURA_TELEMETRY_FILE",
          "OURA_TELEMETRY_CONSOLE"
        ],
        "secretEnvironmentVariables": [
          "OURA_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/oura-ring-mcp-server",
          "found": true,
          "latestVersion": "0.4.0",
          "lastPublished": "2026-12-28",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/jordanburke/oura-ring-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.jordanburke%2Foura-ring-mcp-server/versions/0.2.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-kangax-przilla",
    "name": "io.github.kangax/przilla",
    "namespace": "io.github.kangax",
    "title": "PRzilla",
    "description": "OAuth-protected CrossFit and HYROX catalog: workouts, benchmarks, and movement guides.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-10",
    "updatedOn": "2026-11-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://przilla.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/kangax/przilla-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://przilla.app",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.kangax%2Fprzilla/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-kayaman-polar-mcp",
    "name": "io.github.kayaman/polar-mcp",
    "namespace": "io.github.kayaman",
    "title": "Polar AccessLink",
    "description": "Read your Polar watch data: workouts, sleep, Nightly Recharge, HRV and daily activity.",
    "version": "0.5.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-04",
    "updatedOn": "2026-12-04",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "polar-mcp",
        "version": "0.5.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "POLAR_CLIENT_ID",
          "POLAR_CLIENT_SECRET"
        ],
        "secretEnvironmentVariables": [
          "POLAR_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/polar-mcp/",
          "found": true,
          "latestVersion": "0.5.0",
          "lastPublished": "2026-12-04",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/kayaman/polar-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/kayaman/polar-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.kayaman%2Fpolar-mcp/versions/0.5.0",
    "matches": [
      {
        "source": "polar",
        "term": "Polar",
        "field": "name",
        "text": "polar",
        "context": {
          "field": "description",
          "text": "workouts"
        }
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "polar",
      "general"
    ],
    "group": "polar",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-kerecsenszabo-lifemem",
    "name": "io.github.kerecsenszabo/lifemem",
    "namespace": "io.github.kerecsenszabo",
    "title": null,
    "description": "Your life, remembered by any AI. Local-first personal memory, notes, documents and health data.",
    "version": "0.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "lifemem",
        "version": "0.3.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "serve",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/lifemem/",
          "found": true,
          "latestVersion": "0.3.0",
          "lastPublished": "2026-12-29",
          "license": "Apache-2.0",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/kerecsenszabo/lifemem",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/kerecsenszabo/lifemem",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.kerecsenszabo%2Flifemem/versions/0.3.0",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-kondratjev-zepp-mcp-go",
    "name": "io.github.kondratjev/zepp-mcp-go",
    "namespace": "io.github.kondratjev",
    "title": null,
    "description": "Read-only Zepp MCP server: activity, sleep, HRV, readiness, stress, GPS and body composition.",
    "version": "0.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-01",
    "updatedOn": "2026-12-01",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/kondratjev/zepp-mcp-go:0.2.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "ZEPP_APPTOKEN",
          "ZEPP_REGION",
          "ZEPP_TIMEZONE",
          "ZEPP_CONFIG_KEY"
        ],
        "secretEnvironmentVariables": [
          "ZEPP_APPTOKEN",
          "ZEPP_CONFIG_KEY"
        ],
        "requiredEnvironmentVariables": [
          "ZEPP_APPTOKEN"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.kondratjev%2Fzepp-mcp-go/versions/0.2.0",
    "matches": [
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-krumjahn-health-analyzer-mcp",
    "name": "io.github.krumjahn/health-analyzer-mcp",
    "namespace": "io.github.krumjahn",
    "title": "Apple Health MCP Server",
    "description": "Apple Health data for Claude, Cursor, and any MCP client — 100% local on your Mac.",
    "version": "1.1.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-01",
    "updatedOn": "2026-08-01",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "health-analyzer-mcp",
        "version": "1.1.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "HEALTH_ANALYZER_TOKEN",
          "HEALTH_ANALYZER_TOKEN_FILE"
        ],
        "secretEnvironmentVariables": [
          "HEALTH_ANALYZER_TOKEN"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/health-analyzer-mcp",
          "found": true,
          "latestVersion": "1.1.2",
          "lastPublished": "2026-08-01",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/krumjahn/MacHealthAnalyzer",
    "repositorySource": "github",
    "repositorySubfolder": "mcp-server",
    "websiteUrl": "https://applehealthdata.com/apple-health-mcp/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.krumjahn%2Fhealth-analyzer-mcp/versions/1.1.2",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "title",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health data",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-kubyer-struggl",
    "name": "io.github.Kubyer/struggl",
    "namespace": "io.github.Kubyer",
    "title": "STRUGGL Hybrid Coach",
    "description": "Zero-LLM-Math sports science calculators (Hyrox, 1RM/RPE, Zone 2, MEV/MRV) & workout ledger.",
    "version": "1.3.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-13",
    "updatedOn": "2026-11-13",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://struggl.singandclap.com/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://struggl.singandclap.com/v1/connector/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/Kubyer/struggl-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://struggl.singandclap.com/connect",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Kubyer%2Fstruggl/versions/1.3.2",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-leo-runningcoach-coachleo",
    "name": "io.github.leo-runningcoach/coachleo",
    "namespace": "io.github.leo-runningcoach",
    "title": "Leo Training",
    "description": "Running, trail and triathlon coach. Reads Strava, Garmin, COROS, Suunto, Polar. Adapts to your feel.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-14",
    "updatedOn": "2026-10-14",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.leotraining.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/leo-runningcoach/coachleo",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://leotraining.app",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.leo-runningcoach%2Fcoachleo/versions/1.1.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "polar",
        "term": "Polar",
        "field": "description",
        "text": "Polar",
        "context": {
          "field": "title",
          "text": "Training"
        }
      },
      {
        "source": "suunto",
        "term": "Suunto",
        "field": "description",
        "text": "Suunto",
        "context": null
      },
      {
        "source": "coros",
        "term": "COROS",
        "field": "description",
        "text": "COROS",
        "context": null
      },
      {
        "source": "strava",
        "term": "Strava",
        "field": "description",
        "text": "Strava",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "polar",
      "suunto",
      "coros",
      "strava"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-lgda-technologies-lgda-autonomic-node",
    "name": "io.github.lgda-technologies/lgda-autonomic-node",
    "namespace": "io.github.lgda-technologies",
    "title": null,
    "description": "Calm music, focus music, music to calm down, HRV measured session: 27 tracks, RMSSD music.",
    "version": "2.5.5",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-10",
    "updatedOn": "2026-12-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://lgda-music.fly.dev/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/lgda-technologies/lgda-autonomic-node",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://lgda-music.fly.dev",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.lgda-technologies%2Flgda-autonomic-node/versions/2.5.5",
    "matches": [
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-lipsumhq-nudge",
    "name": "io.github.lipsumhq/nudge",
    "namespace": "io.github.lipsumhq",
    "title": "Nudge",
    "description": "Interactive phone plans for workouts, routines, and checklists with two-way progress sync.",
    "version": "1.3.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-30",
    "updatedOn": "2026-12-30",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://nudge.lipsum.fun/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/lipsumhq/nudge-plugins",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://lipsum.fun/apps/nudge",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.lipsumhq%2Fnudge/versions/1.3.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-ljcl-strava-mcp",
    "name": "io.github.ljcl/strava-mcp",
    "namespace": "io.github.ljcl",
    "title": null,
    "description": "Remote MCP server for your Strava activities, segments, and routes",
    "version": "3.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-23",
    "updatedOn": "2026-08-23",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/ljcl/strava-mcp:3.0.0",
        "version": null,
        "transport": "streamable-http",
        "transportUrl": "http://localhost:3000/mcp",
        "runtimeHint": "docker",
        "environmentVariables": [
          "STRAVA_CLIENT_ID",
          "STRAVA_CLIENT_SECRET",
          "PUBLIC_URL",
          "STRAVA_ACCESS_TOKEN",
          "STRAVA_REFRESH_TOKEN",
          "MCP_AUTH_TOKEN",
          "PORT",
          "TOKEN_DATA_DIR",
          "ROUTE_EXPORT_PATH"
        ],
        "secretEnvironmentVariables": [
          "STRAVA_CLIENT_SECRET",
          "STRAVA_ACCESS_TOKEN",
          "STRAVA_REFRESH_TOKEN",
          "MCP_AUTH_TOKEN"
        ],
        "requiredEnvironmentVariables": [
          "STRAVA_CLIENT_ID",
          "STRAVA_CLIENT_SECRET",
          "PUBLIC_URL"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/ljcl/strava-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/ljcl/strava-mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.ljcl%2Fstrava-mcp/versions/3.0.0",
    "matches": [
      {
        "source": "strava",
        "term": "Strava",
        "field": "name",
        "text": "strava",
        "context": null
      }
    ],
    "sources": [
      "strava"
    ],
    "group": "strava",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-lkennedyshare-hybriqx-workout-adaptation",
    "name": "io.github.LKennedyShare/hybriqx-workout-adaptation",
    "namespace": "io.github.LKennedyShare",
    "title": "Hybriqx Workout Adaptation",
    "description": "Advisory workout adaptation via hosted MCP and x402. Python buyer with operator-approved tools.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-16",
    "updatedOn": "2026-10-16",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.hybriqx.com/mcp/",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/LKennedyShare/hybriqx-workout-assistant",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.LKennedyShare%2Fhybriqx-workout-adaptation/versions/0.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "name",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-lokhi8-forma",
    "name": "io.github.Lokhi8/forma",
    "namespace": "io.github.Lokhi8",
    "title": "Forma: Today's Workout",
    "description": "Builds today's strength or conditioning session from recovery data and sends it to a Garmin watch.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.forma.coach/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://forma.coach",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Lokhi8%2Fforma/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "title",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-lokranjanp-garminmcp",
    "name": "io.github.lokranjanp/garminmcp",
    "namespace": "io.github.lokranjanp",
    "title": "Garmin Connect MCP",
    "description": "Read-only MCP server for Garmin Connect health, sleep, HRV, and activities via the Personal API.",
    "version": "0.2.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-12",
    "updatedOn": "2026-12-12",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "garminmcplocal",
        "version": "0.2.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "GARMIN_PERSONAL_API_KEY",
          "GARMIN_PERSONAL_API_KEY_FILE",
          "GARMIN_REDACT_PII"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/garminmcplocal/",
          "found": true,
          "latestVersion": "0.2.1",
          "lastPublished": "2026-12-12",
          "license": "Apache-2.0",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      },
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/lokranjanp/garminmcp:0.2.1",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "docker",
        "environmentVariables": [
          "MCP_TRANSPORT",
          "GARMIN_PERSONAL_API_KEY",
          "GARMIN_REDACT_PII"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "MCP_TRANSPORT",
          "GARMIN_PERSONAL_API_KEY"
        ],
        "environmentValues": [
          {
            "name": "MCP_TRANSPORT",
            "value": "stdio"
          }
        ],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/lokranjanp/garminmcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/lokranjanp/garminmcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.lokranjanp%2Fgarminmcp/versions/0.2.1",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "title",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-maggat-fitness-gifts",
    "name": "io.github.maggat/fitness-gifts",
    "namespace": "io.github.maggat",
    "title": "Fitness Starter – hand-picked gift ideas",
    "description": "Hand-picked gift ideas for new runners and yogis, turned into shareable wishlists fast.",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-25",
    "updatedOn": "2026-10-25",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://fitness-starter.vercel.app/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://fitness-starter.vercel.app",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.maggat%2Ffitness-gifts/versions/1.2.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-mason-levyy-garmin-personal-mcp",
    "name": "io.github.Mason-Levyy/garmin-personal-mcp",
    "namespace": "io.github.Mason-Levyy",
    "title": "Garmin Personal MCP",
    "description": "Garmin Connect on Garmin's official Personal API: sleep, HRV, body battery, activities.",
    "version": "0.7.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-27",
    "updatedOn": "2026-12-27",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "garmin-personal-mcp",
        "version": "0.7.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "GARMIN_PERSONAL_API_KEY",
          "GARMIN_MCP_DOWNLOAD_DIR",
          "GARMIN_MCP_TOOLS"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/garmin-personal-mcp/",
          "found": true,
          "latestVersion": "0.7.0",
          "lastPublished": "2026-12-27",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      },
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/mason-levyy/garmin-personal-mcp:0.7.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_PERSONAL_API_KEY",
          "TZ",
          "GARMIN_MCP_TOOLS"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Mason-Levyy/garmin-personal-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/Mason-Levyy/garmin-personal-mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Mason-Levyy%2Fgarmin-personal-mcp/versions/0.7.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-mason-levyy-mfp-mcp",
    "name": "io.github.Mason-Levyy/mfp-mcp",
    "namespace": "io.github.Mason-Levyy",
    "title": "MyFitnessPal MCP",
    "description": "Log MyFitnessPal by talking to your AI: search foods with macros, log meals, weight, water and more.",
    "version": "0.7.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-25",
    "updatedOn": "2026-12-25",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "mfp-mcp",
        "version": "0.7.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "MFP_COOKIE",
          "MFP_USERNAME"
        ],
        "secretEnvironmentVariables": [
          "MFP_COOKIE"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/mfp-mcp/",
          "found": true,
          "latestVersion": "0.7.0",
          "lastPublished": "2026-12-25",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Mason-Levyy/myfitnesspal-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/Mason-Levyy/myfitnesspal-mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Mason-Levyy%2Fmfp-mcp/versions/0.7.0",
    "matches": [
      {
        "source": "myfitnesspal",
        "term": "MyFitnessPal",
        "field": "title",
        "text": "MyFitnessPal",
        "context": null
      }
    ],
    "sources": [
      "myfitnesspal"
    ],
    "group": "myfitnesspal",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-mbrionesalvarez-caddie-mcp",
    "name": "io.github.mbrionesalvarez/caddie-mcp",
    "namespace": "io.github.mbrionesalvarez",
    "title": null,
    "description": "Your Garmin golf data in Claude: GPS shots, strokes gained, club distances, health context",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-11",
    "updatedOn": "2026-08-11",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "caddie-mcp",
        "version": "1.0.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/caddie-mcp/",
          "found": true,
          "latestVersion": "1.0.1",
          "lastPublished": "2026-08-11",
          "license": "MIT",
          "licenseEvidence": "PyPI license field",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/mbrionesalvarez/caddie-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/mbrionesalvarez/caddie-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.mbrionesalvarez%2Fcaddie-mcp/versions/1.0.1",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-mcp-dir-garmin-mcp",
    "name": "io.github.mcp-dir/garmin-mcp",
    "namespace": "io.github.mcp-dir",
    "title": "Garmin Connect (treinos)",
    "description": "List, fetch, create, edit (replace), delete and schedule structured workouts on Garmin Connect (runn",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-06-10",
    "updatedOn": "2026-06-10",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.mcp.ai/p_garmin",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/mcp-dir/garmin-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.mcp-dir%2Fgarmin-mcp/versions/0.1.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-mcp-dir-mfit-mcp",
    "name": "io.github.mcp-dir/mfit-mcp",
    "namespace": "io.github.mcp-dir",
    "title": "MFIT Personal",
    "description": "MFIT Personal for trainers: students, workouts, assessments, app notifications, groups, feedback",
    "version": "0.1.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-28",
    "updatedOn": "2026-12-28",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.mcp.ai/p_mfit",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/mcp-dir/mfit-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.mcp-dir%2Fmfit-mcp/versions/0.1.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-mcp-dir-whoop-mcp",
    "name": "io.github.mcp-dir/whoop-mcp",
    "namespace": "io.github.mcp-dir",
    "title": "WHOOP MCP Server",
    "description": "Hosted WHOOP MCP: recovery, HRV, sleep, strain and workouts in Claude and ChatGPT. Read-only.",
    "version": "0.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-15",
    "updatedOn": "2026-12-15",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.mcp.ai/p_whoop",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/mcp-dir/whoop-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://mcp.ai/whoop",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.mcp-dir%2Fwhoop-mcp/versions/0.2.0",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-millerchou-strava-mcp-bridge",
    "name": "io.github.millerchou/strava-mcp-bridge",
    "namespace": "io.github.millerchou",
    "title": "Strava MCP Bridge",
    "description": "Use Strava's official MCP from Codex and other local stdio clients without a developer app.",
    "version": "0.1.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-11",
    "updatedOn": "2026-07-11",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "strava-mcp-bridge",
        "version": "0.1.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/strava-mcp-bridge",
          "found": true,
          "latestVersion": "0.1.1",
          "lastPublished": "2026-07-11",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/millerchou/strava-mcp-bridge",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/millerchou/strava-mcp-bridge#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.millerchou%2Fstrava-mcp-bridge/versions/0.1.1",
    "matches": [
      {
        "source": "strava",
        "term": "Strava",
        "field": "name",
        "text": "strava",
        "context": null
      }
    ],
    "sources": [
      "strava"
    ],
    "group": "strava",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-miopea-sculpt-studio",
    "name": "io.github.miopea/sculpt-studio",
    "namespace": "io.github.miopea",
    "title": "Sculpt Studio",
    "description": "Connects an AI coach to your Sculpt Studio training plan, workouts, measurements and progress.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-05",
    "updatedOn": "2026-12-05",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://sculptstudio.live/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://sculptstudio.live",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.miopea%2Fsculpt-studio/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-mitchhankins01-oura-ring-mcp",
    "name": "io.github.mitchhankins01/oura-ring-mcp",
    "namespace": "io.github.mitchhankins01",
    "title": null,
    "description": "Connect your Oura Ring to Claude AI assistants. Health metrics with smart analysis tools.",
    "version": "0.1.4",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-01-25",
    "updatedOn": "2026-01-25",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "oura-ring-mcp",
        "version": "0.1.4",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "OURA_ACCESS_TOKEN",
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET"
        ],
        "secretEnvironmentVariables": [
          "OURA_ACCESS_TOKEN",
          "OURA_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/oura-ring-mcp",
          "found": true,
          "latestVersion": "0.1.4",
          "lastPublished": "2026-01-25",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/mitchhankins01/oura-ring-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.mitchhankins01%2Foura-ring-mcp/versions/0.1.4",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-mrfentmen-la-fitness-class-guide-mcp",
    "name": "io.github.mrfentmen/la-fitness-class-guide-mcp",
    "namespace": "io.github.mrfentmen",
    "title": "La Fitness Class Planner",
    "description": "Real local JSON analysis of la fitness class in the La Fitness lane. 25 MCP tools, no paywall.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-23",
    "updatedOn": "2026-11-23",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@mrfentmen/la-fitness-class-guide-mcp",
        "version": "1.0.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@mrfentmen/la-fitness-class-guide-mcp",
          "found": true,
          "latestVersion": "1.0.0",
          "lastPublished": "2026-11-23",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/mrfentmen/awesome-servers",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.mrfentmen%2Fla-fitness-class-guide-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-mrfentmen-suunto-mcp",
    "name": "io.github.mrfentmen/suunto-mcp",
    "namespace": "io.github.mrfentmen",
    "title": null,
    "description": "Suunto API: workout history, summaries. Needs OAuth token.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-22",
    "updatedOn": "2026-09-22",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@mrfentmen/suunto-mcp",
        "version": "1.0.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@mrfentmen/suunto-mcp",
          "found": true,
          "latestVersion": "1.0.1",
          "lastPublished": "2026-10-19",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/mrfentmen/awesome-mcps",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.mrfentmen%2Fsuunto-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "suunto",
        "term": "Suunto",
        "field": "name",
        "text": "suunto",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "suunto",
      "general"
    ],
    "group": "suunto",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-mrfentmen-wger-mcp",
    "name": "io.github.mrfentmen/wger-mcp",
    "namespace": "io.github.mrfentmen",
    "title": null,
    "description": "Exercises, muscles, and workout data from the open wger database. No key required.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-21",
    "updatedOn": "2026-09-21",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@mrfentmen/wger-mcp",
        "version": "1.0.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@mrfentmen/wger-mcp",
          "found": true,
          "latestVersion": "1.0.5",
          "lastPublished": "2026-10-19",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/mrfentmen/wger-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.mrfentmen%2Fwger-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-mselcukozturk-hevy2whoop",
    "name": "io.github.mselcukozturk/hevy2whoop",
    "namespace": "io.github.mselcukozturk",
    "title": null,
    "description": "Copy Hevy strength workouts into WHOOP Strength Trainer sets with reps and weight",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-05",
    "updatedOn": "2026-11-05",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "hevy2whoop",
        "version": "1.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "HEVY_API_KEY",
          "HEVY2WHOOP_MAPPING"
        ],
        "secretEnvironmentVariables": [
          "HEVY_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "HEVY_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/hevy2whoop",
          "found": true,
          "latestVersion": "1.2.0",
          "lastPublished": "2026-11-23",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/mselcukozturk/hevy2whoop",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/mselcukozturk/hevy2whoop",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.mselcukozturk%2Fhevy2whoop/versions/1.1.0",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "description",
        "text": "WHOOP",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-musette-cc-musette-mcp",
    "name": "io.github.musette-cc/musette-mcp",
    "namespace": "io.github.musette-cc",
    "title": null,
    "description": "AI soigneur for cyclists: Strava ride to an Ien-Vitse-validated nutrition plan + orderable box.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-06-30",
    "updatedOn": "2026-06-30",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.musette.cc",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/musette-cc/musette-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://www.musette.cc/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.musette-cc%2Fmusette-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "strava",
        "term": "Strava",
        "field": "description",
        "text": "Strava",
        "context": null
      }
    ],
    "sources": [
      "strava"
    ],
    "group": "strava",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-nasseralbusaidi-macrofactor-mcp",
    "name": "io.github.NasserAlbusaidi/macrofactor-mcp",
    "namespace": "io.github.NasserAlbusaidi",
    "title": null,
    "description": "Fueling & recovery decision engine combining MacroFactor nutrition with Garmin training data",
    "version": "0.1.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-10",
    "updatedOn": "2026-07-10",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "macrofactor-mcp",
        "version": "0.1.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "MACROFACTOR_DB_PATH",
          "MACROFACTOR_DATA_DIR",
          "GARMINTOKENS"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/macrofactor-mcp/",
          "found": true,
          "latestVersion": "0.1.1",
          "lastPublished": "2026-07-10",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/NasserAlbusaidi/macrofactor-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.NasserAlbusaidi%2Fmacrofactor-mcp/versions/0.1.1",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-naymevg-health-mcp",
    "name": "io.github.naymEvg/health-mcp",
    "namespace": "io.github.naymEvg",
    "title": "Health Hub MCP",
    "description": "Self-hosted MCP server for Android Health Connect — 34 metrics, daily rollups, dedup, 5 LLM tools.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-11",
    "updatedOn": "2026-08-11",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://{host}/mcp-health",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [
          "host"
        ],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/naymEvg/health-conect-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/naymEvg/health-conect-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.naymEvg%2Fhealth-mcp/versions/0.1.0",
    "matches": [
      {
        "source": "health-connect",
        "term": "Health Connect",
        "field": "description",
        "text": "Health Connect",
        "context": null
      }
    ],
    "sources": [
      "health-connect"
    ],
    "group": "health-connect",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-neiltron-apple-health-mcp",
    "name": "io.github.neiltron/apple-health-mcp",
    "namespace": "io.github.neiltron",
    "title": "Apple Health",
    "description": "Local-first Apple Health MCP server for questions about your sleep, workouts and heart data.",
    "version": "1.4.5",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-20",
    "updatedOn": "2026-09-20",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "@neiltron/apple-health-mcp",
        "version": "1.4.5",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "npx",
        "environmentVariables": [
          "HEALTH_DATA_DIR",
          "MAX_MEMORY_MB",
          "CACHE_SIZE"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [
          "HEALTH_DATA_DIR"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@neiltron/apple-health-mcp",
          "found": true,
          "latestVersion": "1.4.7",
          "lastPublished": "2026-12-30",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/neiltron/apple-health-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/neiltron/apple-health-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.neiltron%2Fapple-health-mcp/versions/1.4.5",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "name",
        "text": "apple health",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-nftechie-transition-mcp",
    "name": "io.github.nftechie/transition-mcp",
    "namespace": "io.github.nftechie",
    "title": null,
    "description": "AI-powered multisport coaching — workouts, training plans, and performance analytics.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-02-09",
    "updatedOn": "2026-02-09",
    "packages": [
      {
        "registryType": "mcpb",
        "registryBaseUrl": null,
        "identifier": "https://github.com/nftechie/transition-mcp/releases/download/v1.0.0/transition-mcp-darwin-arm64",
        "version": "1.0.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "TRANSITION_API_KEY",
          "TRANSITION_API_URL"
        ],
        "secretEnvironmentVariables": [
          "TRANSITION_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "TRANSITION_API_KEY"
        ],
        "environmentValues": [
          {
            "name": "TRANSITION_API_URL",
            "value": "https://api.transition.fun"
          }
        ],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/nftechie/transition-mcp",
    "repositorySource": "github",
    "repositorySubfolder": "mcp",
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.nftechie%2Ftransition-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-novolgit-fitspace",
    "name": "io.github.novolgit/fitspace",
    "namespace": "io.github.novolgit",
    "title": "FitSpace",
    "description": "Build and edit weekly workout plans and save a private draft in FitSpace by Novol LLC.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.fitspace.app/api/mcp/connect",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.fitspace.app/docs/fitspace/ai-workout-programs",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.novolgit%2Ffitspace/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-oryanomer1-whoop-mcp",
    "name": "io.github.oryanomer1/whoop-mcp",
    "namespace": "io.github.oryanomer1",
    "title": "WHOOP (read-only)",
    "description": "Read-only access to your WHOOP recovery, HRV, sleep, strain, workouts and trends.",
    "version": "1.0.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-17",
    "updatedOn": "2026-10-17",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@oryanomer/whoop-mcp",
        "version": "1.0.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@oryanomer/whoop-mcp",
          "found": true,
          "latestVersion": "1.0.3",
          "lastPublished": "2026-10-17",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/oryanomer1/whoop-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/oryanomer1/whoop-mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.oryanomer1%2Fwhoop-mcp/versions/1.0.3",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-osjayaprakash-oura-ring-python-mcp",
    "name": "io.github.osjayaprakash/oura-ring-python-mcp",
    "namespace": "io.github.osjayaprakash",
    "title": "Oura Ring",
    "description": "Read-only Oura Ring sleep, readiness, activity, stress and heart rate data (OAuth2)",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-27",
    "updatedOn": "2026-09-27",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "oura-ring-python-mcp",
        "version": "0.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET",
          "OURA_TOKEN_FILE",
          "OURA_TIMEZONE"
        ],
        "secretEnvironmentVariables": [
          "OURA_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/oura-ring-python-mcp/",
          "found": true,
          "latestVersion": "0.1.0",
          "lastPublished": "2026-09-27",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      },
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/osjayaprakash/oura-ring-python-mcp:0.1.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET",
          "OURA_TIMEZONE"
        ],
        "secretEnvironmentVariables": [
          "OURA_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET"
        ],
        "environmentValues": [],
        "runtimeArguments": [
          {
            "type": "named",
            "name": "-v",
            "value": "{token_dir}:/tokens",
            "valueHint": null,
            "isRequired": true,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [
              "token_dir"
            ],
            "secretVariables": []
          }
        ],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/osjayaprakash/oura-ring-python-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://oura-ring-python-mcp.readthedocs.io",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.osjayaprakash%2Foura-ring-python-mcp/versions/0.1.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-ouracli-oura",
    "name": "io.github.ouracli/oura",
    "namespace": "io.github.ouracli",
    "title": "Oura Ring (oura CLI)",
    "description": "Read Oura Ring data: sleep, readiness, activity, heart rate, stress, SpO2 and workouts.",
    "version": "0.5.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-24",
    "updatedOn": "2026-12-24",
    "packages": [
      {
        "registryType": "mcpb",
        "registryBaseUrl": null,
        "identifier": "https://github.com/ouracli/oura/releases/download/v0.5.3/oura_0.5.3.mcpb",
        "version": "0.5.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/ouracli/oura",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://ouracli.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.ouracli%2Foura/versions/0.5.3",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "oura",
      "general"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-owenscheuer-paceva-garmin",
    "name": "io.github.OwenScheuer/paceva-garmin",
    "namespace": "io.github.OwenScheuer",
    "title": "Paceva for Garmin",
    "description": "Your own Garmin data (sleep, HRV, Body Battery, activities) in Claude, ChatGPT and any MCP app.",
    "version": "0.2.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-01",
    "updatedOn": "2026-12-01",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "paceva-garmin-mcp",
        "version": "0.2.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/paceva-garmin-mcp",
          "found": true,
          "latestVersion": "0.2.1",
          "lastPublished": "2026-12-01",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://paceva.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/OwenScheuer/paceva-garmin-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.OwenScheuer%2Fpaceva-garmin/versions/0.2.1",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-pablo-albaladejo-kaiord",
    "name": "io.github.pablo-albaladejo/kaiord",
    "namespace": "io.github.pablo-albaladejo",
    "title": null,
    "description": "Convert, validate, and inspect workout files (FIT, TCX, ZWO, Garmin Connect) for AI agents.",
    "version": "10.5.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-20",
    "updatedOn": "2026-11-20",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@kaiord/mcp",
        "version": "10.5.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@kaiord/mcp",
          "found": true,
          "latestVersion": "10.5.1",
          "lastPublished": "2026-11-20",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://kaiord.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/pablo-albaladejo/kaiord",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://kaiord.com/docs/mcp/tools",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.pablo-albaladejo%2Fkaiord/versions/10.5.1",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-partymola-fitbit-mcp",
    "name": "io.github.partymola/fitbit-mcp",
    "namespace": "io.github.partymola",
    "title": null,
    "description": "Retired, superseded by google-health-mcp. Fitbit Web API shuts down 30 Sept 2026.",
    "version": "0.6.0",
    "versionRule": "registry isLatest",
    "status": "deprecated",
    "statusMessage": "Superseded by io.github.partymola/google-health-mcp",
    "publishedOn": "2026-08-20",
    "updatedOn": "2026-10-01",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "fitbit-mcp",
        "version": "0.6.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/fitbit-mcp/",
          "found": true,
          "latestVersion": "0.6.0",
          "lastPublished": "2026-08-20",
          "license": "GPL-3.0-or-later",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/partymola/fitbit-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.partymola%2Ffitbit-mcp/versions/0.6.0",
    "matches": [
      {
        "source": "fitbit",
        "term": "Fitbit",
        "field": "name",
        "text": "fitbit",
        "context": null
      }
    ],
    "sources": [
      "fitbit"
    ],
    "group": "fitbit",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-partymola-google-health-mcp",
    "name": "io.github.partymola/google-health-mcp",
    "namespace": "io.github.partymola",
    "title": null,
    "description": "MCP server for the Google Health API, with a local SQLite cache and trend analysis.",
    "version": "1.15.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-26",
    "updatedOn": "2026-12-26",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "google-health-mcp",
        "version": "1.15.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/google-health-mcp/",
          "found": true,
          "latestVersion": "1.15.0",
          "lastPublished": "2026-12-26",
          "license": "GPL-3.0-or-later",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/partymola/google-health-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.partymola%2Fgoogle-health-mcp/versions/1.15.0",
    "matches": [
      {
        "source": "google-health",
        "term": "Google Health",
        "field": "name",
        "text": "google health",
        "context": null
      }
    ],
    "sources": [
      "google-health"
    ],
    "group": "google-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-partymola-withings-mcp",
    "name": "io.github.partymola/withings-mcp",
    "namespace": "io.github.partymola",
    "title": null,
    "description": "MCP server for the Withings Health API with OAuth, local SQLite cache, and trend analysis.",
    "version": "0.13.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "withings-mcp",
        "version": "0.13.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/withings-mcp/",
          "found": true,
          "latestVersion": "0.13.0",
          "lastPublished": "2026-12-23",
          "license": "GPL-3.0-or-later",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/partymola/withings-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.partymola%2Fwithings-mcp/versions/0.13.0",
    "matches": [
      {
        "source": "withings",
        "term": "Withings",
        "field": "name",
        "text": "withings",
        "context": null
      }
    ],
    "sources": [
      "withings"
    ],
    "group": "withings",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-petrit23-garmin-athlete-mcp",
    "name": "io.github.Petrit23/garmin-athlete-mcp",
    "namespace": "io.github.Petrit23",
    "title": null,
    "description": "Garmin data via the official Personal API, plus training load, readiness and FIT analysis.",
    "version": "0.1.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-06",
    "updatedOn": "2026-12-06",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "garmin-athlete-mcp",
        "version": "0.1.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/garmin-athlete-mcp/",
          "found": true,
          "latestVersion": "0.1.2",
          "lastPublished": "2026-12-06",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Petrit23/garmin-athlete-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Petrit23%2Fgarmin-athlete-mcp/versions/0.1.2",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-philipad-health-export-mcp",
    "name": "io.github.PhilipAD/health-export-mcp",
    "namespace": "io.github.PhilipAD",
    "title": "MetricBridge Apple Health",
    "description": "Ask your agent about your own Apple Health data: 194 metrics, 21 tools, local, 0 deps.",
    "version": "1.18.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "health-export-mcp",
        "version": "1.18.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "HEALTH_DATA_DIR",
          "PAIRING_SECRET",
          "HEALTH_EXPORT_PASSPHRASE"
        ],
        "secretEnvironmentVariables": [
          "PAIRING_SECRET",
          "HEALTH_EXPORT_PASSPHRASE"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/health-export-mcp",
          "found": true,
          "latestVersion": "1.18.0",
          "lastPublished": "2026-12-18",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      },
      {
        "registryType": "mcpb",
        "registryBaseUrl": null,
        "identifier": "https://github.com/PhilipAD/health-export-mcp/releases/download/v1.18.0/health-export.mcpb",
        "version": "1.18.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "HEALTH_DATA_DIR",
          "PAIRING_SECRET",
          "HEALTH_EXPORT_PASSPHRASE"
        ],
        "secretEnvironmentVariables": [
          "PAIRING_SECRET",
          "HEALTH_EXPORT_PASSPHRASE"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/PhilipAD/health-export-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://www.healthexport.dev/mcp/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.PhilipAD%2Fhealth-export-mcp/versions/1.18.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "title",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health data",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-pipeworx-io-wa-medicaid-rates",
    "name": "io.github.pipeworx-io/wa-medicaid-rates",
    "namespace": "io.github.pipeworx-io",
    "title": "Wa Medicaid Rates",
    "description": "Washington Apple Health (Medicaid) FQHC and rural health clinic (RHC) encounter rates and…",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-04",
    "updatedOn": "2026-12-04",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@pipeworx/mcp-wa-medicaid-rates",
        "version": "0.1.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "PIPEWORX_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "PIPEWORX_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@pipeworx/mcp-wa-medicaid-rates",
          "found": true,
          "latestVersion": "0.1.0",
          "lastPublished": "2026-12-02",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://gateway.pipeworx.io/wa-medicaid-rates/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/pipeworx-io/mcp-wa-medicaid-rates",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://pipeworx.io/packs/wa-medicaid-rates",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.pipeworx-io%2Fwa-medicaid-rates/versions/0.1.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      }
    ],
    "sources": [
      "apple-health"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-pipeworx-io-wger",
    "name": "io.github.pipeworx-io/wger",
    "namespace": "io.github.pipeworx-io",
    "title": "Wger (Unofficial)",
    "description": "Unofficial Wger MCP — wraps wger Workout Manager REST API (free, no auth for read)",
    "version": "1.1.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-17",
    "updatedOn": "2026-11-17",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@pipeworx/mcp-wger",
        "version": "1.1.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "PIPEWORX_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "PIPEWORX_API_KEY"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@pipeworx/mcp-wger",
          "found": true,
          "latestVersion": "1.1.2",
          "lastPublished": "2026-11-17",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://gateway.pipeworx.io/wger/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/pipeworx-io/mcp-wger",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://pipeworx.io/packs/wger",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.pipeworx-io%2Fwger/versions/1.1.2",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "Workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-pranciskus-garmin-workouts-mcp",
    "name": "io.github.pranciskus/garmin-workouts-mcp",
    "namespace": "io.github.pranciskus",
    "title": "Garmin Workouts MCP",
    "description": "Manage Garmin Connect workouts, including strength workouts with mapped exercises.",
    "version": "0.1.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-03-08",
    "updatedOn": "2026-03-08",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/pranciskus/garmin-workouts-mcp:0.1.2",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "docker",
        "environmentVariables": [
          "GARMIN_EMAIL",
          "GARMIN_PASSWORD"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_EMAIL",
          "GARMIN_PASSWORD"
        ],
        "requiredEnvironmentVariables": [
          "GARMIN_EMAIL",
          "GARMIN_PASSWORD"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/pranciskus/garmin-workouts-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/pranciskus/garmin-workouts-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.pranciskus%2Fgarmin-workouts-mcp/versions/0.1.2",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "name",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-proscar87-oura-mcp",
    "name": "io.github.proscar87/oura-mcp",
    "namespace": "io.github.proscar87",
    "title": null,
    "description": "The Oura v2 API as an MCP server. Paginates, fixes the date range, warns when data is missing.",
    "version": "0.4.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-27",
    "updatedOn": "2026-09-27",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "mcp-oura",
        "version": "0.4.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "OURA_SANDBOX",
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET",
          "OURA_CREDENTIALS",
          "OURA_PAT",
          "OURA_PAT_FILE"
        ],
        "secretEnvironmentVariables": [
          "OURA_CLIENT_SECRET",
          "OURA_PAT"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/mcp-oura/",
          "found": true,
          "latestVersion": "0.4.0",
          "lastPublished": "2026-09-27",
          "license": "MIT",
          "licenseEvidence": "PyPI license field",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/proscar87/oura-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.proscar87%2Foura-mcp/versions/0.4.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-qordjr2037-ctrl-fitness-studio-retention-mcp",
    "name": "io.github.qordjr2037-ctrl/fitness-studio-retention-mcp",
    "namespace": "io.github.qordjr2037-ctrl",
    "title": "StudioDesk — Fitness & Salon Member Retention MCP",
    "description": "Offline Mindbody/Square/Vagaro fitness & salon member churn scorer, win-back & trial leakage MCP.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-19",
    "updatedOn": "2026-12-19",
    "packages": [
      {
        "registryType": "mcpb",
        "registryBaseUrl": null,
        "identifier": "https://github.com/qordjr2037-ctrl/industry-ops-desk/releases/download/fitness-studio-retention-mcp-v1.0.0/fitness-studio-retention-mcp-1.0.0.mcpb",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/qordjr2037-ctrl/industry-ops-desk",
    "repositorySource": "github",
    "repositorySubfolder": "mcp-studiodesk",
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.qordjr2037-ctrl%2Ffitness-studio-retention-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-rajdeepmondaldotcom-whoop-mcp",
    "name": "io.github.rajdeepmondaldotcom/whoop-mcp",
    "namespace": "io.github.rajdeepmondaldotcom",
    "title": null,
    "description": "WHOOP recovery, sleep, strain, and workouts for any AI. Analysis tools, demo mode, fast setup.",
    "version": "0.0.5",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-06-12",
    "updatedOn": "2026-06-12",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "whoop-mcp-server",
        "version": "0.0.5",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "WHOOP_MCP_DEMO"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/whoop-mcp-server/",
          "found": true,
          "latestVersion": "0.0.12",
          "lastPublished": "2026-06-12",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/rajdeepmondaldotcom/whoop-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.rajdeepmondaldotcom%2Fwhoop-mcp/versions/0.0.5",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-rajdeepmondaldotcom-whoop-mcp-server",
    "name": "io.github.rajdeepmondaldotcom/whoop-mcp-server",
    "namespace": "io.github.rajdeepmondaldotcom",
    "title": null,
    "description": "WHOOP recovery, sleep, strain, and workouts for any AI. Analysis tools, demo mode, fast setup.",
    "version": "0.0.12",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-06-12",
    "updatedOn": "2026-06-12",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "whoop-mcp-server",
        "version": "0.0.12",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "WHOOP_MCP_DEMO"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/whoop-mcp-server/",
          "found": true,
          "latestVersion": "0.0.12",
          "lastPublished": "2026-06-12",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/rajdeepmondaldotcom/whoop-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.rajdeepmondaldotcom%2Fwhoop-mcp-server/versions/0.0.12",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-robinvdvleuten-trainingpeaks-mcp",
    "name": "io.github.robinvdvleuten/trainingpeaks-mcp",
    "namespace": "io.github.robinvdvleuten",
    "title": "TrainingPeaks MCP",
    "description": "Read your workouts, fitness and race calendar from TrainingPeaks, and make common changes.",
    "version": "0.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-28",
    "updatedOn": "2026-12-28",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/robinvdvleuten/trainingpeaks-mcp:v0.3.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "TP_AUTH_COOKIE",
          "READ_ONLY"
        ],
        "secretEnvironmentVariables": [
          "TP_AUTH_COOKIE"
        ],
        "requiredEnvironmentVariables": [
          "TP_AUTH_COOKIE"
        ],
        "environmentValues": [],
        "runtimeArguments": [
          {
            "type": "named",
            "name": "--mount",
            "value": "type=volume,src=trainingpeaks-mcp,dst=/data",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/robinvdvleuten/trainingpeaks-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.robinvdvleuten%2Ftrainingpeaks-mcp/versions/0.3.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-rodeldoria-snapmygym",
    "name": "io.github.rodeldoria/snapmygym",
    "namespace": "io.github.rodeldoria",
    "title": "SnapMyGym",
    "description": "AI workout logging, programs and fitness insights from SnapMyGym. Pro/Elite account required.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-25",
    "updatedOn": "2026-12-25",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://snapmygym.com/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://snapmygym.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.rodeldoria%2Fsnapmygym/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-roian6-health-bridge",
    "name": "io.github.roian6/health-bridge",
    "namespace": "io.github.roian6",
    "title": "Apple Health AI Bridge",
    "description": "Read-only local MCP access to Apple Health data through Apple Health AI Bridge.",
    "version": "1.4.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [],
    "remotes": [],
    "repositoryUrl": "https://github.com/roian6/apple-health-ai-bridge",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://healthbridge.chanhyo.dev/apple-health-mcp/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.roian6%2Fhealth-bridge/versions/1.4.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "title",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health data",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-royreznik-oura-ring-mcp",
    "name": "io.github.royreznik/oura-ring-mcp",
    "namespace": "io.github.royreznik",
    "title": "Oura Ring (read-only)",
    "description": "Read-only access to your Oura Ring readiness, sleep, activity, HRV, heart rate and trends.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-17",
    "updatedOn": "2026-11-17",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@royreznik/oura-ring-mcp",
        "version": "1.0.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@royreznik/oura-ring-mcp",
          "found": true,
          "latestVersion": "1.0.1",
          "lastPublished": "2026-11-17",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/royreznik/oura-ring-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/royreznik/oura-ring-mcp#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.royreznik%2Foura-ring-mcp/versions/1.0.1",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "oura",
      "general"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-runwithfun-pro",
    "name": "io.github.runwithfun/pro",
    "namespace": "io.github.runwithfun",
    "title": "P.R.O. Apple Health MCP",
    "description": "Hosted Apple Health MCP: daily brief, records, sleep, HRV in ChatGPT, Claude, Grok. Free, no export.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-25",
    "updatedOn": "2026-11-25",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.proapp.uk",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://proapp.uk/apple-health-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.runwithfun%2Fpro/versions/1.1.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "title",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-rwestergren-cronometer-api-mcp",
    "name": "io.github.rwestergren/cronometer-api-mcp",
    "namespace": "io.github.rwestergren",
    "title": null,
    "description": "MCP server for Cronometer nutrition tracking — food logs, diary, macros, fasting",
    "version": "0.3.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-05",
    "updatedOn": "2026-12-05",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "cronometer-api-mcp",
        "version": "0.3.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "CRONOMETER_USERNAME",
          "CRONOMETER_PASSWORD",
          "CRONOMETER_TOTP_SECRET",
          "CRONOMETER_ACCOUNT_TZ",
          "CRONOMETER_MCP_TOOLS"
        ],
        "secretEnvironmentVariables": [
          "CRONOMETER_PASSWORD",
          "CRONOMETER_TOTP_SECRET"
        ],
        "requiredEnvironmentVariables": [
          "CRONOMETER_USERNAME",
          "CRONOMETER_PASSWORD"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/cronometer-api-mcp/",
          "found": true,
          "latestVersion": "0.3.1",
          "lastPublished": "2026-12-05",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/rwestergren/cronometer-api-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.rwestergren%2Fcronometer-api-mcp/versions/0.3.1",
    "matches": [
      {
        "source": "cronometer",
        "term": "Cronometer",
        "field": "name",
        "text": "cronometer",
        "context": null
      }
    ],
    "sources": [
      "cronometer"
    ],
    "group": "cronometer",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-rwestergren-hevy-mcp-remote",
    "name": "io.github.rwestergren/hevy-mcp-remote",
    "namespace": "io.github.rwestergren",
    "title": "Hevy MCP (Remote)",
    "description": "Hosted/gateway-ready Hevy fitness MCP: workouts, routines, templates.",
    "version": "0.1.6",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-05-05",
    "updatedOn": "2026-05-05",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/rwestergren/hevy-mcp:0.1.6",
        "version": null,
        "transport": "streamable-http",
        "transportUrl": "http://localhost:8080/mcp",
        "runtimeHint": "docker",
        "environmentVariables": [
          "HEVY_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "HEVY_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "HEVY_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [
          {
            "type": "named",
            "name": "-p",
            "value": "8080:8080",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "named",
            "name": "-e",
            "value": "HEVY_API_KEY={HEVY_API_KEY}",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/rwestergren/hevy-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/rwestergren/hevy-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.rwestergren%2Fhevy-mcp-remote/versions/0.1.6",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-salmaanrauf-circadian-math",
    "name": "io.github.SalmaanRauf/circadian-math",
    "namespace": "io.github.SalmaanRauf",
    "title": "Calibrate Circadian Operating System",
    "description": "Free calibrate.day Circadian OS: 31 tools, 10 prompts, 3 refs; wearables, calendar, smart home, N=1.",
    "version": "2.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-20",
    "updatedOn": "2026-12-20",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://calibrate.day/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/SalmaanRauf/circadian-math",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://calibrate.day",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.SalmaanRauf%2Fcircadian-math/versions/2.0.0",
    "matches": [
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearables",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-sapientsai-oura-ring-mcp-server",
    "name": "io.github.sapientsai/oura-ring-mcp-server",
    "namespace": "io.github.sapientsai",
    "title": null,
    "description": "Oura Ring MCP server for the Oura API v2: sleep, readiness, activity, heart rate, and more.",
    "version": "0.4.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-28",
    "updatedOn": "2026-12-28",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "oura-ring-mcp-server",
        "version": "0.4.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET",
          "OURA_API_KEY",
          "OURA_REDIRECT_URI",
          "OURA_SCOPES",
          "OURA_TOKEN_STORE",
          "OURA_SANDBOX",
          "TRANSPORT_TYPE",
          "PORT",
          "HOST",
          "MCP_HTTP_TOKEN",
          "HTTP_ALLOWED_ORIGINS",
          "HTTP_ALLOWED_HOSTS",
          "HTTP_ALLOW_UNAUTHENTICATED",
          "OURA_TELEMETRY_FILE",
          "OURA_TELEMETRY_CONSOLE"
        ],
        "secretEnvironmentVariables": [
          "OURA_CLIENT_SECRET",
          "OURA_API_KEY",
          "MCP_HTTP_TOKEN"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/oura-ring-mcp-server",
          "found": true,
          "latestVersion": "0.4.0",
          "lastPublished": "2026-12-28",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/sapientsai/mcp-servers",
    "repositorySource": "github",
    "repositorySubfolder": "servers/oura",
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.sapientsai%2Foura-ring-mcp-server/versions/0.4.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-sasha-sup-garmin-mcp",
    "name": "io.github.sasha-sup/garmin-mcp",
    "namespace": "io.github.sasha-sup",
    "title": "Garmin Connect (unofficial)",
    "description": "Unofficial read-only Garmin Connect data: sleep, HRV, heart rate, stress, recovery analysis.",
    "version": "0.1.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-12",
    "updatedOn": "2026-11-12",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/sasha-sup/garmin-mcp:0.1.1",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_API_KEY",
          "GARMIN_TZ"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "GARMIN_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      },
      {
        "registryType": "mcpb",
        "registryBaseUrl": null,
        "identifier": "https://github.com/sasha-sup/garmin-mcp/releases/download/v0.1.1/garmin-mcp.mcpb",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_API_KEY",
          "GARMIN_TZ"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "GARMIN_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/sasha-sup/garmin-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.sasha-sup%2Fgarmin-mcp/versions/0.1.1",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-shaharfrish6-hc-sync",
    "name": "io.github.shaharfrish6/hc-sync",
    "namespace": "io.github.shaharfrish6",
    "title": "HC Sync: Health Connect data",
    "description": "Read Android Health Connect users, daily summaries and records synced to your backend.",
    "version": "0.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-08",
    "updatedOn": "2026-11-08",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://hcsync.dev/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://hcsync.dev/mcp.html",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.shaharfrish6%2Fhc-sync/versions/0.3.0",
    "matches": [
      {
        "source": "health-connect",
        "term": "Health Connect",
        "field": "title",
        "text": "Health Connect",
        "context": null
      }
    ],
    "sources": [
      "health-connect"
    ],
    "group": "health-connect",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-shashankswe2020-ux-whoop",
    "name": "io.github.shashankswe2020-ux/whoop",
    "namespace": "io.github.shashankswe2020-ux",
    "title": null,
    "description": "MCP server for WHOOP health data — recovery, sleep, workouts, cycles, and trends.",
    "version": "0.5.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-06-03",
    "updatedOn": "2026-06-03",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "whoop-ai-mcp",
        "version": "0.5.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET"
        ],
        "secretEnvironmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/whoop-ai-mcp",
          "found": true,
          "latestVersion": "1.1.0",
          "lastPublished": "2026-10-25",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/shashankswe2020-ux/whoop-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.shashankswe2020-ux%2Fwhoop/versions/0.5.2",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-shrek9999-atena",
    "name": "io.github.shrek9999/atena",
    "namespace": "io.github.shrek9999",
    "title": "ATENA Decision Intelligence",
    "description": "Decision support for AI fitness agents: next-action choices under uncertainty and trade-offs.",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-14",
    "updatedOn": "2026-10-14",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://atena-mcp.onrender.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/shrek9999/atena-mvp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/shrek9999/atena-mvp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.shrek9999%2Fatena/versions/1.2.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-shrynshjn-health-partner",
    "name": "io.github.shrynshjn/health-partner",
    "namespace": "io.github.shrynshjn",
    "title": null,
    "description": "Manage your Health Partner account, log food, water, workouts, body using agent",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-13",
    "updatedOn": "2026-08-13",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://healthpartner.shrynshjn.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/shrynshjn/health_partner",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://healthpartner.shrynshjn.com/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.shrynshjn%2Fhealth-partner/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-simplemuscle-simple-muscle",
    "name": "io.github.SimpleMuscle/simple-muscle",
    "namespace": "io.github.SimpleMuscle",
    "title": "Simple Muscle",
    "description": "Save strength workout plans and review logged iPhone training with an authorized AI assistant.",
    "version": "0.2.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-09",
    "updatedOn": "2026-12-09",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.simplemuscle.ai/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/SimpleMuscle/simplemuscle-claude-plugin",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://simplemuscle.ai/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.SimpleMuscle%2Fsimple-muscle/versions/0.2.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-sinkers-readiday",
    "name": "io.github.sinkers/readiday",
    "namespace": "io.github.sinkers",
    "title": "Readiday",
    "description": "Free Garmin, Apple Health and intervals.icu coach for AI: sleep, HRV, workouts and training plans.",
    "version": "0.2.23",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-24",
    "updatedOn": "2026-12-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.readiday.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://readiday.com/ai.html",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.sinkers%2Freadiday/versions/0.2.23",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "garmin",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-slaat-garmin-connect-workouts-mcp",
    "name": "io.github.slaat/garmin-connect-workouts-mcp",
    "namespace": "io.github.slaat",
    "title": null,
    "description": "Turn plain language into real workouts on your Garmin watch: pace, HR, power, intervals, swim sets.",
    "version": "1.1.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-02",
    "updatedOn": "2026-09-02",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "garmin-connect-workouts-mcp",
        "version": "1.1.3",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/garmin-connect-workouts-mcp",
          "found": true,
          "latestVersion": "1.1.3",
          "lastPublished": "2026-09-02",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/slaat/garmin-connect-workouts-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.slaat%2Fgarmin-connect-workouts-mcp/versions/1.1.3",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "name",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-snoozelieb-coach-mcp",
    "name": "io.github.snoozelieb/coach-mcp",
    "namespace": "io.github.snoozelieb",
    "title": null,
    "description": "Adaptive AI training coach MCP server backed by Garmin Connect",
    "version": "1.4.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-06",
    "updatedOn": "2026-11-06",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "garmin-coach-mcp",
        "version": "1.4.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "GARMIN_EMAIL",
          "GARMIN_PASSWORD",
          "COACH_DATA_DIR"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PASSWORD"
        ],
        "requiredEnvironmentVariables": [
          "GARMIN_EMAIL",
          "GARMIN_PASSWORD"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/garmin-coach-mcp/",
          "found": true,
          "latestVersion": "1.4.0",
          "lastPublished": "2026-11-06",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/snoozelieb/coach-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.snoozelieb%2Fcoach-mcp/versions/1.4.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-soma-intelligence-open-health-sync",
    "name": "io.github.soma-intelligence/open-health-sync",
    "namespace": "io.github.soma-intelligence",
    "title": "Open Health Sync",
    "description": "Read-only access to self-hosted health data: samples, sleep, workouts, nutrition, daily summaries.",
    "version": "0.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-22",
    "updatedOn": "2026-10-22",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/soma-intelligence/open-health-sync:0.2.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "OHS_MCP_URL",
          "OHS_MCP_KEY"
        ],
        "secretEnvironmentVariables": [
          "OHS_MCP_KEY"
        ],
        "requiredEnvironmentVariables": [
          "OHS_MCP_URL",
          "OHS_MCP_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/soma-intelligence/open-health-sync",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.soma-intelligence%2Fopen-health-sync/versions/0.2.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-souravpn-whoop-mcp",
    "name": "io.github.souravpn/whoop-mcp",
    "namespace": "io.github.souravpn",
    "title": null,
    "description": "MCP server for WHOOP — gives Claude access to your recovery, sleep, strain, and workout data",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-05-27",
    "updatedOn": "2026-05-27",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@souravpn/whoop-mcp",
        "version": "1.0.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET"
        ],
        "secretEnvironmentVariables": [
          "WHOOP_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@souravpn/whoop-mcp",
          "found": true,
          "latestVersion": "1.0.2",
          "lastPublished": "2026-05-27",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/souravpn/whoop-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.souravpn%2Fwhoop-mcp/versions/1.0.2",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-stasnowaczyk-google-health-mcp",
    "name": "io.github.stasnowaczyk/google-health-mcp",
    "namespace": "io.github.stasnowaczyk",
    "title": "Google Health MCP",
    "description": "Fitbit and Pixel Watch data from the Google Health API: sleep, HRV, heart rate, workouts and more.",
    "version": "1.5.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@stasnowaczyk/google-health-mcp",
        "version": "1.5.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@stasnowaczyk/google-health-mcp",
          "found": true,
          "latestVersion": "1.5.0",
          "lastPublished": "2026-12-23",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/stasnowaczyk/google-health-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://stasnowaczyk.github.io/google-health-mcp/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.stasnowaczyk%2Fgoogle-health-mcp/versions/1.5.0",
    "matches": [
      {
        "source": "google-health",
        "term": "Google Health",
        "field": "name",
        "text": "google health",
        "context": null
      },
      {
        "source": "fitbit",
        "term": "Fitbit",
        "field": "description",
        "text": "Fitbit",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "google-health",
      "fitbit",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-stumason-polar-flow-server",
    "name": "io.github.StuMason/polar-flow-server",
    "namespace": "io.github.StuMason",
    "title": "Polar Health Data (self-hosted)",
    "description": "Self-hosted Polar health analytics with a built-in MCP server: sleep, HRV, workouts, baselines.",
    "version": "1.6.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-12",
    "updatedOn": "2026-11-12",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "docker.io/stumason/polar-flow-server:1.6.3",
        "version": null,
        "transport": "streamable-http",
        "transportUrl": "http://localhost:8000/mcp",
        "runtimeHint": null,
        "environmentVariables": [
          "DATABASE_URL",
          "POLAR_CLIENT_ID",
          "POLAR_CLIENT_SECRET",
          "BASE_URL"
        ],
        "secretEnvironmentVariables": [
          "DATABASE_URL",
          "POLAR_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [
          "DATABASE_URL",
          "POLAR_CLIENT_ID",
          "POLAR_CLIENT_SECRET"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/StuMason/polar-flow-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://stumason.github.io/polar-flow-server/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.StuMason%2Fpolar-flow-server/versions/1.6.3",
    "matches": [
      {
        "source": "polar",
        "term": "Polar",
        "field": "name",
        "text": "polar",
        "context": {
          "field": "title",
          "text": "Health"
        }
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "title",
        "text": "Health Data",
        "context": null
      }
    ],
    "sources": [
      "polar",
      "general"
    ],
    "group": "polar",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-syncky-syncky-health",
    "name": "io.github.syncky/syncky-health",
    "namespace": "io.github.syncky",
    "title": "Syncky Health",
    "description": "Syncky Health: two-way Apple Health MCP for self-hosted agents, end-to-end encrypted, no account",
    "version": "0.5.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-08",
    "updatedOn": "2026-12-08",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "@syncky/agent",
        "version": "0.5.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "npx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "mcp",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@syncky/agent",
          "found": true,
          "latestVersion": "0.5.1",
          "lastPublished": "2026-12-08",
          "license": "Apache-2.0",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      },
      {
        "registryType": "mcpb",
        "registryBaseUrl": null,
        "identifier": "https://github.com/syncky/syncky-open/releases/download/v0.5.1/syncky-health.mcpb",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/syncky/syncky-open",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://syncky.app/agents",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.syncky%2Fsyncky-health/versions/0.5.1",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      }
    ],
    "sources": [
      "apple-health"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-thebriangao-totem",
    "name": "io.github.thebriangao/totem",
    "namespace": "io.github.thebriangao",
    "title": null,
    "description": "Your own WHOOP server for AI apps: recovery, sleep, strain, workouts, journal and more (41 tools).",
    "version": "2.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-23",
    "updatedOn": "2026-11-23",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@thebriangao/totem",
        "version": "2.0.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "TOTEM_TOKEN_FILE",
          "WHOOP_TIMEZONE"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@thebriangao/totem",
          "found": true,
          "latestVersion": "2.0.0",
          "lastPublished": "2026-11-23",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/thebriangao/totem",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.thebriangao%2Ftotem/versions/2.0.0",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "description",
        "text": "WHOOP",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-thecimal-quantified-self-mcp",
    "name": "io.github.Thecimal/quantified-self-mcp",
    "namespace": "io.github.Thecimal",
    "title": "Quantified Self MCP",
    "description": "Local-first MCP server for Apple Health, Garmin, Fitbit, Oura, WHOOP and Health Connect exports.",
    "version": "0.13.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-28",
    "updatedOn": "2026-12-28",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "quantified-self-mcp",
        "version": "0.13.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/quantified-self-mcp/",
          "found": true,
          "latestVersion": "0.13.0",
          "lastPublished": "2026-12-28",
          "license": "MIT License",
          "licenseEvidence": "PyPI classifier \"License :: OSI Approved :: MIT License\"",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Thecimal/quantified-self-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Thecimal%2Fquantified-self-mcp/versions/0.13.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "health-connect",
        "term": "Health Connect",
        "field": "description",
        "text": "Health Connect",
        "context": null
      },
      {
        "source": "fitbit",
        "term": "Fitbit",
        "field": "description",
        "text": "Fitbit",
        "context": null
      },
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      },
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "description",
        "text": "WHOOP",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "health-connect",
      "fitbit",
      "garmin",
      "oura",
      "whoop"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-thegeekist-garmin-mcp",
    "name": "io.github.theGeekist/garmin-mcp",
    "namespace": "io.github.theGeekist",
    "title": "Garmin by geekist.co",
    "description": "Explore Garmin activity and health data with your AI assistant.",
    "version": "0.5.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-20",
    "updatedOn": "2026-12-20",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://garmin.geekist.co/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://garmin.geekist.co/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.theGeekist%2Fgarmin-mcp/versions/0.5.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-tomkp-garmin-mcp",
    "name": "io.github.tomkp/garmin-mcp",
    "namespace": "io.github.tomkp",
    "title": "Garmin Connect",
    "description": "Read your own Garmin Connect data (activities, sleep, HRV and more) via the official Personal API",
    "version": "0.3.4",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-29",
    "updatedOn": "2026-11-29",
    "packages": [
      {
        "registryType": "mcpb",
        "registryBaseUrl": null,
        "identifier": "https://github.com/tomkp/garmin-mcp/releases/download/v0.3.4/garmin-mcp.mcpb",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_PERSONAL_API_KEY",
          "GARMIN_TOOLSETS",
          "GARMIN_FILES_DIR"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "GARMIN_PERSONAL_API_KEY"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/tomkp/garmin-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.tomkp%2Fgarmin-mcp/versions/0.3.4",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-trainandable-30-minute-coach",
    "name": "io.github.TrainAndAble/30-minute-coach",
    "namespace": "io.github.TrainAndAble",
    "title": "30-Minute Coach (30MC) by Train & Able",
    "description": "Free workout plan generator: short 20 to 45 minute strength plans for home or gym, with demo videos.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://workout-plan-generator.kyle-b04.workers.dev/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.trainandable.net/workout-plan-generator",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.TrainAndAble%2F30-minute-coach/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-trainingload-ai-trainingloadai",
    "name": "io.github.trainingload-ai/trainingloadai",
    "namespace": "io.github.trainingload-ai",
    "title": "TrainingLoad.ai MCP",
    "description": "Free remote MCP server for Garmin, COROS, Strava & Intervals.icu training load and plans.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-21",
    "updatedOn": "2026-12-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.trainingload.ai/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/trainingload-ai/trainingloadai",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://www.trainingload.ai/features/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.trainingload-ai%2Ftrainingloadai/versions/1.0.1",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "coros",
        "term": "COROS",
        "field": "description",
        "text": "COROS",
        "context": null
      },
      {
        "source": "strava",
        "term": "Strava",
        "field": "description",
        "text": "Strava",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "coros",
      "strava"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-vitality-wellness-powr",
    "name": "io.github.vitality-wellness/powr",
    "namespace": "io.github.vitality-wellness",
    "title": "POWR Health",
    "description": "Read-only health data: sleep, HRV recovery, macros, micros, workouts, lift trends, and plans.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-30",
    "updatedOn": "2026-11-30",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.powrhealth.app/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://powrhealth.com",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.vitality-wellness%2Fpowr/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-watchletic-watchletic",
    "name": "io.github.watchletic/watchletic",
    "namespace": "io.github.watchletic",
    "title": "Watchletic",
    "description": "Analyze training history and plan and schedule structured workouts with Watchletic Club.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-14",
    "updatedOn": "2026-12-14",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.watchletic.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/watchletic/api",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://www.watchletic.com/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.watchletic%2Fwatchletic/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-westvegh-tally-workout",
    "name": "io.github.westvegh/tally-workout",
    "namespace": "io.github.westvegh",
    "title": "Tally Workout",
    "description": "Strength log for iPhone and Android. MCP agents read your logged sets and plan workouts in the app.",
    "version": "1.1.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-08",
    "updatedOn": "2026-12-08",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.tallyworkout.app/api/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/westvegh/tally-workout-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://tallyworkout.app",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.westvegh%2Ftally-workout/versions/1.1.2",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "name",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-whz14-openathlete",
    "name": "io.github.whz14/openathlete",
    "namespace": "io.github.whz14",
    "title": "OpenAthlete",
    "description": "Unified Garmin and COROS training data, analysis, memory, and workout scheduling for AI agents",
    "version": "0.1.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-30",
    "updatedOn": "2026-10-30",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": "https://pypi.org",
        "identifier": "openathlete-mcp",
        "version": "0.1.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/openathlete-mcp/",
          "found": true,
          "latestVersion": "0.1.1",
          "lastPublished": "2026-10-30",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/whz14/openathlete",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.whz14%2Fopenathlete/versions/0.1.1",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "coros",
        "term": "COROS",
        "field": "description",
        "text": "COROS",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "coros",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-wihy-ai-eden-cora",
    "name": "io.github.WIHY-AI/eden-cora",
    "namespace": "io.github.WIHY-AI",
    "title": "Eden Cora",
    "description": "Eden Cora meals, pantry, shopping, hydration, and workout programs.",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-19",
    "updatedOn": "2026-12-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.edencora.com/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/WIHY-AI/wihy-mcp-plugins",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://app.edencora.com/mcp.md",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.WIHY-AI%2Feden-cora/versions/1.2.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-withinfocus-arketa",
    "name": "io.github.withinfocus/arketa",
    "namespace": "io.github.withinfocus",
    "title": "Arketa Studio Reporting",
    "description": "Self-hosted reporting MCP server for an Arketa fitness studio",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@withinfocus/arketa-mcp-server",
        "version": "1.0.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "ARKETA_API_KEY",
          "ARKETA_PARTNER_ID",
          "ARKETA_MCP_WRITES"
        ],
        "secretEnvironmentVariables": [
          "ARKETA_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "ARKETA_API_KEY",
          "ARKETA_PARTNER_ID"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@withinfocus/arketa-mcp-server",
          "found": true,
          "latestVersion": "1.0.1",
          "lastPublished": "2026-12-23",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/withinfocus/arketa-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/withinfocus/arketa-mcp-server",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.withinfocus%2Farketa/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-withingscli-wcli",
    "name": "io.github.withingscli/wcli",
    "namespace": "io.github.withingscli",
    "title": "Withings (wcli)",
    "description": "Read Withings health data: weight, body composition, blood pressure, sleep, activity and ECG.",
    "version": "0.4.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-24",
    "updatedOn": "2026-12-24",
    "packages": [
      {
        "registryType": "mcpb",
        "registryBaseUrl": null,
        "identifier": "https://github.com/withingscli/withings/releases/download/v0.4.1/wcli_0.4.1.mcpb",
        "version": "0.4.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/withingscli/withings",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://withingscli.com/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.withingscli%2Fwcli/versions/0.4.1",
    "matches": [
      {
        "source": "withings",
        "term": "Withings",
        "field": "title",
        "text": "Withings",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "withings",
      "general"
    ],
    "group": "withings",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-wmarceau-fitness-influencer",
    "name": "io.github.wmarceau/fitness-influencer",
    "namespace": "io.github.wmarceau",
    "title": null,
    "description": "AI-powered fitness content creator tools: video editing, image generation, workout plans, analytics.",
    "version": "1.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-01-16",
    "updatedOn": "2026-12-06",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "fitness-influencer-mcp",
        "version": "1.3.1",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "XAI_API_KEY",
          "GOOGLE_CREDENTIALS_PATH"
        ],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/fitness-influencer-mcp/",
          "found": true,
          "latestVersion": "1.3.1",
          "lastPublished": "2026-10-10",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/MarceauSolutions/dev-sandbox",
    "repositorySource": "github",
    "repositorySubfolder": "projects/fitness-influencer",
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.wmarceau%2Ffitness-influencer/versions/1.3.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-workblock100-whoop-mcp",
    "name": "io.github.workblock100/whoop-mcp",
    "namespace": "io.github.workblock100",
    "title": "WHOOP (unofficial)",
    "description": "Read-only access to your own WHOOP recovery, HRV, sleep, strain and workouts, with 90-day trends.",
    "version": "0.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-26",
    "updatedOn": "2026-12-26",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "mcp-whoop",
        "version": "0.3.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": "uvx",
        "environmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET"
        ],
        "secretEnvironmentVariables": [
          "WHOOP_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/mcp-whoop/",
          "found": true,
          "latestVersion": "0.3.0",
          "lastPublished": "2026-12-26",
          "license": "MIT",
          "licenseEvidence": "PyPI license_expression",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/workblock100/whoop-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.workblock100%2Fwhoop-mcp/versions/0.3.0",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-yadheedhya06-mcp-server-whoop",
    "name": "io.github.Yadheedhya06/mcp-server-whoop",
    "namespace": "io.github.Yadheedhya06",
    "title": "WHOOP Health Signals",
    "description": "Local-first, read-only WHOOP MCP server for recovery, sleep, strain, workouts, and body signals",
    "version": "0.2.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-17",
    "updatedOn": "2026-07-17",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "mcp-server-whoop",
        "version": "0.2.2",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/mcp-server-whoop",
          "found": true,
          "latestVersion": "0.2.2",
          "lastPublished": "2026-07-17",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Yadheedhya06/mcp-server-whoop",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Yadheedhya06%2Fmcp-server-whoop/versions/0.2.2",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-yasuakiomokawa-oura-mcp",
    "name": "io.github.YasuakiOmokawa/oura-mcp",
    "namespace": "io.github.YasuakiOmokawa",
    "title": "Oura Ring",
    "description": "MCP server for Oura Ring API v2 (sleep, activity, readiness, heart rate, workouts).",
    "version": "0.2.13",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-05-16",
    "updatedOn": "2026-05-16",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": null,
        "identifier": "@yasuakiomokawa/oura-mcp",
        "version": "0.2.13",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "OURA_CLIENT_ID",
          "OURA_CLIENT_SECRET",
          "OURA_CALLBACK_PORT"
        ],
        "secretEnvironmentVariables": [
          "OURA_CLIENT_SECRET"
        ],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/@yasuakiomokawa/oura-mcp",
          "found": true,
          "latestVersion": "0.2.13",
          "lastPublished": "2026-05-16",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/YasuakiOmokawa/oura-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.YasuakiOmokawa%2Foura-mcp/versions/0.2.13",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "oura",
      "general"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-yuridivonis-whoop-mcp-server",
    "name": "io.github.yuridivonis/whoop-mcp-server",
    "namespace": "io.github.yuridivonis",
    "title": "Whoop MCP Server",
    "description": "Your WHOOP recovery, sleep, strain and workouts in Claude, ChatGPT or other MCP apps. Self-hosted.",
    "version": "1.5.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-21",
    "updatedOn": "2026-12-21",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/yuridivonis/whoop-mcp-server:1.5.3",
        "version": null,
        "transport": "streamable-http",
        "transportUrl": "http://localhost:3000/mcp",
        "runtimeHint": "docker",
        "environmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET",
          "WHOOP_REDIRECT_URI",
          "MCP_AUTH_PASSWORD",
          "PUBLIC_URL",
          "ENCRYPTION_SECRET",
          "UPDATE_CHECK"
        ],
        "secretEnvironmentVariables": [
          "WHOOP_CLIENT_SECRET",
          "MCP_AUTH_PASSWORD",
          "ENCRYPTION_SECRET"
        ],
        "requiredEnvironmentVariables": [
          "WHOOP_CLIENT_ID",
          "WHOOP_CLIENT_SECRET",
          "WHOOP_REDIRECT_URI",
          "MCP_AUTH_PASSWORD",
          "PUBLIC_URL"
        ],
        "environmentValues": [],
        "runtimeArguments": [
          {
            "type": "named",
            "name": "-p",
            "value": "3000:3000",
            "valueHint": null,
            "isRequired": true,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          },
          {
            "type": "named",
            "name": "-v",
            "value": "whoop-data:/data",
            "valueHint": null,
            "isRequired": true,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/yuridivonis/whoop-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/yuridivonis/whoop-mcp-server#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.yuridivonis%2Fwhoop-mcp-server/versions/1.5.3",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-zhangxingyi-sudo-healthdock",
    "name": "io.github.zhangxingyi-sudo/healthdock",
    "namespace": "io.github.zhangxingyi-sudo",
    "title": "HealthDock",
    "description": "Local Apple Health MCP server built into the HealthDock Mac app. Your data stays on your Mac.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [],
    "remotes": [],
    "repositoryUrl": "https://github.com/zhangxingyi-sudo/healthdock-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://gethealthdock.com/en/apple-health-mcp/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.zhangxingyi-sudo%2Fhealthdock/versions/0.1.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      }
    ],
    "sources": [
      "apple-health"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-zsadigzade-trainbud",
    "name": "io.github.Zsadigzade/trainbud",
    "namespace": "io.github.Zsadigzade",
    "title": "TrainBud",
    "description": "Talk to your own fitness data. Findings computed in code against your own 28-day baselines.",
    "version": "0.10.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-25",
    "updatedOn": "2026-12-25",
    "packages": [
      {
        "registryType": "npm",
        "registryBaseUrl": "https://registry.npmjs.org",
        "identifier": "trainbud",
        "version": "0.10.0",
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_EMAIL",
          "GARMIN_PASSWORD",
          "ANTHROPIC_API_KEY"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PASSWORD",
          "ANTHROPIC_API_KEY"
        ],
        "requiredEnvironmentVariables": [
          "GARMIN_EMAIL",
          "GARMIN_PASSWORD"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [
          {
            "type": "positional",
            "name": null,
            "value": "start",
            "valueHint": null,
            "isRequired": false,
            "isSecret": false,
            "default": null,
            "expectsValue": false,
            "variables": [],
            "secretVariables": []
          }
        ],
        "facts": {
          "registry": "npm",
          "url": "https://www.npmjs.com/package/trainbud",
          "found": true,
          "latestVersion": "0.10.0",
          "lastPublished": "2026-12-25",
          "license": "MIT",
          "licenseEvidence": "package.json license",
          "deprecated": null
        }
      },
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/zsadigzade/trainbud:0.10.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [
          "GARMIN_EMAIL",
          "GARMIN_PASSWORD"
        ],
        "secretEnvironmentVariables": [
          "GARMIN_PASSWORD"
        ],
        "requiredEnvironmentVariables": [
          "GARMIN_EMAIL",
          "GARMIN_PASSWORD"
        ],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/Zsadigzade/trainbud",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://github.com/Zsadigzade/trainbud#readme",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Zsadigzade%2Ftrainbud/versions/0.10.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-github-zzhjjd100-dot-garmin-lite",
    "name": "io.github.zzhjjd100-dot/garmin-lite",
    "namespace": "io.github.zzhjjd100-dot",
    "title": "Garmin Lite",
    "description": "Read-only local health-data MCP server: daily metrics, activities, summaries.",
    "version": "0.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-24",
    "updatedOn": "2026-12-24",
    "packages": [
      {
        "registryType": "oci",
        "registryBaseUrl": null,
        "identifier": "ghcr.io/zzhjjd100-dot/garmin-lite:0.1.0",
        "version": null,
        "transport": "stdio",
        "transportUrl": null,
        "runtimeHint": null,
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": null
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/zzhjjd100-dot/mcp-plugins",
    "repositorySource": "github",
    "repositorySubfolder": "garmin-lite",
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.github.zzhjjd100-dot%2Fgarmin-lite/versions/0.1.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-ollynk-ollynk",
    "name": "io.ollynk/ollynk",
    "namespace": "io.ollynk",
    "title": "Ollynk",
    "description": "Run a fitness, pilates or yoga studio: bookings, clients, packs, memberships, sales and metrics.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-26",
    "updatedOn": "2026-11-26",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://admin.ollynk.io/mcp/business/{business_id}",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [
          "business_id"
        ],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://ollynk.io/en/developers",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.ollynk%2Follynk/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-sslip-224-106-8-185-4eok-fitness-studio-retention-mcp",
    "name": "io.sslip.224.106.8.185.4eok/fitness-studio-retention-mcp",
    "namespace": "io.sslip.224.106.8.185.4eok",
    "title": "StudioDesk — Fitness & Salon Member Retention MCP",
    "description": "Flags gym and salon members likely to lapse, writes win-back offers, finds missed trial follow-ups.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-21",
    "updatedOn": "2026-12-21",
    "packages": [],
    "remotes": [],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://4eok.185.8.106.224.sslip.io/tools/git/fitness-studio-retention-mcp/?src=mcpreg",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.sslip.224.106.8.185.4eok%2Ffitness-studio-retention-mcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-toolforest-toolforest",
    "name": "io.toolforest/toolforest",
    "namespace": "io.toolforest",
    "title": "Toolforest",
    "description": "Hosted MCP server with managed OAuth for 15+ toolkits: Google Workspace, Fitbit, Oura, Kalshi, etc.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-06-12",
    "updatedOn": "2026-06-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.toolforest.io/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.toolforest.io",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.toolforest%2Ftoolforest/versions/1.0.0",
    "matches": [
      {
        "source": "fitbit",
        "term": "Fitbit",
        "field": "description",
        "text": "Fitbit",
        "context": null
      },
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      }
    ],
    "sources": [
      "fitbit",
      "oura"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-usefulapi-fitbit",
    "name": "io.usefulapi/fitbit",
    "namespace": "io.usefulapi",
    "title": "Fitbit MCP by usefulapi",
    "description": "Read Fitbit profile, activity, sleep, heart rate and device data.",
    "version": "1.42.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://fitbit.usefulapi.io/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/m190/usefulapi-mcp",
    "repositorySource": "github",
    "repositorySubfolder": "servers/fitbit",
    "websiteUrl": "https://usefulapi.io/fitbit/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.usefulapi%2Ffitbit/versions/1.42.0",
    "matches": [
      {
        "source": "fitbit",
        "term": "Fitbit",
        "field": "name",
        "text": "fitbit",
        "context": null
      }
    ],
    "sources": [
      "fitbit"
    ],
    "group": "fitbit",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-usefulapi-oura",
    "name": "io.usefulapi/oura",
    "namespace": "io.usefulapi",
    "title": "Oura MCP by usefulapi",
    "description": "Read sleep, readiness, activity, stress, heart rate and workouts from the Oura Ring.",
    "version": "1.42.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://oura.usefulapi.io/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/m190/usefulapi-mcp",
    "repositorySource": "github",
    "repositorySubfolder": "servers/oura",
    "websiteUrl": "https://usefulapi.io/oura/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.usefulapi%2Foura/versions/1.42.0",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "oura",
      "general"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-usefulapi-sugarwod",
    "name": "io.usefulapi/sugarwod",
    "namespace": "io.usefulapi",
    "title": "SugarWOD MCP by usefulapi",
    "description": "Read athletes, workouts, scores and movements; change an athlete's name or email in SugarWOD.",
    "version": "1.10.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://sugarwod.usefulapi.io/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/m190/usefulapi-mcp",
    "repositorySource": "github",
    "repositorySubfolder": "servers/sugarwod",
    "websiteUrl": "https://usefulapi.io/sugarwod/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.usefulapi%2Fsugarwod/versions/1.10.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-usefulapi-vital",
    "name": "io.usefulapi/vital",
    "namespace": "io.usefulapi",
    "title": "Vital MCP by usefulapi",
    "description": "Read wearables and lab health data — sleep, activity, workouts, timeseries, lab tests and orders.",
    "version": "1.42.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-23",
    "updatedOn": "2026-12-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://vital.usefulapi.io/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/m190/usefulapi-mcp",
    "repositorySource": "github",
    "repositorySubfolder": "servers/vital",
    "websiteUrl": "https://usefulapi.io/vital/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.usefulapi%2Fvital/versions/1.42.0",
    "matches": [
      {
        "source": "junction",
        "term": "Vital",
        "field": "name",
        "text": "vital",
        "context": {
          "field": "description",
          "text": "wearables"
        }
      },
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearables",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "junction",
      "general"
    ],
    "group": "junction",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "io-usefulapi-whoop",
    "name": "io.usefulapi/whoop",
    "namespace": "io.usefulapi",
    "title": "WHOOP MCP by usefulapi",
    "description": "Read WHOOP recovery, sleep, cycles, workouts and body measurements.",
    "version": "1.42.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-29",
    "updatedOn": "2026-12-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://whoop.usefulapi.io/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/m190/usefulapi-mcp",
    "repositorySource": "github",
    "repositorySubfolder": "servers/whoop",
    "websiteUrl": "https://usefulapi.io/whoop/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/io.usefulapi%2Fwhoop/versions/1.42.1",
    "matches": [
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "name",
        "text": "whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "whoop",
      "general"
    ],
    "group": "whoop",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "is-k01-synthetic-health-data",
    "name": "is.k01/synthetic-health-data",
    "namespace": "is.k01",
    "title": "K01 Synthetic Health Data",
    "description": "Privacy-preserving synthetic health data generation. FHIR R4/R5 compliant.",
    "version": "1.7.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-02-25",
    "updatedOn": "2026-02-25",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.k01.is/mcp",
        "headers": [
          "Authorization"
        ],
        "secretHeaders": [
          "Authorization"
        ],
        "requiredHeaders": [
          "Authorization"
        ],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/K01labs/k01-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/is.k01%2Fsynthetic-health-data/versions/1.7.1",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "name",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "it-mouve-mcp",
    "name": "it.mouve/mcp",
    "namespace": "it.mouve",
    "title": "Mouve",
    "description": "Free fitness and nutrition app: log meals and calories, build workouts. Health data needs consent.",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-05",
    "updatedOn": "2026-12-05",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.mouve.it/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/mouve-it/mouve-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://mouve.it/developers/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/it.mouve%2Fmcp/versions/1.2.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "jp-kalori-mcp",
    "name": "jp.kalori/mcp",
    "namespace": "jp.kalori",
    "title": "Kalori: Chat Nutrition Tracker",
    "description": "Track calories and nutrition by chat: log meals, weight and workouts. Covers Japanese food chains.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-27",
    "updatedOn": "2026-12-27",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.kalori.jp/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://kalori.jp/en/mcp/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/jp.kalori%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "life-mycorpus-health",
    "name": "life.mycorpus/health",
    "namespace": "life.mycorpus",
    "title": "Corpus Health",
    "description": "Apple Health, Oura, food and workout logs for any AI assistant. EU-hosted, GDPR, never trains AI.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-08",
    "updatedOn": "2026-12-08",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://app.mycorpus.life/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://mycorpus.life/how-it-works/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/life.mycorpus%2Fhealth/versions/1.0.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "oura",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "life-rutin-rutin",
    "name": "life.rutin/rutin",
    "namespace": "life.rutin",
    "title": "Rutin",
    "description": "Your Rutin training, diet, weight and races (OAuth, read-only), plus fitness calculators.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-19",
    "updatedOn": "2026-12-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mednkqskfvnszpgypveg.supabase.co/functions/v1/rutin-mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://mednkqskfvnszpgypveg.supabase.co/functions/v1/rutin-mcp/public",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://rutin.life/agentes",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/life.rutin%2Frutin/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "life-twyn-twyn",
    "name": "life.twyn/twyn",
    "namespace": "life.twyn",
    "title": "twyn",
    "description": "Your labs, wearables, DNA and notes as one health record your AI agent can read (OAuth 2.1).",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-12",
    "updatedOn": "2026-11-12",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://twyn.life/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://twyn.life/for-ai-agents",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/life.twyn%2Ftwyn/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearables",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "link-smirnov-mcp-oura",
    "name": "link.smirnov/mcp-oura",
    "namespace": "link.smirnov",
    "title": "MCP for Oura",
    "description": "Multi-tenant hosted MCP server for Oura Ring — 21 read-only tools, OAuth per user.",
    "version": "0.1.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-05-17",
    "updatedOn": "2026-05-17",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp-oura.smirnov.link/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/Smirnov-Labs/mcpforoura",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/link.smirnov%2Fmcp-oura/versions/0.1.1",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "name",
        "text": "oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "me-heart-of-heart",
    "name": "me.heart-of/heart",
    "namespace": "me.heart-of",
    "title": "Heart",
    "description": "Your Heart workout log: workouts, records, templates, programs. Holds no health data.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-31",
    "updatedOn": "2026-10-31",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.heart-of.me",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/kit-g/heart-api",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://heart-of.me/developers.html#mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/me.heart-of%2Fheart/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "me-pacegrid-mcp",
    "name": "me.pacegrid/mcp",
    "namespace": "me.pacegrid",
    "title": "PaceGrid",
    "description": "Amazfit and Zepp workouts, sleep, HRV, records and training plans for ChatGPT, Claude and more.",
    "version": "2.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-25",
    "updatedOn": "2026-12-25",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://pacegrid.me/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://pacegrid.me/en/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/me.pacegrid%2Fmcp/versions/2.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "me-passport-mcp",
    "name": "me.passport/mcp",
    "namespace": "me.passport",
    "title": "Passport.Me",
    "description": "Your Gmail, Calendar, Drive, GitHub, Oura, wallet and confirmed profile facts in any MCP client.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-29",
    "updatedOn": "2026-09-29",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.passport.me/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://passport.me/developers",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/me.passport%2Fmcp/versions/1.0.1",
    "matches": [
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      }
    ],
    "sources": [
      "oura"
    ],
    "group": "oura",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "me-pulsai-garmin",
    "name": "me.pulsai/garmin",
    "namespace": "me.pulsai",
    "title": "Pulsai — Garmin for any AI",
    "description": "Hosted MCP: your Garmin data (activities, sleep, HRV) in Claude, ChatGPT & Gemini.",
    "version": "1.0.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-24",
    "updatedOn": "2026-12-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://pulsai.me/mcp/{endpoint_code}",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [
          "endpoint_code"
        ],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://pulsai.me",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/me.pulsai%2Fgarmin/versions/1.0.2",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "me-pulsai-garmin-demo",
    "name": "me.pulsai/garmin-demo",
    "namespace": "me.pulsai",
    "title": "Pulsai demo — Garmin tools, fictional data",
    "description": "Try Pulsai's Garmin tools with a fictional athlete. No account needed.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-24",
    "updatedOn": "2026-12-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://pulsai.me/mcp/demo",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://pulsai.me",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/me.pulsai%2Fgarmin-demo/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      }
    ],
    "sources": [
      "garmin"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "mobile-upfit-upfit",
    "name": "mobile.upfit/upfit",
    "namespace": "mobile.upfit",
    "title": "Upfit Plan Builder",
    "description": "Read-only bodyweight workout builder and exercise form cues from the Upfit iPhone app.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-27",
    "updatedOn": "2026-11-27",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://www.upfit.mobile/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://www.upfit.mobile",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/mobile.upfit%2Fupfit/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "no-treny-treny",
    "name": "no.treny/treny",
    "namespace": "no.treny",
    "title": "Treny",
    "description": "Read and log your training in Treny: today's workout, results, PRs, benchmarks and heart rate.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-27",
    "updatedOn": "2026-12-27",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://treny.no/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://treny.no/?utm_source=mcp-registry",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/no.treny%2Ftreny/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workout",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "online-liftbrain-liftbrain",
    "name": "online.liftbrain/liftbrain",
    "namespace": "online.liftbrain",
    "title": "LiftBrain",
    "description": "AI strength coach: writes your program, reads your logged sets, food and health data, adjusts loads",
    "version": "0.1.2",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-16",
    "updatedOn": "2026-11-16",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://liftbrain.online/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      },
      {
        "type": "streamable-http",
        "url": "https://liftbrain.online/library",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/anetesa/liftbrain-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://liftbrain.online",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/online.liftbrain%2Fliftbrain/versions/0.1.2",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "online-yourhealthplatform-health",
    "name": "online.yourhealthplatform/health",
    "namespace": "online.yourhealthplatform",
    "title": "Your Health Platform",
    "description": "Your own lab results, wearables and health history, for your AI assistant to read and add to.",
    "version": "0.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-22",
    "updatedOn": "2026-12-22",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.yourhealthplatform.online/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://yourhealthplatform.online",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/online.yourhealthplatform%2Fhealth/versions/0.2.0",
    "matches": [
      {
        "source": "general",
        "term": "wearable",
        "field": "description",
        "text": "wearables",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "org-ghurt-ghurt",
    "name": "org.ghurt/ghurt",
    "namespace": "org.ghurt",
    "title": "ghurt",
    "description": "Query Garmin, Oura & Whoop sleep, HRV, recovery & training load from Claude or ChatGPT.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-13",
    "updatedOn": "2026-07-13",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://ghurt.org/v1/mcp?key={api_key}",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [
          "api_key"
        ],
        "secretUrlVariables": [
          "api_key"
        ]
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://ghurt.org",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/org.ghurt%2Fghurt/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "oura",
        "term": "Oura",
        "field": "description",
        "text": "Oura",
        "context": null
      },
      {
        "source": "whoop",
        "term": "WHOOP",
        "field": "description",
        "text": "Whoop",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "oura",
      "whoop",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "org-memoryapi-health",
    "name": "org.memoryapi/health",
    "namespace": "org.memoryapi",
    "title": "Health Data",
    "description": "Health data: NIH grants, WHO statistics, and genetic variants",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-06-11",
    "updatedOn": "2026-06-11",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://health.memoryapi.org/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/org.memoryapi%2Fhealth/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "title",
        "text": "Health Data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "org-openathlete-mcp",
    "name": "org.openathlete/mcp",
    "namespace": "org.openathlete",
    "title": "OpenAthlete",
    "description": "Endurance training: activities, load, zones, and workouts sent to Garmin, COROS and Suunto watches",
    "version": "1.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-03",
    "updatedOn": "2026-11-03",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.openathlete.org/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/openathleteorg/openathlete",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://docs.openathlete.org/docs/guides/ai-agents",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/org.openathlete%2Fmcp/versions/1.3.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "suunto",
        "term": "Suunto",
        "field": "description",
        "text": "Suunto",
        "context": null
      },
      {
        "source": "coros",
        "term": "COROS",
        "field": "description",
        "text": "COROS",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "suunto",
      "coros",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "org-sitfit-apple-health",
    "name": "org.sitfit/apple-health",
    "namespace": "org.sitfit",
    "title": "SitFit: Apple Health for AI",
    "description": "Your Apple Health data (Apple Watch, sleep, workouts, weight) in any AI chat. Needs SitFit iOS app",
    "version": "2.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-19",
    "updatedOn": "2026-12-19",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://sitfit.org/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://sitfit.org",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/org.sitfit%2Fapple-health/versions/2.0.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "name",
        "text": "apple health",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      },
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "Health data",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "plus-gym-gym-plus",
    "name": "plus.gym/gym-plus",
    "namespace": "plus.gym",
    "title": null,
    "description": "Connect ChatGPT or Claude to your Gym Plus account to log and review workouts with AI coaching.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-07-07",
    "updatedOn": "2026-07-07",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://gym.plus/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://gym.plus",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/plus.gym%2Fgym-plus/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "pro-ukfitness-personal-trainers",
    "name": "pro.ukfitness/personal-trainers",
    "namespace": "pro.ukfitness",
    "title": "UK Fitness Pro",
    "description": "Find UK personal trainers by location, speciality, gender and price, and read their public profiles.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-10-30",
    "updatedOn": "2026-10-30",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.ukfitness.pro/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://mcp.ukfitness.pro/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/pro.ukfitness%2Fpersonal-trainers/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "title",
        "text": "Fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ru-ironlog-fitness-tools",
    "name": "ru.ironlog/fitness-tools",
    "namespace": "ru.ironlog",
    "title": "IronLog — Дневник тренировок и 8 калькуляторов",
    "description": "Дневник IronLog: 8 калькуляторов (1ПМ, КБЖУ, блины, жир US Navy, DOTS, СКФ), гайды и ИИ-агент.",
    "version": "1.1.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-01",
    "updatedOn": "2026-12-01",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://ironlog.ru/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://ironlog.ru/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ru.ironlog%2Ffitness-tools/versions/1.1.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "name",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "ru-moyovsyo-diary",
    "name": "ru.moyovsyo/diary",
    "namespace": "ru.moyovsyo",
    "title": "Моё всё · Moyovsyo",
    "description": "Log sleep, meals, weight, habits, workouts and mood in a personal diary and explore trends. OAuth.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-24",
    "updatedOn": "2026-12-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://moyovsyo.ru/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://moyovsyo.ru",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/ru.moyovsyo%2Fdiary/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "run-stas-stas",
    "name": "run.stas/stas",
    "namespace": "run.stas",
    "title": "STAS Training Assistant for ChatGPT, Claude and Gemini",
    "description": "Connect ChatGPT, Claude or Gemini to your workouts via Intervals.icu: review, plan, log strength.",
    "version": "1.0.5",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-03",
    "updatedOn": "2026-12-03",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://stas.run/api/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://stas.run",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/run.stas%2Fstas/versions/1.0.5",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "site-fuelos-fuelos",
    "name": "site.fuelos/fuelos",
    "namespace": "site.fuelos",
    "title": null,
    "description": "Read and log fuelOS meals, supplement stack, daily check-ins, weight, and Apple Health metrics.",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-26",
    "updatedOn": "2026-11-26",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.fuelos.site/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://fuelos.site/connect",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/site.fuelos%2Ffuelos/versions/1.2.0",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "description",
        "text": "Apple Health",
        "context": null
      }
    ],
    "sources": [
      "apple-health"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "software-jointeffort-kit-kit",
    "name": "software.jointeffort.kit/kit",
    "namespace": "software.jointeffort.kit",
    "title": "Kit",
    "description": "Read-only access to your Kit gym app workouts, exercise history, progress and current routine.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-01",
    "updatedOn": "2026-12-01",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.kit.jointeffort.software/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://kit.jointeffort.software/assistant",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/software.jointeffort.kit%2Fkit/versions/1.0.0",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "store-maxfitness-shop",
    "name": "store.maxfitness/shop",
    "namespace": "store.maxfitness",
    "title": "Max Fitness Store",
    "description": "Greek sports supplement store: live product search, prices, stock and store info.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-18",
    "updatedOn": "2026-12-18",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://maxfitness.store/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://maxfitness.store",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/store.maxfitness%2Fshop/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "title",
        "text": "Fitness",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "studio-perfectdimension-intervals",
    "name": "studio.perfectdimension/intervals",
    "namespace": "studio.perfectdimension",
    "title": "Intervals",
    "description": "Run history, fitness trends, training schedule and coached workouts from the Intervals running app.",
    "version": "1.2.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-11-23",
    "updatedOn": "2026-11-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://api.intervals.perfectdimension.studio/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://perfectdimension.studio/intervals",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/studio.perfectdimension%2Fintervals/versions/1.2.0",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "tech-skeletonarmy-marrow",
    "name": "tech.skeletonarmy/marrow",
    "namespace": "tech.skeletonarmy",
    "title": "Marrow Health: self-hosted Apple Health MCP server",
    "description": "Connect AI to Apple Health, meals and workouts from Marrow on iPhone. Free, on your own server.",
    "version": "0.4.7",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-27",
    "updatedOn": "2026-12-27",
    "packages": [
      {
        "registryType": "pypi",
        "registryBaseUrl": null,
        "identifier": "marrow-mcp",
        "version": "0.4.7",
        "transport": "streamable-http",
        "transportUrl": "http://localhost:8800/mcp",
        "runtimeHint": "python",
        "environmentVariables": [],
        "secretEnvironmentVariables": [],
        "requiredEnvironmentVariables": [],
        "environmentValues": [],
        "runtimeArguments": [],
        "packageArguments": [],
        "facts": {
          "registry": "pypi",
          "url": "https://pypi.org/project/marrow-mcp/",
          "found": true,
          "latestVersion": "0.4.7",
          "lastPublished": "2026-12-27",
          "license": "MIT License",
          "licenseEvidence": "PyPI classifier \"License :: OSI Approved :: MIT License\"",
          "deprecated": null
        }
      }
    ],
    "remotes": [],
    "repositoryUrl": "https://github.com/MarrowHealth/marrow-mcp",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://marrowhealthapp.com/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/tech.skeletonarmy%2Fmarrow/versions/0.4.7",
    "matches": [
      {
        "source": "apple-health",
        "term": "Apple Health",
        "field": "title",
        "text": "Apple Health",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "apple-health",
      "general"
    ],
    "group": "apple-health",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "tools-pacing-mcp",
    "name": "tools.pacing/mcp",
    "namespace": "tools.pacing",
    "title": "Pacing Tools",
    "description": "Ask your AI about your fitness: activities and data from Garmin, COROS, Strava, GPX and more",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-24",
    "updatedOn": "2026-09-24",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.pacing.tools/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://pacing.tools/docs/mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/tools.pacing%2Fmcp/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "coros",
        "term": "COROS",
        "field": "description",
        "text": "COROS",
        "context": null
      },
      {
        "source": "strava",
        "term": "Strava",
        "field": "description",
        "text": "Strava",
        "context": null
      },
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "coros",
      "strava",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "training-stats-garmin",
    "name": "training.stats/garmin",
    "namespace": "training.stats",
    "title": "Garmin & Strava for Claude and ChatGPT",
    "description": "Read-only Garmin and Strava data for your AI: activities, sleep, HRV, readiness, training load.",
    "version": "1.0.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-09-21",
    "updatedOn": "2026-09-21",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://stats.training/mcp/{mcp_key}",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [
          "mcp_key"
        ],
        "secretUrlVariables": [
          "mcp_key"
        ]
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://stats.training/garmin-mcp",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/training.stats%2Fgarmin/versions/1.0.0",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "name",
        "text": "garmin",
        "context": null
      },
      {
        "source": "strava",
        "term": "Strava",
        "field": "title",
        "text": "Strava",
        "context": null
      },
      {
        "source": "general",
        "term": "HRV",
        "field": "description",
        "text": "HRV",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "strava",
      "general"
    ],
    "group": "several",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "training-trackside-trackside",
    "name": "training.trackside/trackside",
    "namespace": "training.trackside",
    "title": "Trackside Training",
    "description": "Read and plan your running training in Trackside: calendar, workouts, plans, race predictions.",
    "version": "1.0.1",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-01",
    "updatedOn": "2026-12-01",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://mcp.trackside.training/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://trackside.training/ai",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/training.trackside%2Ftrackside/versions/1.0.1",
    "matches": [
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "uk-org-tunnel-personal-sport-mcp",
    "name": "uk.org.tunnel/personal-sport-mcp",
    "namespace": "uk.org.tunnel",
    "title": "Sport Adviser",
    "description": "Garmin MCP server: workouts, sleep and recovery for ChatGPT, Claude, Gemini; workouts to your watch",
    "version": "1.0.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-12-16",
    "updatedOn": "2026-12-16",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://sportadviser.co.uk/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://github.com/yurievyuri/garmin-mcp-server",
    "repositorySource": "github",
    "repositorySubfolder": null,
    "websiteUrl": "https://sportadviser.co.uk/en",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/uk.org.tunnel%2Fpersonal-sport-mcp/versions/1.0.3",
    "matches": [
      {
        "source": "garmin",
        "term": "Garmin",
        "field": "description",
        "text": "Garmin",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "garmin",
      "general"
    ],
    "group": "garmin",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "uk-slate-hq-slate",
    "name": "uk.slate-hq/slate",
    "namespace": "uk.slate-hq",
    "title": null,
    "description": "Your own SLATE health data in your AI assistant: read, trend, plan and log. Never suggests a dose.",
    "version": "0.3.0",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-08-23",
    "updatedOn": "2026-08-23",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://ydyrdehcbyrfbnjqgdoi.functions.supabase.co/slate-mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": null,
    "repositorySource": null,
    "repositorySubfolder": null,
    "websiteUrl": "https://slate-hq.uk/mcp-connector/",
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/uk.slate-hq%2Fslate/versions/0.3.0",
    "matches": [
      {
        "source": "general",
        "term": "health data",
        "field": "description",
        "text": "health data",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  },
  {
    "slug": "xyz-perpvue-mcp",
    "name": "xyz.perpvue/mcp",
    "namespace": "xyz.perpvue",
    "title": "BearTrail",
    "description": "Query workouts, browse exercises, and explore fitness data from BearTrail",
    "version": "1.0.3",
    "versionRule": "registry isLatest",
    "status": "active",
    "statusMessage": null,
    "publishedOn": "2026-02-09",
    "updatedOn": "2026-02-09",
    "packages": [],
    "remotes": [
      {
        "type": "streamable-http",
        "url": "https://perpvue.xyz/mcp",
        "headers": [],
        "secretHeaders": [],
        "requiredHeaders": [],
        "headerValues": [],
        "urlVariables": [],
        "secretUrlVariables": []
      }
    ],
    "repositoryUrl": "https://gitlab.com/xihay/beartrail-mcp",
    "repositorySource": "gitlab",
    "repositorySubfolder": null,
    "websiteUrl": null,
    "registryEntryUrl": "https://registry.modelcontextprotocol.io/v0.1/servers/xyz.perpvue%2Fmcp/versions/1.0.3",
    "matches": [
      {
        "source": "general",
        "term": "fitness",
        "field": "description",
        "text": "fitness",
        "context": null
      },
      {
        "source": "general",
        "term": "workout",
        "field": "description",
        "text": "workouts",
        "context": null
      }
    ],
    "sources": [
      "general"
    ],
    "group": "general",
    "publisherIsVendor": false,
    "publisherEvidence": null
  }
];
