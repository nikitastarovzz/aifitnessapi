/**
 * Registry facts for open-source health and fitness packages.
 *
 * GENERATED — do not hand-edit. Produced by scripts/fetch-libraries.mjs from
 * the npm registry, pub.dev, PyPI, the GitHub REST API and a depth-1 git
 * fetch; refreshed weekly by .github/workflows/libraries.yml. Hand-written
 * notes per package live in src/data/librariesEditorial.ts.
 *
 * Every derived field carries the metadata it was read from (`*Evidence`,
 * `requiresSource`) and is null where the registry does not state it.
 * `repoStats` and `lastCommitOnDefaultBranch` carry their own check date,
 * because they can be older than LIBRARIES_FETCHED_ON when GitHub was not
 * reachable from the run that wrote this file.
 */

export type LibraryEcosystem = "npm" | "pub" | "pypi";
export type LibraryGroup = "react-native" | "capacitor-cordova" | "flutter" | "python";

export type Library = {
  slug: string;
  ecosystem: LibraryEcosystem;
  /** The exact registry name — what goes after npm install / pub add / pip install. */
  name: string;
  group: LibraryGroup;
  /** Why the package is on this list (curated in the generator). */
  why: string;
  registryUrl: string;
  description: string | null;
  latestVersion: string;
  /** YYYY-MM-DD the latest version was published (npm time, pub published, PyPI upload). */
  latestPublished: string;
  firstPublished: string;
  versionCount: number;
  license: string | null;
  licenseEvidence: string | null;
  repositoryUrl: string | null;
  homepage: string | null;
  platforms: string[] | null;
  platformsEvidence: string | null;
  /** Peer/runtime constraints exactly as the registry states them. */
  requires: Record<string, string> | null;
  requiresSource: string | null;
  deprecated: { source: string; message: string } | null;
  /** PyPI "Development Status" classifier, verbatim. */
  registryStatus: string | null;
  distTags: Record<string, string> | null;
  /** Stores / vendor APIs the registry description names. */
  wraps: string[] | null;
  wrapsEvidence: string | null;
  /** owner/repo as the registry metadata names it. */
  repo: string | null;
  /** owner/repo as GitHub reports it (differs after a rename). */
  repoFullName: string | null;
  repoStats: {
    stars: number | null;
    openIssues: number | null;
    /** GitHub pushed_at: a push to ANY branch or tag. */
    pushedAt: string | null;
    archived: boolean;
    checkedOn: string;
  } | null;
  lastCommitOnDefaultBranch: { date: string | null; sha: string; checkedOn: string } | null;
};

/** The date this file was last written from a successful run. */
export const LIBRARIES_FETCHED_ON = "2026-12-08";

/** Rows the generator expects; it refuses to write fewer. */
export const LIBRARIES_EXPECTED_ROWS = 20;

export const LIBRARIES: Library[] = [
  {
    "slug": "react-native-health",
    "ecosystem": "npm",
    "name": "react-native-health",
    "group": "react-native",
    "why": "The long-standing React Native bridge to Apple HealthKit, and the one this site's SDK release tracker follows.",
    "registryUrl": "https://www.npmjs.com/package/react-native-health",
    "description": "A React Native package to interact with Apple HealthKit",
    "latestVersion": "1.19.0",
    "latestPublished": "2024-10-15",
    "firstPublished": "2020-09-21",
    "versionCount": 40,
    "license": "MIT",
    "licenseEvidence": "package.json license",
    "repositoryUrl": "git+https://github.com/agencyenterprise/react-native-healthkit.git",
    "homepage": "https://github.com/agencyenterprise/react-native-healthkit#readme",
    "platforms": null,
    "platformsEvidence": null,
    "requires": {
      "react-native": ">=0.67.3"
    },
    "requiresSource": "package.json peerDependencies",
    "deprecated": null,
    "registryStatus": null,
    "distTags": {
      "latest": "1.19.0"
    },
    "wraps": [
      "Apple HealthKit"
    ],
    "wrapsEvidence": "registry description: \"A React Native package to interact with Apple HealthKit\"",
    "repo": "agencyenterprise/react-native-healthkit",
    "repoFullName": "agencyenterprise/react-native-health",
    "repoStats": {
      "stars": 1163,
      "openIssues": 156,
      "pushedAt": "2026-04-27",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2024-10-15",
      "sha": "84d946aad6f2",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "kingstinct-react-native-healthkit",
    "ecosystem": "npm",
    "name": "@kingstinct/react-native-healthkit",
    "group": "react-native",
    "why": "The other React Native HealthKit binding, typed close to Apple's own identifiers — the usual alternative to react-native-health.",
    "registryUrl": "https://www.npmjs.com/package/@kingstinct/react-native-healthkit",
    "description": "React Native bindings for HealthKit",
    "latestVersion": "16.2.0",
    "latestPublished": "2026-10-12",
    "firstPublished": "2019-02-19",
    "versionCount": 103,
    "license": "MIT",
    "licenseEvidence": "package.json license",
    "repositoryUrl": "git+https://github.com/kingstinct/react-native-healthkit.git",
    "homepage": "https://github.com/kingstinct/react-native-healthkit#readme",
    "platforms": null,
    "platformsEvidence": null,
    "requires": {
      "react": ">=19",
      "react-native": ">=0.79",
      "react-native-nitro-modules": ">=0.35"
    },
    "requiresSource": "package.json peerDependencies",
    "deprecated": null,
    "registryStatus": null,
    "distTags": {
      "latest": "16.2.0"
    },
    "wraps": [
      "Apple HealthKit"
    ],
    "wrapsEvidence": "registry description: \"React Native bindings for HealthKit\"",
    "repo": "kingstinct/react-native-healthkit",
    "repoFullName": "kingstinct/react-native-healthkit",
    "repoStats": {
      "stars": 722,
      "openIssues": 20,
      "pushedAt": "2026-12-03",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-12-03",
      "sha": "8a7196fbb830",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "react-native-health-connect",
    "ecosystem": "npm",
    "name": "react-native-health-connect",
    "group": "react-native",
    "why": "The React Native wrapper for Android Health Connect; since v4 it also carries the Expo config plugin.",
    "registryUrl": "https://www.npmjs.com/package/react-native-health-connect",
    "description": "React native library for health connect (Android only)",
    "latestVersion": "5.0.0",
    "latestPublished": "2026-12-03",
    "firstPublished": "2022-05-11",
    "versionCount": 84,
    "license": "MIT",
    "licenseEvidence": "package.json license",
    "repositoryUrl": "git+https://github.com/matinzd/react-native-health-connect.git",
    "homepage": "https://github.com/matinzd/react-native-health-connect#readme",
    "platforms": [
      "android"
    ],
    "platformsEvidence": "registry description: \"React native library for health connect (Android only)\"",
    "requires": {
      "expo": "*",
      "react": "*",
      "react-native": "*",
      "@expo/config-plugins": ">= 6.0.2"
    },
    "requiresSource": "package.json peerDependencies",
    "deprecated": null,
    "registryStatus": null,
    "distTags": {
      "alpha": "0.1.0-alpha.8",
      "latest": "5.0.0",
      "next": "5.0.0-next.g954ee1c"
    },
    "wraps": [
      "Health Connect"
    ],
    "wrapsEvidence": "registry description: \"React native library for health connect (Android only)\"",
    "repo": "matinzd/react-native-health-connect",
    "repoFullName": "matinzd/react-native-health-connect",
    "repoStats": {
      "stars": 426,
      "openIssues": 11,
      "pushedAt": "2026-12-07",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-12-07",
      "sha": "954ee1c20029",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "expo-health-connect",
    "ecosystem": "npm",
    "name": "expo-health-connect",
    "group": "react-native",
    "why": "Still in many Expo app.json files. Deprecated in the registry and merged into react-native-health-connect v4 — the page exists to say how to remove it.",
    "registryUrl": "https://www.npmjs.com/package/expo-health-connect",
    "description": "Expo config plugin for react-native-health-connect",
    "latestVersion": "0.1.1",
    "latestPublished": "2024-07-31",
    "firstPublished": "2024-06-30",
    "versionCount": 2,
    "license": "MIT",
    "licenseEvidence": "package.json license",
    "repositoryUrl": "git+https://github.com/matinzd/expo-health-connect.git",
    "homepage": "https://github.com/matinzd/expo-health-connect#readme",
    "platforms": null,
    "platformsEvidence": null,
    "requires": {
      "expo": "*",
      "react": "*",
      "react-native": "*"
    },
    "requiresSource": "package.json peerDependencies",
    "deprecated": {
      "source": "npm deprecation message on the latest version",
      "message": "Merged into react-native-health-connect v4 — remove this package, replace the expo-health-connect entry in your app.json plugins array with react-native-health-connect, then re-run expo prebuild --clean. See https://github.com/matinzd/react-native-health-connect"
    },
    "registryStatus": null,
    "distTags": {
      "latest": "0.1.1"
    },
    "wraps": null,
    "wrapsEvidence": null,
    "repo": "matinzd/expo-health-connect",
    "repoFullName": "matinzd/expo-health-connect",
    "repoStats": {
      "stars": 15,
      "openIssues": 1,
      "pushedAt": "2026-08-01",
      "archived": true,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-08-01",
      "sha": "36856dff8cfc",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "react-native-google-fit",
    "ecosystem": "npm",
    "name": "react-native-google-fit",
    "group": "react-native",
    "why": "The React Native bridge to the Google Fit Android API, which Google has deprecated in favour of Health Connect.",
    "registryUrl": "https://www.npmjs.com/package/react-native-google-fit",
    "description": "A React Native bridge module for interacting with Google Fit",
    "latestVersion": "0.22.1",
    "latestPublished": "2025-10-08",
    "firstPublished": "2017-01-12",
    "versionCount": 72,
    "license": "MIT",
    "licenseEvidence": "package.json license",
    "repositoryUrl": "git+https://github.com/StasDoskalenko/react-native-google-fit.git",
    "homepage": "https://github.com/StasDoskalenko/react-native-google-fit#readme",
    "platforms": null,
    "platformsEvidence": null,
    "requires": {
      "expo": "*",
      "react-native": ">=0.60.0"
    },
    "requiresSource": "package.json peerDependencies",
    "deprecated": null,
    "registryStatus": null,
    "distTags": {
      "latest": "0.22.1"
    },
    "wraps": [
      "Google Fit"
    ],
    "wrapsEvidence": "registry description: \"A React Native bridge module for interacting with Google Fit\"",
    "repo": "StasDoskalenko/react-native-google-fit",
    "repoFullName": "StasDoskalenko/react-native-google-fit",
    "repoStats": {
      "stars": 373,
      "openIssues": 6,
      "pushedAt": "2026-11-13",
      "archived": true,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-11-13",
      "sha": "244504d70390",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "capacitor-health",
    "ecosystem": "npm",
    "name": "capacitor-health",
    "group": "capacitor-cordova",
    "why": "A Capacitor plugin over both Apple Health and Health Connect, derived in part from cordova-plugin-health.",
    "registryUrl": "https://www.npmjs.com/package/capacitor-health",
    "description": "Capacitor plugin for Apple Health and Google Health Connect",
    "latestVersion": "8.4.0",
    "latestPublished": "2026-09-23",
    "firstPublished": "2024-10-02",
    "versionCount": 23,
    "license": "MIT",
    "licenseEvidence": "package.json license",
    "repositoryUrl": "git+https://github.com/mley/capacitor-health.git",
    "homepage": "https://github.com/mley/capacitor-health#readme",
    "platforms": [
      "ios",
      "android"
    ],
    "platformsEvidence": "package.json \"capacitor\" keys: ios, android",
    "requires": {
      "@capacitor/core": ">=8.0.0"
    },
    "requiresSource": "package.json peerDependencies",
    "deprecated": null,
    "registryStatus": null,
    "distTags": {
      "latest": "8.4.0"
    },
    "wraps": [
      "Apple HealthKit",
      "Health Connect"
    ],
    "wrapsEvidence": "registry description: \"Capacitor plugin for Apple Health and Google Health Connect\"",
    "repo": "mley/capacitor-health",
    "repoFullName": "mley/capacitor-health",
    "repoStats": {
      "stars": 20,
      "openIssues": 6,
      "pushedAt": "2026-09-23",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-09-23",
      "sha": "7666a54bf3a2",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "capgo-capacitor-health",
    "ecosystem": "npm",
    "name": "@capgo/capacitor-health",
    "group": "capacitor-cordova",
    "why": "Capgo's Capacitor plugin over HealthKit and Health Connect — the other cross-platform choice for Capacitor apps.",
    "registryUrl": "https://www.npmjs.com/package/@capgo/capacitor-health",
    "description": "Capacitor plugin to interact with data from Apple HealthKit and Health Connect",
    "latestVersion": "9.0.0",
    "latestPublished": "2026-12-01",
    "firstPublished": "2025-09-24",
    "versionCount": 119,
    "license": "MPL-2.0",
    "licenseEvidence": "package.json license",
    "repositoryUrl": "git+https://github.com/Cap-go/capacitor-health.git",
    "homepage": "https://capgo.app/docs/plugins/health/",
    "platforms": [
      "ios",
      "android"
    ],
    "platformsEvidence": "package.json \"capacitor\" keys: ios, android",
    "requires": {
      "@capacitor/core": "^9.0.0"
    },
    "requiresSource": "package.json peerDependencies",
    "deprecated": null,
    "registryStatus": null,
    "distTags": {
      "latest": "9.0.0"
    },
    "wraps": [
      "Apple HealthKit",
      "Health Connect"
    ],
    "wrapsEvidence": "registry description: \"Capacitor plugin to interact with data from Apple HealthKit and Health Connect\"",
    "repo": "Cap-go/capacitor-health",
    "repoFullName": "Cap-go/capacitor-health",
    "repoStats": {
      "stars": 34,
      "openIssues": 3,
      "pushedAt": "2026-12-01",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-12-01",
      "sha": "e3b05bad7c29",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "perfood-capacitor-healthkit",
    "ecosystem": "npm",
    "name": "@perfood/capacitor-healthkit",
    "group": "capacitor-cordova",
    "why": "An iOS-only Capacitor plugin for HealthKit, still found in older Ionic projects.",
    "registryUrl": "https://www.npmjs.com/package/@perfood/capacitor-healthkit",
    "description": "Capacitor plugin to read data from and write data to Apple Health",
    "latestVersion": "1.3.2",
    "latestPublished": "2025-02-13",
    "firstPublished": "2022-05-02",
    "versionCount": 14,
    "license": "MIT",
    "licenseEvidence": "package.json license",
    "repositoryUrl": "git+https://github.com/perfood/capacitor-healthkit.git",
    "homepage": "https://github.com/perfood/capacitor-healthkit#readme",
    "platforms": [
      "ios"
    ],
    "platformsEvidence": "package.json \"capacitor\" keys: ios",
    "requires": {
      "@capacitor/core": "^4.0.0"
    },
    "requiresSource": "package.json peerDependencies",
    "deprecated": null,
    "registryStatus": null,
    "distTags": {
      "beta": "1.1.0-2",
      "next": "2.0.0-alpha.2",
      "latest": "1.3.2"
    },
    "wraps": [
      "Apple HealthKit"
    ],
    "wrapsEvidence": "registry description: \"Capacitor plugin to read data from and write data to Apple Health\"",
    "repo": "perfood/capacitor-healthkit",
    "repoFullName": "perfood/capacitor-healthkit",
    "repoStats": {
      "stars": 87,
      "openIssues": 13,
      "pushedAt": "2025-02-13",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2025-02-13",
      "sha": "59a6dedd4158",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "cordova-plugin-health",
    "ecosystem": "npm",
    "name": "cordova-plugin-health",
    "group": "capacitor-cordova",
    "why": "The Cordova plugin over HealthKit and Health Connect, published since 2016 and documented for manual use under Capacitor.",
    "registryUrl": "https://www.npmjs.com/package/cordova-plugin-health",
    "description": "A plugin that abstracts fitness and health repositories like Apple HealthKit or Google Health Connect",
    "latestVersion": "3.3.2",
    "latestPublished": "2026-10-27",
    "firstPublished": "2016-01-12",
    "versionCount": 52,
    "license": "MIT",
    "licenseEvidence": "package.json license",
    "repositoryUrl": "git+https://github.com/dariosalvi78/cordova-plugin-health.git",
    "homepage": "https://github.com/dariosalvi78/cordova-plugin-health",
    "platforms": [
      "android",
      "ios"
    ],
    "platformsEvidence": "package.json engines.cordovaDependencies names cordova-android, cordova-ios",
    "requires": {
      "cordova": ">12.0.0",
      "cordova-ios": ">7.0.0",
      "cordova-android": ">12.0.0"
    },
    "requiresSource": "package.json engines.cordovaDependencies[\"3.0.0\"]",
    "deprecated": null,
    "registryStatus": null,
    "distTags": {
      "latest": "3.3.2"
    },
    "wraps": [
      "Apple HealthKit",
      "Health Connect"
    ],
    "wrapsEvidence": "registry description: \"A plugin that abstracts fitness and health repositories like Apple HealthKit or Google Health Connect\"",
    "repo": "dariosalvi78/cordova-plugin-health",
    "repoFullName": "dariosalvi78/cordova-plugin-health",
    "repoStats": {
      "stars": 193,
      "openIssues": 19,
      "pushedAt": "2026-11-12",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-11-12",
      "sha": "eb85a7a76be6",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "flutter-health",
    "ecosystem": "pub",
    "name": "health",
    "group": "flutter",
    "why": "The Flutter plugin over HealthKit and Health Connect most Flutter health apps start from.",
    "registryUrl": "https://pub.dev/packages/health",
    "description": "Wrapper for Apple's HealthKit on iOS and Google's Health Connect on Android.",
    "latestVersion": "14.0.0",
    "latestPublished": "2026-11-20",
    "firstPublished": "2019-11-08",
    "versionCount": 92,
    "license": "MIT",
    "licenseEvidence": "pub.dev tags: license:mit",
    "repositoryUrl": "https://github.com/carp-dk/carp-health-flutter",
    "homepage": "https://github.com/carp-dk/carp-health-flutter",
    "platforms": [
      "android",
      "ios"
    ],
    "platformsEvidence": "pubspec flutter.plugin.platforms: android, ios",
    "requires": {
      "sdk": ">=3.12.0 <4.0.0",
      "flutter": ">=3.44.0"
    },
    "requiresSource": "pubspec environment",
    "deprecated": null,
    "registryStatus": null,
    "distTags": null,
    "wraps": [
      "Apple HealthKit",
      "Health Connect"
    ],
    "wrapsEvidence": "registry description: \"Wrapper for Apple's HealthKit on iOS and Google's Health Connect on Android.\"",
    "repo": "carp-dk/carp-health-flutter",
    "repoFullName": "carp-dk/carp-health-flutter",
    "repoStats": {
      "stars": 43,
      "openIssues": 188,
      "pushedAt": "2026-11-20",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-11-20",
      "sha": "3c9bb3bc6541",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "health-connector",
    "ecosystem": "pub",
    "name": "health_connector",
    "group": "flutter",
    "why": "A newer Flutter SDK over HealthKit and Health Connect, first published in November 2025 — the alternative to `health`.",
    "registryUrl": "https://pub.dev/packages/health_connector",
    "description": "The most comprehensive Flutter health SDK for seamless iOS HealthKit and Android Health Connect integration.",
    "latestVersion": "3.15.0",
    "latestPublished": "2026-11-23",
    "firstPublished": "2025-11-23",
    "versionCount": 44,
    "license": "MIT",
    "licenseEvidence": "pub.dev tags: license:mit",
    "repositoryUrl": "https://github.com/fam-tung-lam/health_connector/tree/main/packages/health_connector",
    "homepage": "https://github.com/fam-tung-lam/health_connector",
    "platforms": [
      "android",
      "ios"
    ],
    "platformsEvidence": "pub.dev platform tags: platform:android, platform:ios",
    "requires": {
      "sdk": "^3.10.0",
      "flutter": ">=3.38.0"
    },
    "requiresSource": "pubspec environment",
    "deprecated": null,
    "registryStatus": null,
    "distTags": null,
    "wraps": [
      "Apple HealthKit",
      "Health Connect"
    ],
    "wrapsEvidence": "registry description: \"The most comprehensive Flutter health SDK for seamless iOS HealthKit and Android Health Connect integration.\"",
    "repo": "fam-tung-lam/health_connector",
    "repoFullName": "fam-tung-lam/health_connector",
    "repoStats": {
      "stars": 16,
      "openIssues": 8,
      "pushedAt": "2026-11-23",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-11-23",
      "sha": "d99789e29461",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "health-kit-reporter",
    "ecosystem": "pub",
    "name": "health_kit_reporter",
    "group": "flutter",
    "why": "An iOS-only Flutter wrapper around the HealthKitReporter CocoaPods library.",
    "registryUrl": "https://pub.dev/packages/health_kit_reporter",
    "description": "Reads, writes and observes Apple Health data on iOS through HealthKit, wrapping the Swift library HealthKitReporter.",
    "latestVersion": "3.0.0",
    "latestPublished": "2026-10-09",
    "firstPublished": "2020-11-20",
    "versionCount": 31,
    "license": "MIT",
    "licenseEvidence": "pub.dev tags: license:mit",
    "repositoryUrl": "https://github.com/kvs-coder/health_kit_reporter",
    "homepage": "https://github.com/kvs-coder/health_kit_reporter",
    "platforms": [
      "ios"
    ],
    "platformsEvidence": "pubspec flutter.plugin.platforms: ios",
    "requires": {
      "sdk": ">=3.5.0 <4.0.0",
      "flutter": ">=3.44.0"
    },
    "requiresSource": "pubspec environment",
    "deprecated": null,
    "registryStatus": null,
    "distTags": null,
    "wraps": [
      "Apple HealthKit"
    ],
    "wrapsEvidence": "registry description: \"Reads, writes and observes Apple Health data on iOS through HealthKit, wrapping the Swift library HealthKitReporter.\"",
    "repo": "kvs-coder/health_kit_reporter",
    "repoFullName": "kvs-coder/health_kit_reporter",
    "repoStats": {
      "stars": 37,
      "openIssues": 2,
      "pushedAt": "2026-10-10",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-10-10",
      "sha": "6dba9c5af44e",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "flutter-health-connect",
    "ecosystem": "pub",
    "name": "flutter_health_connect",
    "group": "flutter",
    "why": "A Health Connect-only Flutter plugin that still turns up in search results and older projects.",
    "registryUrl": "https://pub.dev/packages/flutter_health_connect",
    "description": "Flutter plugin for Google Health Connect integration. Health Connect gives you a simple way to store and connect the data between your health and fitness apps.",
    "latestVersion": "1.2.3",
    "latestPublished": "2023-03-08",
    "firstPublished": "2023-01-20",
    "versionCount": 15,
    "license": "MIT",
    "licenseEvidence": "pub.dev tags: license:mit",
    "repositoryUrl": "https://github.com/duynguyen242/flutter_health_connect",
    "homepage": "https://github.com/duynguyen242/flutter_health_connect",
    "platforms": [
      "android",
      "ios"
    ],
    "platformsEvidence": "pubspec flutter.plugin.platforms: android, ios",
    "requires": {
      "sdk": ">=2.17.0 <3.0.0",
      "flutter": ">=2.5.0"
    },
    "requiresSource": "pubspec environment",
    "deprecated": null,
    "registryStatus": null,
    "distTags": null,
    "wraps": [
      "Health Connect"
    ],
    "wrapsEvidence": "registry description: \"Flutter plugin for Google Health Connect integration. Health Connect gives you a simple way to store and connect the data between your health and fitness apps.\"",
    "repo": "duynguyen242/flutter_health_connect",
    "repoFullName": "imdzx/flutter_health_connect",
    "repoStats": {
      "stars": 4,
      "openIssues": 18,
      "pushedAt": "2024-07-29",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2023-07-04",
      "sha": "d35ff4c4b0d6",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "garminconnect",
    "ecosystem": "pypi",
    "name": "garminconnect",
    "group": "python",
    "why": "The Python client most people reach for to read their own Garmin Connect data.",
    "registryUrl": "https://pypi.org/project/garminconnect/",
    "description": "Python 3 API wrapper for Garmin Connect",
    "latestVersion": "0.3.22",
    "latestPublished": "2026-12-06",
    "firstPublished": "2020-01-04",
    "versionCount": 115,
    "license": "MIT",
    "licenseEvidence": "PyPI license field",
    "repositoryUrl": "https://github.com/cyberjunky/python-garminconnect",
    "homepage": "https://github.com/cyberjunky/python-garminconnect",
    "platforms": null,
    "platformsEvidence": null,
    "requires": {
      "python": ">=3.12"
    },
    "requiresSource": "PyPI requires_python",
    "deprecated": null,
    "registryStatus": "Development Status :: 5 - Production/Stable",
    "distTags": null,
    "wraps": [
      "Garmin Connect"
    ],
    "wrapsEvidence": "registry description: \"Python 3 API wrapper for Garmin Connect\"",
    "repo": "cyberjunky/python-garminconnect",
    "repoFullName": "cyberjunky/python-garminconnect",
    "repoStats": {
      "stars": 3313,
      "openIssues": 6,
      "pushedAt": "2026-12-06",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-12-06",
      "sha": "453af0623179",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "garth",
    "ecosystem": "pypi",
    "name": "garth",
    "group": "python",
    "why": "The Garmin auth library garminconnect used to depend on; its README now declares it deprecated.",
    "registryUrl": "https://pypi.org/project/garth/",
    "description": "Garmin SSO auth + Connect client",
    "latestVersion": "0.8.0",
    "latestPublished": "2026-03-28",
    "firstPublished": "2023-07-05",
    "versionCount": 125,
    "license": "MIT",
    "licenseEvidence": "PyPI license field",
    "repositoryUrl": "https://github.com/matin/garth",
    "homepage": "https://github.com/matin/garth",
    "platforms": null,
    "platformsEvidence": null,
    "requires": {
      "python": ">=3.10"
    },
    "requiresSource": "PyPI requires_python",
    "deprecated": null,
    "registryStatus": "Development Status :: 7 - Inactive",
    "distTags": null,
    "wraps": [
      "Garmin Connect"
    ],
    "wrapsEvidence": "registry description: \"Garmin SSO auth + Connect client\"",
    "repo": "matin/garth",
    "repoFullName": "matin/garth",
    "repoStats": {
      "stars": 821,
      "openIssues": 12,
      "pushedAt": "2026-06-09",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-03-28",
      "sha": "f99159a15c4c",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "stravalib",
    "ecosystem": "pypi",
    "name": "stravalib",
    "group": "python",
    "why": "The Python client for the Strava V3 API.",
    "registryUrl": "https://pypi.org/project/stravalib/",
    "description": "A Python package that makes it easy to access and download data from the Strava V3 REST API.",
    "latestVersion": "2.6.0",
    "latestPublished": "2026-08-27",
    "firstPublished": "2013-04-06",
    "versionCount": 45,
    "license": "Apache-2.0",
    "licenseEvidence": "PyPI license_expression",
    "repositoryUrl": "https://github.com/stravalib/stravalib",
    "homepage": null,
    "platforms": null,
    "platformsEvidence": null,
    "requires": {
      "python": ">=3.11"
    },
    "requiresSource": "PyPI requires_python",
    "deprecated": null,
    "registryStatus": "Development Status :: 5 - Production/Stable",
    "distTags": null,
    "wraps": [
      "Strava API"
    ],
    "wrapsEvidence": "registry description: \"A Python package that makes it easy to access and download data from the Strava V3 REST API.\"",
    "repo": "stravalib/stravalib",
    "repoFullName": "stravalib/stravalib",
    "repoStats": {
      "stars": 1002,
      "openIssues": 21,
      "pushedAt": "2026-12-01",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-11-24",
      "sha": "2d95f284cb3d",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "oura-ring",
    "ecosystem": "pypi",
    "name": "oura-ring",
    "group": "python",
    "why": "A Python client for the Oura API v2 with an OAuth2 helper.",
    "registryUrl": "https://pypi.org/project/oura-ring/",
    "description": "Python client for the Oura API v2 with OAuth2 support.",
    "latestVersion": "1.0.2",
    "latestPublished": "2026-11-09",
    "firstPublished": "2022-09-02",
    "versionCount": 6,
    "license": "MIT",
    "licenseEvidence": "PyPI license field",
    "repositoryUrl": "https://github.com/hedgertronic/oura-ring",
    "homepage": "https://github.com/hedgertronic/oura-ring",
    "platforms": null,
    "platformsEvidence": null,
    "requires": {
      "python": ">=3.12"
    },
    "requiresSource": "PyPI requires_python",
    "deprecated": null,
    "registryStatus": "Development Status :: 5 - Production/Stable",
    "distTags": null,
    "wraps": [
      "Oura API"
    ],
    "wrapsEvidence": "registry description: \"Python client for the Oura API v2 with OAuth2 support.\"",
    "repo": "hedgertronic/oura-ring",
    "repoFullName": "hedgertronic/oura-ring",
    "repoStats": {
      "stars": 91,
      "openIssues": 2,
      "pushedAt": "2026-11-14",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2026-11-09",
      "sha": "50ecd2499f6a",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "oura-python",
    "ecosystem": "pypi",
    "name": "oura",
    "group": "python",
    "why": "The older Python Oura client (repository python-ouraring), whose maintainer is asking for someone to take it over.",
    "registryUrl": "https://pypi.org/project/oura/",
    "description": "Oura API client",
    "latestVersion": "1.3.0",
    "latestPublished": "2024-04-23",
    "firstPublished": "2019-01-08",
    "versionCount": 5,
    "license": "MIT License",
    "licenseEvidence": "PyPI classifier \"License :: OSI Approved :: MIT License\"",
    "repositoryUrl": "https://github.com/turing-complet/python-ouraring",
    "homepage": "https://github.com/turing-complet/python-ouraring",
    "platforms": null,
    "platformsEvidence": null,
    "requires": {
      "python": ">=3.8"
    },
    "requiresSource": "PyPI requires_python",
    "deprecated": null,
    "registryStatus": null,
    "distTags": null,
    "wraps": [
      "Oura API"
    ],
    "wrapsEvidence": "registry description: \"Oura API client\"",
    "repo": "turing-complet/python-ouraring",
    "repoFullName": "turing-complet/python-ouraring",
    "repoStats": {
      "stars": 144,
      "openIssues": 7,
      "pushedAt": "2024-04-23",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2024-04-23",
      "sha": "35fd39c1b1ad",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "python-fitbit",
    "ecosystem": "pypi",
    "name": "fitbit",
    "group": "python",
    "why": "The python-fitbit client for the legacy Fitbit Web API, which Google is retiring in favour of the Google Health API.",
    "registryUrl": "https://pypi.org/project/fitbit/",
    "description": "Fitbit API Wrapper.",
    "latestVersion": "0.3.1",
    "latestPublished": "2019-05-24",
    "firstPublished": "2012-10-15",
    "versionCount": 14,
    "license": "Apache 2.0",
    "licenseEvidence": "PyPI license field",
    "repositoryUrl": "https://github.com/orcasgit/python-fitbit",
    "homepage": "https://github.com/orcasgit/python-fitbit",
    "platforms": null,
    "platformsEvidence": null,
    "requires": null,
    "requiresSource": null,
    "deprecated": null,
    "registryStatus": null,
    "distTags": null,
    "wraps": [
      "Fitbit Web API"
    ],
    "wrapsEvidence": "registry description: \"Fitbit API Wrapper.\"",
    "repo": "orcasgit/python-fitbit",
    "repoFullName": "orcasgit/python-fitbit",
    "repoStats": {
      "stars": 632,
      "openIssues": 61,
      "pushedAt": "2024-07-23",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2019-08-12",
      "sha": "6a0a7cba26c2",
      "checkedOn": "2026-12-08"
    }
  },
  {
    "slug": "withings-api",
    "ecosystem": "pypi",
    "name": "withings-api",
    "group": "python",
    "why": "A Python client for the Withings Health API using OAuth 2.0.",
    "registryUrl": "https://pypi.org/project/withings-api/",
    "description": "Library for the Withings API",
    "latestVersion": "2.4.0",
    "latestPublished": "2022-02-08",
    "firstPublished": "2019-10-06",
    "versionCount": 27,
    "license": "MIT",
    "licenseEvidence": "PyPI license field",
    "repositoryUrl": "https://github.com/vangorra/python_withings_api",
    "homepage": "https://github.com/vangorra/python_withings_api",
    "platforms": null,
    "platformsEvidence": null,
    "requires": {
      "python": ">=3.6,<4.0"
    },
    "requiresSource": "PyPI requires_python",
    "deprecated": null,
    "registryStatus": null,
    "distTags": null,
    "wraps": [
      "Withings API"
    ],
    "wrapsEvidence": "registry description: \"Library for the Withings API\"",
    "repo": "vangorra/python_withings_api",
    "repoFullName": "vangorra/python_withings_api",
    "repoStats": {
      "stars": 112,
      "openIssues": 10,
      "pushedAt": "2022-04-22",
      "archived": false,
      "checkedOn": "2026-12-08"
    },
    "lastCommitOnDefaultBranch": {
      "date": "2022-03-05",
      "sha": "69c21c32449b",
      "checkedOn": "2026-12-08"
    }
  }
];
