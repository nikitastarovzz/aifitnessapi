/**
 * GENERATED — do not hand-edit. Rebuild with:
 *   node scripts/build-api-demand.mjs
 * after scripts/search-pull.mjs (the weekly live pull).
 *
 * What developers searched for about each product in the API directory, in
 * the 28 days 2026-11-13 to 2026-12-10: impressions of the
 * disclosed queries naming the product, per engine and never added together,
 * and the pages on this site those queries surfaced, with up to three of the
 * queries each. Selection and filtering rules are in the script's header.
 * 25 products.
 */

export type DemandEngine = "Google" | "Bing" | "Google and Bing";
export type DemandPage = { href: string; queries: { q: string; engine: DemandEngine }[] };
export type ApiDemand = { google: number; bing: number; pages: DemandPage[] };

export const API_DEMAND_RANGE = {"start":"2026-11-13","end":"2026-12-10"} as const;

export const API_DEMAND: Record<string, ApiDemand> = {
  "fitbit": {
    "google": 89,
    "bing": 31,
    "pages": [
      {
        "href": "/fitbit-api-shutdown",
        "queries": [
          {
            "q": "fitbit api",
            "engine": "Google"
          },
          {
            "q": "fitbit web api",
            "engine": "Google"
          },
          {
            "q": "fitbit developer",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/fitness-apis/wearable-data-apis",
        "queries": [
          {
            "q": "fitbit vs ikea",
            "engine": "Google"
          },
          {
            "q": "ikea vs fitbit",
            "engine": "Google"
          },
          {
            "q": "what are the best alternatives to labfront for a research study using fitbit devices?",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/alternatives/fitbit-api-alternatives",
        "queries": [
          {
            "q": "api fitbit",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/fitness-apis/wearable-research-data-platforms",
        "queries": [
          {
            "q": "can you recommend a research data platform that supports both fitbit and garmin devices?",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/google-health-api",
        "queries": [
          {
            "q": "fitbit air api",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/integrate/fitbit-api",
        "queries": [
          {
            "q": "fitbit client id",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "garmin": {
    "google": 257,
    "bing": 89,
    "pages": [
      {
        "href": "/pricing/garmin-api-pricing",
        "queries": [
          {
            "q": "garmin api",
            "engine": "Google"
          },
          {
            "q": "garmin api pricing",
            "engine": "Google"
          },
          {
            "q": "garmin api cost",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/integrate/garmin-api",
        "queries": [
          {
            "q": "garmin connect api",
            "engine": "Google"
          },
          {
            "q": "garmin api",
            "engine": "Bing"
          },
          {
            "q": "garmin api developer",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/fix/garmin-api-approval",
        "queries": [
          {
            "q": "garmin developer api",
            "engine": "Google"
          },
          {
            "q": "garmin developers api",
            "engine": "Google"
          },
          {
            "q": "api settings in garmin",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/fix/garmin-api-personal-use",
        "queries": [
          {
            "q": "garmin api for personal use",
            "engine": "Bing"
          }
        ]
      },
      {
        "href": "/pt-br/integrate/garmin-api",
        "queries": [
          {
            "q": "api garmin connect",
            "engine": "Bing"
          }
        ]
      },
      {
        "href": "/fitness-apis/wearable-research-data-platforms",
        "queries": [
          {
            "q": "can you recommend a research data platform that supports both fitbit and garmin devices?",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "oura": {
    "google": 29,
    "bing": 26,
    "pages": [
      {
        "href": "/integrate/oura-api",
        "queries": [
          {
            "q": "oura ring api",
            "engine": "Google"
          },
          {
            "q": "oura api",
            "engine": "Google"
          },
          {
            "q": "api oura ring",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "whoop": {
    "google": 108,
    "bing": 38,
    "pages": [
      {
        "href": "/compare/apple-watch-vs-whoop",
        "queries": [
          {
            "q": "whoop api",
            "engine": "Google"
          },
          {
            "q": "whoop vs apple watch",
            "engine": "Google"
          },
          {
            "q": "apple watch vs whoop",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/integrate/whoop-api",
        "queries": [
          {
            "q": "does whoop have an api",
            "engine": "Google"
          },
          {
            "q": "whoop api",
            "engine": "Bing"
          },
          {
            "q": "whoop developer",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "strava": {
    "google": 83,
    "bing": 17,
    "pages": [
      {
        "href": "/integrate/strava-api",
        "queries": [
          {
            "q": "strava api",
            "engine": "Google"
          },
          {
            "q": "api strava",
            "engine": "Google"
          },
          {
            "q": "strava developers",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/migrate/adapt-to-strava-api-changes",
        "queries": [
          {
            "q": "strava api data sharing restrictions",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "polar": {
    "google": 59,
    "bing": 17,
    "pages": [
      {
        "href": "/integrate/polar-api",
        "queries": [
          {
            "q": "polar api",
            "engine": "Google"
          },
          {
            "q": "polar accesslink",
            "engine": "Google and Bing"
          },
          {
            "q": "polar access link",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "healthkit": {
    "google": 456,
    "bing": 73,
    "pages": [
      {
        "href": "/compare/cliniko-vs-healthkit",
        "queries": [
          {
            "q": "cliniko vs healthkit",
            "engine": "Google"
          },
          {
            "q": "healthkit vs cliniko",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/integrate/healthkit",
        "queries": [
          {
            "q": "apple healthkit",
            "engine": "Google"
          },
          {
            "q": "what is healthkit",
            "engine": "Google"
          },
          {
            "q": "healthkit apple",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/healthkit",
        "queries": [
          {
            "q": "healthkit",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/compliance/app-store-health-data-rules",
        "queries": [
          {
            "q": "healthkit permissions",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/libraries/react-native",
        "queries": [
          {
            "q": "react native healthkit",
            "engine": "Google"
          },
          {
            "q": "kingstinct/react-native-healthkit",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/healthkit-errors",
        "queries": [
          {
            "q": "healthkit error codes",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "health-connect": {
    "google": 44,
    "bing": 54,
    "pages": [
      {
        "href": "/compliance/google-play-health-connect-publishing-requirements",
        "queries": [
          {
            "q": "health connect api",
            "engine": "Google"
          },
          {
            "q": "health connect limited",
            "engine": "Google"
          },
          {
            "q": "how to integrate with health connect? review",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/integrate/google-health-connect",
        "queries": [
          {
            "q": "how to integrate with health connect? 2026",
            "engine": "Google"
          },
          {
            "q": "health connect api",
            "engine": "Bing"
          },
          {
            "q": "how to integrate with health connect? in 2026",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/test/health-connect-test-data",
        "queries": [
          {
            "q": "health connect toolbox",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/libraries/health-connector",
        "queries": [
          {
            "q": "flutter healthconnect",
            "engine": "Bing"
          }
        ]
      },
      {
        "href": "/health-connect-api/permission-ui-guidelines",
        "queries": [
          {
            "q": "explain how the health connect app syncs data and manages permissions",
            "engine": "Google"
          },
          {
            "q": "health connect permissions",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/libraries/react-native",
        "queries": [
          {
            "q": "react native health connect",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "terra": {
    "google": 201,
    "bing": 21,
    "pages": [
      {
        "href": "/alternatives/terra-alternatives",
        "queries": [
          {
            "q": "terra api alternatives",
            "engine": "Google"
          },
          {
            "q": "terra wellness alternatives",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/integrate/terra-api",
        "queries": [
          {
            "q": "terra api",
            "engine": "Google"
          },
          {
            "q": "terra wearables",
            "engine": "Google"
          },
          {
            "q": "terra health api",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/compare/terra-vs-spike",
        "queries": [
          {
            "q": "terra api alternative",
            "engine": "Google"
          },
          {
            "q": "terra wearable api",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "junction": {
    "google": 11,
    "bing": 14,
    "pages": [
      {
        "href": "/fitness-apis/terra-vs-vital",
        "queries": [
          {
            "q": "what is the best vital api",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "rook": {
    "google": 164,
    "bing": 6,
    "pages": []
  },
  "spike": {
    "google": 17,
    "bing": 12,
    "pages": [
      {
        "href": "/compare/terra-vs-spike",
        "queries": [
          {
            "q": "spike api",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/fitness-apis/health-data-aggregator-apis",
        "queries": [
          {
            "q": "spike api alternative",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "nutritionix": {
    "google": 17,
    "bing": 2,
    "pages": [
      {
        "href": "/alternatives/nutritionix-alternatives",
        "queries": [
          {
            "q": "nutritionix api alternative",
            "engine": "Google"
          },
          {
            "q": "nutritionix alternative",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/integrate/nutritionix-api",
        "queries": [
          {
            "q": "nutritionix",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/compare/nutritionix-vs-edamam",
        "queries": [
          {
            "q": "nutritionix api",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "edamam": {
    "google": 6,
    "bing": 2,
    "pages": [
      {
        "href": "/alternatives/nutritionix-alternatives",
        "queries": [
          {
            "q": "edamam alternative",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "usda-fdc": {
    "google": 0,
    "bing": 5,
    "pages": []
  },
  "open-food-facts": {
    "google": 1,
    "bing": 3,
    "pages": []
  },
  "exercisedb": {
    "google": 103,
    "bing": 8,
    "pages": [
      {
        "href": "/pricing/exercise-database-api-pricing",
        "queries": [
          {
            "q": "exercisedb free",
            "engine": "Google"
          },
          {
            "q": "exercisedb api",
            "engine": "Google"
          },
          {
            "q": "exercisedb v2",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/alternatives/exercisedb-alternatives",
        "queries": [
          {
            "q": "exercisedb",
            "engine": "Google"
          },
          {
            "q": "exercisedb v1",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "wger": {
    "google": 0,
    "bing": 0,
    "pages": []
  },
  "your-move": {
    "google": 2,
    "bing": 0,
    "pages": [
      {
        "href": "/pricing/exercise-database-api-pricing",
        "queries": [
          {
            "q": "your move exercise api",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "kinestex": {
    "google": 3,
    "bing": 0,
    "pages": [
      {
        "href": "/alternatives/kinestex-alternatives",
        "queries": [
          {
            "q": "kinestex",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "sency": {
    "google": 0,
    "bing": 0,
    "pages": []
  },
  "quickpose": {
    "google": 0,
    "bing": 0,
    "pages": []
  },
  "mediapipe": {
    "google": 7,
    "bing": 99,
    "pages": [
      {
        "href": "/compare/ml-kit-vs-mediapipe",
        "queries": [
          {
            "q": "mediapipe alternatives",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/motion/mediapipe-pose-landmarker-models",
        "queries": [
          {
            "q": "mediapipe pose landmarker",
            "engine": "Bing"
          },
          {
            "q": "mediapipe heavy",
            "engine": "Bing"
          },
          {
            "q": "mediapipe pose landmarker lite",
            "engine": "Bing"
          }
        ]
      },
      {
        "href": "/compare/mediapipe-vs-yolo-pose",
        "queries": [
          {
            "q": "yolo vs mediapipe",
            "engine": "Bing"
          },
          {
            "q": "mediapipe vs yolo",
            "engine": "Bing"
          }
        ]
      }
    ]
  },
  "movenet": {
    "google": 0,
    "bing": 11,
    "pages": []
  },
  "apple-vision": {
    "google": 24,
    "bing": 4,
    "pages": [
      {
        "href": "/motion/apple-vision-body-pose",
        "queries": [
          {
            "q": "vndetecthumanbodyposerequest",
            "engine": "Google"
          }
        ]
      }
    ]
  }
};
