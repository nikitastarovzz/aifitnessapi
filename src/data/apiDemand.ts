/**
 * GENERATED — do not hand-edit. Rebuild with:
 *   node scripts/build-api-demand.mjs
 * after scripts/search-pull.mjs (the weekly live pull).
 *
 * What developers searched for about each product in the API directory, in
 * the 28 days 2026-11-20 to 2026-12-17: impressions of the
 * disclosed queries naming the product, per engine and never added together,
 * and the pages on this site those queries surfaced, with up to three of the
 * queries each. Selection and filtering rules are in the script's header.
 * 25 products.
 */

export type DemandEngine = "Google" | "Bing" | "Google and Bing";
export type DemandPage = { href: string; queries: { q: string; engine: DemandEngine }[] };
export type ApiDemand = { google: number; bing: number; pages: DemandPage[] };

export const API_DEMAND_RANGE = {"start":"2026-11-20","end":"2026-12-17"} as const;

export const API_DEMAND: Record<string, ApiDemand> = {
  "fitbit": {
    "google": 68,
    "bing": 34,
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
          }
        ]
      },
      {
        "href": "/google-health-api",
        "queries": [
          {
            "q": "api fitbit",
            "engine": "Google"
          },
          {
            "q": "fitbit air api",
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
    "google": 211,
    "bing": 51,
    "pages": [
      {
        "href": "/integrate/garmin-api",
        "queries": [
          {
            "q": "garmin api",
            "engine": "Google and Bing"
          },
          {
            "q": "garmin connect api",
            "engine": "Google"
          },
          {
            "q": "garmin api developer",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/pricing/garmin-api-pricing",
        "queries": [
          {
            "q": "garmin api pricing",
            "engine": "Google"
          },
          {
            "q": "garmin api cost",
            "engine": "Google"
          },
          {
            "q": "api garmin",
            "engine": "Google"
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
            "q": "garmin api connect",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/compare/whoop-vs-garmin",
        "queries": [
          {
            "q": "garmin api and whopo api difference",
            "engine": "Bing"
          }
        ]
      },
      {
        "href": "/libraries/compare/garminconnect-vs-garth",
        "queries": [
          {
            "q": "garmin connect python library garth unofficial api",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "oura": {
    "google": 22,
    "bing": 14,
    "pages": [
      {
        "href": "/integrate/oura-api",
        "queries": [
          {
            "q": "oura api",
            "engine": "Google"
          },
          {
            "q": "oura ring api",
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
    "google": 70,
    "bing": 28,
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
            "q": "is a whoop better than an apple watch?",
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
    "google": 69,
    "bing": 13,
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
      }
    ]
  },
  "polar": {
    "google": 52,
    "bing": 21,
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
            "engine": "Bing"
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
    "google": 319,
    "bing": 58,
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
            "q": "apple healthkit api",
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
          },
          {
            "q": "healthkit apple",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/healthkit-identifiers/sleep-analysis",
        "queries": [
          {
            "q": "healthkit sleep tracker",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/healthkit-identifiers",
        "queries": [
          {
            "q": "health kit",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "health-connect": {
    "google": 30,
    "bing": 59,
    "pages": [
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
        "href": "/integrate/google-health-connect",
        "queries": [
          {
            "q": "health connect api",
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
        "href": "/libraries/health-connector",
        "queries": [
          {
            "q": "flutter healthconnect",
            "engine": "Bing"
          }
        ]
      },
      {
        "href": "/compliance/google-play-health-connect-publishing-requirements",
        "queries": [
          {
            "q": "health connect api",
            "engine": "Google"
          }
        ]
      },
      {
        "href": "/health-connect-releases",
        "queries": [
          {
            "q": "health connect sdk",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "terra": {
    "google": 79,
    "bing": 13,
    "pages": [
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
            "q": "terra integration",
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
      },
      {
        "href": "/alternatives/terra-alternatives",
        "queries": [
          {
            "q": "terra api alternatives",
            "engine": "Google"
          },
          {
            "q": "terra health api",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "junction": {
    "google": 10,
    "bing": 6,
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
    "google": 60,
    "bing": 10,
    "pages": []
  },
  "spike": {
    "google": 15,
    "bing": 10,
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
    "google": 16,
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
      }
    ]
  },
  "edamam": {
    "google": 7,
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
    "google": 2,
    "bing": 4,
    "pages": [
      {
        "href": "/fitness-apis/nutrition-apis",
        "queries": [
          {
            "q": "usda food database api alternative",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "open-food-facts": {
    "google": 1,
    "bing": 2,
    "pages": []
  },
  "exercisedb": {
    "google": 73,
    "bing": 0,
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
            "q": "exercisedb v1",
            "engine": "Google"
          },
          {
            "q": "exercisedb",
            "engine": "Google"
          }
        ]
      }
    ]
  },
  "wger": {
    "google": 0,
    "bing": 7,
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
        "href": "/fitness-apis/ai-workout-tracking-apis",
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
    "google": 6,
    "bing": 98,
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
    "bing": 16,
    "pages": []
  },
  "apple-vision": {
    "google": 15,
    "bing": 2,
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
