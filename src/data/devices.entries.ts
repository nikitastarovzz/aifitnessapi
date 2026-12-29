import type { ClusterEntry } from "@/lib/cluster";

/**
 * Connected-devices cluster entries. Spec-level identifiers (UUIDs) verified
 * against the Bluetooth SIG's published assigned numbers; platform claims
 * verified against Apple/Google developer documentation; ANT+ program status
 * quoted from Garmin's ANT pages (thisisant.com moved there); FTMS control
 * behavior graded "reported" per the sourcing rules.
 */
export const devicesEntries: ClusterEntry[] =
[
  {
    "slug": "bluetooth-heart-rate-monitor",
    "primaryQuery": "connect a bluetooth heart rate monitor to an app",
    "h1": "Connect a Bluetooth Heart Rate Monitor to Your App (2026)",
    "metaTitle": "Connect a Bluetooth Heart Rate Monitor to an App",
    "metaDescription": "One BLE integration covers chest straps and armbands from any vendor: scan for service 0x180D, subscribe to 0x2A37, read 0x2A38 for placement.",
    "updated": "2026-08-14",
    "answer": "A conforming Bluetooth heart rate monitor exposes the standardized Heart Rate service, so one integration works across straps and armbands from any vendor. The Bluetooth SIG's public assigned-numbers registry lists the Heart Rate service as 0x180D, Heart Rate Measurement as 0x2A37 and Body Sensor Location as 0x2A38. The flow is the same everywhere: scan filtered on the service UUID, connect, discover the service and its characteristics, enable notifications on the measurement characteristic, and read the body sensor location once for context. Parse the measurement value against the Heart Rate Service specification published by the Bluetooth SIG rather than against a copied snippet. Wrist and chest readings can differ because placement and sensor type differ, so record the source with every sample instead of assuming the two are interchangeable.",
    "body": "A chest strap, an optical armband and a gym-branded band from three different vendors can all drive the same code path in your app. That is not luck. Heart rate was standardized early as a GATT service, so a conforming monitor advertises the same service and exposes the same measurement characteristic whatever the badge on the front says. The Bluetooth SIG's public assigned-numbers registry lists the Heart Rate service as **0x180D**, the Heart Rate Measurement characteristic as **[0x2A37](/bluetooth-fitness/heart-rate-measurement)**, and Body Sensor Location as **[0x2A38](/bluetooth-fitness#char-body-sensor-location)**.\n\n## The standard profile is the business case\n\nEvery other route into heart rate costs a per-vendor integration: an account system, an OAuth dance, a webhook endpoint, a rate limit, and a support burden that grows with every brand your users own. Those integrations are still worth having — [wearable data APIs](/fitness-apis/wearable-data-apis) exist for good reasons — but they answer a different question. A cloud API tells you what a user did yesterday. The BLE profile tells you what their heart is doing this second, with no account, no network and no vendor relationship.\n\nThe practical split, and this is our judgment rather than anyone's rule: if the feature is live — a workout screen, a zone alarm, an interval timer, a class leaderboard — implement 0x180D once and stop shopping for SDKs. If the feature is retrospective, go through the platform stores or the vendor APIs, because a live radio link is a terrible way to reconstruct history.\n\n## The flow, conceptually\n\n**Scan filtered by service UUID.** Ask the platform's central to scan for peripherals advertising 0x180D instead of scanning for everything and matching on names. Name matching breaks the first time a vendor ships a firmware revision with a different suffix, and an unfiltered scan is slower to a usable result and worse for battery.\n\n**Connect, then discover.** Once connected, discover the Heart Rate service on the peripheral and then its characteristics. Handles are not stable identifiers across devices or firmware, so resolve everything by UUID.\n\n**Subscribe to notifications on 0x2A37.** The measurement characteristic is delivered by notification: the monitor pushes values on its own cadence rather than answering polls. Design for that cadence to be irregular and for it to stop without warning — a strap loses skin contact when a shirt goes over it, and a peripheral that has nothing to say looks identical to one that has walked out of range.\n\n**Read Body Sensor Location once.** Treat 0x2A38 as an optional read you perform after connecting, and carry on gracefully if it is not there.\n\n**Treat disconnects as normal, not exceptional.** Straps drop, batteries die mid-interval, and users walk to the water fountain. Decide up front whether a gap means pause the session, hold the last value, or mark the range unknown — the third is usually the honest answer, and it keeps a bad reading out of stored history.\n\n## What Body Sensor Location is and is not\n\nIt reports where the monitor claims to sit: provenance and a UI label, not a calibration factor. Store it with the samples so later reconciliation has something to reason about, and never use it to adjust a number.\n\n## Wrist data and strap data are different measurements\n\nWe publish no accuracy figures here, because we have not measured them. What is safe to say is structural: wrist optical sensors and chest straps differ in both placement and sensor type, so treating their outputs as one interchangeable stream is a modeling error regardless of which you think is better. Measure for your own use case, record the source with every sample, and let the reconciliation layer decide — see [deduplicating health data](/architecture/deduplicate-health-data) and [heart rate APIs](/data/heart-rate-api).\n\nA watch is its own case. It may be reachable as a BLE peripheral, but on-device it is usually better served by the platform's live-workout API: on watchOS through a workout session, which Apple describes as \"a session that tracks a person's workout\" and documents as generating high-frequency heart rate samples for all workout sessions, and on Wear OS through Health Services. Both are covered in [Apple Watch live heart rate](/devices/apple-watch-live-heart-rate) and [Wear OS Health Services](/devices/wear-os-health-services). HealthKit and Health Connect are stores rather than live streams, so they are where the summaries land, not where the stream comes from.\n\n## Where the wire format lives\n\nThe layout of the measurement value is defined in the Heart Rate Service specification published by the Bluetooth SIG. Parse against that document. If you are adapting a parser from a gist — most people are — diff it against the spec first, because a parser that works with the one strap on your desk is not a parser.\n\n## Platform notes worth knowing before you start\n\nOn iOS, Apple's Core Bluetooth framework is the entry point, described in Apple's own documentation as being there to \"communicate with Bluetooth low energy and BR/EDR ('Classic') Devices\", with the central role handled by CBCentralManager. Since iOS 13 the Info.plist needs NSBluetoothAlwaysUsageDescription; iOS 12 and earlier used NSBluetoothPeripheralUsageDescription. Apple's warning is blunt: \"Your app will crash if its Info.plist doesn't include usage description keys for the types of data it needs to access.\" Apple also documents \"Don't subclass any of the classes of the Core Bluetooth framework. Overriding these classes isn't supported and results in undefined behavior.\" More in [iOS BLE fitness devices](/devices/ios-ble-fitness-devices).\n\nOn the web, the support matrix decides the feature for you. Per the caniuse dataset, Web Bluetooth is supported in Chrome 56+, Edge 79+, Opera 43+ and Samsung Internet 6.2+, and is not supported in Firefox at any version or in Safari on desktop or iOS. A browser-based strap feature therefore excludes every Safari user by construction. See [Web Bluetooth for fitness](/devices/web-bluetooth-fitness).\n\nOn radios: BLE is the default for new fitness-sensor development in 2026. Garmin, whose developer site now hosts the ANT program, says the ANT+ membership and certification programs ended on June 30, 2025, that \"ANT+ has been deprecated and is no longer supported\" and that no new ANT+ profiles will be introduced, while existing ANT and ANT+ devices continue to operate as before. [ANT+ versus Bluetooth](/devices/ant-plus-vs-bluetooth) sets out what Garmin's pages say and what follows.\n\n## Testing this without a strap on every desk\n\nA physical device is the only reliable test target for BLE, so design a seam: put a narrow interface in front of the transport and let a recorded stream of notifications drive the pipeline in CI. Parsing, zone logic, session assembly and gap handling are then covered deterministically, and the device pass is reserved for what only a radio can prove. See [testing BLE fitness devices](/devices/testing-ble-fitness-devices), [mocking wearable data](/test/mock-wearable-data) and [device lab and CI](/test/device-lab-and-ci).\n\nThe same reasoning extends past heart rate: gym equipment uses the [fitness machine service](/devices/ftms-fitness-machine-service), and bike sensors have their own trio covered in [cycling power and cadence sensors](/devices/cycling-sensors-power-cadence).",
    "faqs": [
      {
        "q": "Which Bluetooth UUIDs does a heart rate strap use, and do I need one integration per brand?",
        "a": "One integration covers conforming monitors. The Bluetooth SIG's assigned-numbers registry lists the Heart Rate service as 0x180D, the Heart Rate Measurement characteristic as 0x2A37 and Body Sensor Location as 0x2A38. Because those numbers are standardized, a chest strap and an optical armband from different vendors present the same interface: scan filtered on 0x180D, connect, discover by UUID rather than by handle, and enable notifications on 0x2A37. Vendor SDKs and cloud APIs are still useful for history, sleep and recovery data, but they are a separate integration answering a separate question."
      },
      {
        "q": "What does the Body Sensor Location characteristic (0x2A38) actually tell my app?",
        "a": "It reports where the monitor says it sits on the body. Treat it as provenance and as a UI label, not as anything you compute with. Read it once after connecting, store it alongside the samples so that later reconciliation has something to reason about, and degrade gracefully if the characteristic is not present on a given device. The one thing not to do is use it as a correction factor. Adjusting a reported heart rate because of a claimed sensor position invents precision your app does not have."
      },
      {
        "q": "Why do a chest strap and a wrist watch report different heart rate for the same workout?",
        "a": "Because they are different measurements, not the same measurement done well and badly. Wrist optical sensors and chest straps differ in both placement and sensor type, so their outputs can diverge without either being broken. We publish no accuracy figures, because that comparison depends on the activity, the fit and the population, and you should measure it for your own use case rather than taking a number from a blog post. The engineering consequence is concrete: record the source with every sample, never merge the two streams into one undifferentiated series, and let your deduplication layer decide which source wins for a given interval."
      }
    ],
    "related": [
      {
        "href": "/data/heart-rate-api",
        "label": "Heart rate APIs"
      },
      {
        "href": "/devices/ftms-fitness-machine-service",
        "label": "The FTMS fitness machine service"
      },
      {
        "href": "/devices/apple-watch-live-heart-rate",
        "label": "Apple Watch live heart rate"
      },
      {
        "href": "/devices/testing-ble-fitness-devices",
        "label": "Testing BLE fitness devices"
      },
      {
        "href": "/bluetooth-fitness/heart-rate-measurement",
        "label": "Heart Rate Measurement byte layout"
      },
      {
        "href": "/devices/heart-rate-overlay-for-streaming",
        "label": "Heart rate overlays for streaming"
      }
    ],
    "cta": {
      "pitch": "Heart rate is the one BLE profile that has stayed still for years while everything around it moved; our newsletter tracks the parts that do change — platform permission rules, browser support, and radio-program deadlines — before they break a shipped feature."
    }
  },
  {
    "slug": "cycling-sensors-power-cadence",
    "primaryQuery": "read cycling power meter cadence sensor app",
    "h1": "Reading Cycling Power, Cadence, and Speed Sensors in an App",
    "metaTitle": "Cycling Power, Cadence and Speed Sensors Over BLE",
    "metaDescription": "Cycling Power 0x1818, Cycling Speed and Cadence 0x1816, Running Speed and Cadence 0x1814: one subscription pattern, three services, and the dedupe trap.",
    "updated": "2026-11-18",
    "answer": "Three standardized Bluetooth services cover the sensors most cycling and running apps need: Cycling Power 0x1818 with Cycling Power Measurement 0x2A63, Cycling Speed and Cadence 0x1816 with CSC Measurement 0x2A5B, and Running Speed and Cadence 0x1814 with RSC Measurement 0x2A53. The integration pattern is the same for all three: scan filtered on the service UUID, connect, discover by UUID, and enable notifications on the measurement characteristic. Wire formats are defined in the Bluetooth SIG's specifications for each service, so parse against those rather than a copied snippet. The trap is overlap: a smart trainer may expose the Cycling Power service and FTMS Indoor Bike Data at once, so pick one source of truth per metric or you will double-count.",
    "body": "A rider can arrive at your app with a power meter, a cadence sensor, a speed sensor, a heart rate strap and a smart trainer, all connected at once. The good news is that the sensor side is one pattern repeated. The hard part is not the radio — it is deciding which of several devices is telling the truth about the same pedal stroke.\n\n## Three services, one pattern\n\nPer the Bluetooth SIG's public assigned-numbers registry:\n\n| Service | Measurement characteristic |\n|---|---|\n| Cycling Power 0x1818 | Cycling Power Measurement [0x2A63](/bluetooth-fitness/cycling-power-measurement) |\n| Cycling Speed and Cadence 0x1816 | CSC Measurement [0x2A5B](/bluetooth-fitness/csc-measurement) |\n| Running Speed and Cadence 0x1814 | RSC Measurement [0x2A53](/bluetooth-fitness/rsc-measurement) |\n\nThe flow is identical in all three cases: scan filtered on the service UUID rather than matching device names, connect, discover the service and its characteristics by UUID rather than caching handles, enable notifications on the measurement characteristic, and handle drops as an ordinary part of the lifecycle. Write the transport once and parameterize it by service.\n\nOnly the parsing differs, and the contents and layout of each measurement value are defined in the Bluetooth SIG's specification for that service. We are not paraphrasing them here, because a parser reconstructed from prose is a parser that works with the one sensor you tested on. Read the spec for each service you support, and diff any borrowed code against it.\n\nThe same reasoning applies to heart rate on service 0x180D, covered in [Bluetooth heart rate monitors](/devices/bluetooth-heart-rate-monitor). Four services, one transport layer, four parsers.\n\n## Where these overlap with an FTMS trainer\n\nThis is the part that produces bad data rather than crashes. A smart trainer may expose the standalone Cycling Power service **and** Indoor Bike Data 0x2AD2 under the Fitness Machine Service 0x1826 at the same time. A rider with a crank-based power meter fitted to a bike on that trainer adds a third claim about the same effort. None of these devices knows the others exist.\n\nPick one source of truth per metric per session. Decide it at connection time from what is advertised, persist the decision on the session, and do not switch sources mid-ride, because a mid-session switch shows up as a discontinuity that looks physiological and is not. Key the decision on the service, not on the peripheral, since a trainer offering two interfaces is one peripheral making two claims — a \"different device, different source\" heuristic will not catch it.\n\nThe general design is in [deduplicating health data](/architecture/deduplicate-health-data), and the trainer-side detail is in [indoor bike trainer integration](/devices/indoor-bike-trainer-integration).\n\n## Pairing UX is the real product surface\n\nEverything above is a morning of work. The pairing experience is where cycling apps are actually won or lost, and none of what follows is in any specification — it is judgment from watching this go wrong.\n\n**Pair by role, not by device.** Riders think in terms of \"my power source\", \"my cadence source\", \"my heart rate\". Ask which sensor fills which role and store that mapping, rather than presenting an undifferentiated list of everything in range and hoping the user recognizes their own hardware.\n\n**Remember devices, and remember them per bike.** A rider with two bikes has two sets of sensors and expects the app to know which set belongs to which. Persist the platform's device identifier along with the role and a user-editable label, and reconnect known sensors automatically at the start of a ride.\n\n**Expect a crowded room.** In a garage, a bike shop or a group session, a scan returns many candidate devices, several of them belonging to other people. Filter by service UUID so the list only contains devices that can fill the role being paired, show signal strength if the platform gives it to you, and make it easy to correct a mistake.\n\n**Make sensor loss visible without being alarming.** A cadence sensor whose battery dies mid-ride should produce a clear \"no signal\" state, not a plausible zero. A zero is a claim that the rider stopped pedaling. Silence is the truth.\n\n**Do not let a missing secondary stream kill the session.** If heart rate drops, the ride continues. Mark the range unknown, keep recording everything else, and reconcile later.\n\n## Radios, platforms and the browser\n\nFor new development in 2026, BLE is the default radio for fitness sensors. Garmin, whose developer site now hosts the ANT program, says \"ANT+ has been deprecated and is no longer supported\" and that no new ANT+ profiles will be introduced, while existing ANT and ANT+ devices continue to operate as before; ANT+ receivers remain relevant mainly through Garmin-ecosystem hardware. [ANT+ versus Bluetooth](/devices/ant-plus-vs-bluetooth) sets out what Garmin's pages say and what follows for a sensor-heavy app.\n\nOn iOS, Apple documents Core Bluetooth as the way to \"communicate with Bluetooth low energy and BR/EDR ('Classic') Devices\", requires NSBluetoothAlwaysUsageDescription in Info.plist since iOS 13 (NSBluetoothPeripheralUsageDescription on iOS 12 and earlier), and warns that \"your app will crash if its Info.plist doesn't include usage description keys for the types of data it needs to access\". Apple also documents that you should not subclass Core Bluetooth's classes. See [iOS BLE fitness devices](/devices/ios-ble-fitness-devices).\n\nIn the browser, the caniuse dataset puts Web Bluetooth in Chrome 56+, Edge 79+, Opera 43+ and Samsung Internet 6.2+, with no support in Firefox at any version and none in Safari on desktop or iOS. Multi-sensor pairing in a web app is therefore a decision about which users you are willing not to serve. See [Web Bluetooth for fitness](/devices/web-bluetooth-fitness).\n\n## Storage and downstream\n\nOnce the streams are flowing, the interesting problems move up the stack: session assembly, day boundaries and reconciliation with whatever the rider's watch also recorded. See [time zones and day boundaries](/architecture/timezones-and-day-boundaries), [GPS activity APIs](/data/gps-activity-api) for the outdoor side, and [data quality monitoring](/architecture/data-quality-monitoring) for catching rides that come out implausible before a user does.\n\n## Testing\n\nA physical device is the only reliable test target for BLE, and a full sensor set is expensive to keep on every desk. Put a seam in front of the transport, record real notification streams once, and let them drive parsing, role assignment, source selection, dropout handling and session assembly in CI. Reserve hardware for the multi-sensor scenarios that fixtures cannot reproduce: a crowded scan, a battery dying mid-ride, a trainer and a power meter arguing. [Testing BLE fitness devices](/devices/testing-ble-fitness-devices) and [mocking wearable data](/test/mock-wearable-data) cover the mechanics.",
    "faqs": [
      {
        "q": "What are the BLE UUIDs for cycling power, cycling speed and cadence, and running speed and cadence?",
        "a": "Per the Bluetooth SIG's assigned-numbers registry, Cycling Power is service 0x1818 with Cycling Power Measurement 0x2A63, Cycling Speed and Cadence is service 0x1816 with CSC Measurement 0x2A5B, and Running Speed and Cadence is service 0x1814 with RSC Measurement 0x2A53. All three follow the same integration pattern: scan filtered on the service UUID, connect, discover by UUID rather than caching handles, and enable notifications on the measurement characteristic. Write the transport once and parameterize it by service. Only parsing differs, and each service's specification from the Bluetooth SIG defines the layout of its measurement value."
      },
      {
        "q": "My trainer reports power over both FTMS and the Cycling Power service — which one should I record?",
        "a": "Pick one and record which one you picked. A smart trainer can expose the standalone Cycling Power service 0x1818 and Indoor Bike Data 0x2AD2 under the Fitness Machine Service 0x1826 at the same time, and a separate crank power meter adds a third claim about the same effort. Decide the source per metric at connection time from what is advertised, persist that decision on the session, and never switch mid-ride, because a switch produces a discontinuity that reads as a physiological event. Key the decision on the service rather than the peripheral, since one trainer making two claims defeats any per-device heuristic."
      },
      {
        "q": "How should a cycling app remember multiple BLE sensors between rides?",
        "a": "Store the pairing by role rather than as a flat device list. Riders think in terms of a power source, a cadence source and a heart rate source, so persist the platform's device identifier together with the role it fills and a user-editable label, and reconnect known sensors automatically at the start of a ride. Scope that mapping per bike, because a rider with two bikes has two sensor sets and expects the app to know which is which. When pairing, filter the scan by service UUID so the list only offers devices that can fill the role being paired, which matters in a garage or a bike shop where many sensors are in range."
      }
    ],
    "related": [
      {
        "href": "/devices/indoor-bike-trainer-integration",
        "label": "Smart bike trainer integration"
      },
      {
        "href": "/devices/bluetooth-heart-rate-monitor",
        "label": "Bluetooth heart rate monitors"
      },
      {
        "href": "/architecture/deduplicate-health-data",
        "label": "Deduplicating health data"
      },
      {
        "href": "/devices/ant-plus-vs-bluetooth",
        "label": "ANT+ versus Bluetooth"
      },
      {
        "href": "/bluetooth-fitness/cycling-power-measurement",
        "label": "Cycling Power Measurement byte layout"
      }
    ],
    "cta": {
      "pitch": "Sensor ecosystems shift underneath cycling apps — radio program deadlines, browser support, and trainers that change what they expose in a firmware update — and our newsletter flags those changes while there is still time to react."
    },
    "sources": [
      {
        "url": "https://bitbucket.org/bluetooth-SIG/public/src/main/assigned_numbers/uuids/service_uuids.yaml",
        "checked": "2026-11-18",
        "note": "Cycling Power 0x1818, Cycling Speed and Cadence 0x1816, Running Speed and Cadence 0x1814, Heart Rate 0x180D, Fitness Machine 0x1826"
      },
      {
        "url": "https://bitbucket.org/bluetooth-SIG/public/src/main/assigned_numbers/uuids/characteristic_uuids.yaml",
        "checked": "2026-11-18",
        "note": "Cycling Power Measurement 0x2A63, CSC Measurement 0x2A5B, RSC Measurement 0x2A53, Indoor Bike Data 0x2AD2"
      },
      {
        "url": "https://bitbucket.org/bluetooth-SIG/public/src/main/gss/org.bluetooth.characteristic.cycling_power_measurement.yaml",
        "checked": "2026-11-18",
        "note": "the SIG publishes each measurement structure (also csc_measurement, rsc_measurement, indoor_bike_data)"
      },
      {
        "url": "https://developer.apple.com/documentation/corebluetooth",
        "checked": "2026-11-18",
        "note": "abstract, no subclassing, usage description keys and iOS 13"
      },
      {
        "url": "https://developer.apple.com/documentation/bundleresources/information-property-list/nsbluetoothalwaysusagedescription",
        "checked": "2026-11-18",
        "note": "NSBluetoothAlwaysUsageDescription, iOS 13"
      },
      {
        "url": "https://developer.apple.com/documentation/bundleresources/information-property-list/nsbluetoothperipheralusagedescription",
        "checked": "2026-11-18",
        "note": "deployment targets earlier than iOS 13"
      },
      {
        "url": "https://caniuse.com/web-bluetooth",
        "checked": "2026-11-18",
        "note": "Chrome 56+, Edge 79+, Opera 43+, Samsung Internet 6.2+, no Firefox or Safari, read from the caniuse dataset on GitHub"
      },
      {
        "url": "https://developer.garmin.com/ant-program/faq/?category=ant-changes",
        "checked": "2026-11-18",
        "note": "ANT+ deprecated, no new profiles, existing devices keep operating; the answers are served in the page's script bundle (snapshot)"
      }
    ]
  },
  {
    "slug": "ftms-fitness-machine-service",
    "primaryQuery": "what is FTMS fitness machine service",
    "h1": "What Is FTMS? The Bluetooth Fitness Machine Service (2026)",
    "metaTitle": "FTMS (0x1826): The Bluetooth Fitness Machine Service",
    "metaDescription": "FTMS is Bluetooth service 0x1826: Treadmill 0x2ACD, Rower 0x2AD1 and Indoor Bike 0x2AD2 data, feature discovery, and the 0x2AD9 control point.",
    "updated": "2026-11-14",
    "answer": "FTMS is the Bluetooth SIG's Fitness Machine Service, assigned number 0x1826, and it is the standard way a treadmill, rower, bike or climber streams its own data to an app. It defines a separate data characteristic per machine type: Treadmill Data 0x2ACD, Cross Trainer Data 0x2ACE, Step Climber Data 0x2ACF, Stair Climber Data 0x2AD0, Rower Data 0x2AD1 and Indoor Bike Data 0x2AD2. Capability discovery runs through Fitness Machine Feature 0x2ACC plus the Supported Range characteristics, and control runs through Fitness Machine Control Point 0x2AD9 with Fitness Machine Status 0x2ADA reporting back. Integrators commonly report, though we could not verify it at a primary source, that many machines broadcast FTMS data but ignore or restrict remote-control commands outside the brand's own app, so treat control as a per-model capability you must test.",
    "body": "FTMS is the answer to \"why does every treadmill ship its own app\". It is the Bluetooth SIG's Fitness Machine Service, and the SIG's public assigned-numbers registry lists it as **0x1826**. Where a proprietary interface means one integration per manufacturer, FTMS means one integration per *machine type* — and often one integration full stop, because the shape of the work is identical across all six.\n\nThis page is the anchor explainer for the cluster. The per-machine pages go deeper: [treadmill app integration](/devices/treadmill-app-integration), [indoor bike trainer integration](/devices/indoor-bike-trainer-integration) and [rowing machine data](/devices/rowing-machine-data).\n\n## One service, six machine data characteristics\n\nA machine advertises 0x1826 and exposes the data characteristic matching what it is. From the SIG registry:\n\n| Machine type | Data characteristic |\n|---|---|\n| Treadmill | [0x2ACD](/bluetooth-fitness/treadmill-data) |\n| Cross trainer | [0x2ACE](/bluetooth-fitness/cross-trainer-data) |\n| Step climber | [0x2ACF](/bluetooth-fitness/step-climber-data) |\n| Stair climber | [0x2AD0](/bluetooth-fitness/stair-climber-data) |\n| Rower | [0x2AD1](/bluetooth-fitness/rower-data) |\n| Indoor bike | [0x2AD2](/bluetooth-fitness/indoor-bike-data) |\n\nThere is also a Training Status characteristic, 0x2AD3, which the FTMS specification says the machine uses to send training status information to the app, for example warming up or a low or high intensity phase.\n\nThe architectural consequence is worth stating plainly, because it shapes your code: your transport layer, discovery logic, subscription handling, reconnection policy and session assembly are shared across every machine type, and only the parsing and the domain model differ per characteristic. Teams that structure the integration the other way round — a treadmill module, then a bike module cloned from it — end up maintaining six copies of the same reconnect bug.\n\n## Capability discovery comes before anything you render\n\nFTMS gives you two mechanisms for asking a machine what it can do, and using them is not optional if you want a UI that is honest on hardware you have never seen.\n\n**Fitness Machine Feature, 0x2ACC**, is the feature declaration for the machine: the specification says it \"shall be used to describe the supported features of the Server\". **The Supported Range characteristics** describe the bounds of the things it can report or accept — the SIG's structure file for Supported Speed Range, for example, says it represents \"the speed range supported by a fitness machine\": Supported Speed Range [0x2AD4](/bluetooth-fitness/supported-speed-range), Supported Inclination Range [0x2AD5](/bluetooth-fitness/supported-inclination-range), Supported Resistance Level Range [0x2AD6](/bluetooth-fitness/supported-resistance-level-range), Supported Heart Rate Range [0x2AD7](/bluetooth-fitness/supported-heart-rate-range) and Supported Power Range [0x2AD8](/bluetooth-fitness/supported-power-range).\n\nOur recommendation, as judgment rather than a spec requirement: read the feature and range characteristics at connection time, cache them per device, and drive your UI from them. Never render a metric tile or a control affordance you have not confirmed the connected machine supports. A grayed-out control that reflects the real device is a better product than a bright one that silently does nothing, and it is a much better product than a number field that shows a stale zero forever.\n\n## Control point and status channel\n\nFTMS includes **Fitness Machine Control Point, 0x2AD9**, the characteristic an app writes commands to (the specification says it \"is used to request a specific function to be executed on the Server\"), and **Fitness Machine Status, 0x2ADA**, through which the machine reports state changes such as being started or stopped by the user. Together they are the two halves of a control loop: you ask, the machine tells you what actually happened.\n\nOne rule in the specification shapes every control feature: each control procedure requires control permission from the machine. Your app first writes the Request Control op code to the control point, and only when the result is Success does the machine allow the other control procedures.\n\nWe are deliberately not documenting op codes or command layouts here: repeating a byte layout second-hand is exactly the failure mode that produces subtly broken integrations. The FTMS specification published by the Bluetooth SIG, version 1.0.1 on the SIG's specification page (read November 14, 2026, in HTML and PDF), is the source of truth for every wire format on this page.\n\n## The honest caveat about control\n\nHere is the thing that catches teams out, and it is reported rather than something we verified at source (we could not find a primary source that confirms or refutes it): it is widely reported by integrators and reviewers that many machines broadcast FTMS data but ignore or restrict remote-control commands — speed, incline, resistance — outside the brand's own app, and that control support varies per machine and per region.\n\nSo the planning rule is: treat *data* as the thing FTMS reliably buys you, and treat *control* as a per-model capability you must test on the actual hardware you intend to support. The presence of 0x2AD9 in the characteristic list is evidence that the characteristic exists, not evidence that a given command will be honored. If control is on your roadmap, budget for a hardware matrix, a per-model capability flag in your own config, and a graceful path for machines that decline.\n\n## Open-source FTMS apps and libraries\n\nIf you want working FTMS code to read before writing your own, or an open-source app to point a treadmill or bike at, these projects implement the service. Everything in the table comes from each project's own README and LICENSE file, read on November 14, 2026; \"latest release\" is the package registry's record.\n\n| Project | What it is | FTMS role | License |\n|---|---|---|---|\n| [qdomyos-zwift (QZ)](https://github.com/cagnulein/qdomyos-zwift) | App bridging bikes, treadmills, ellipticals and rowers to Zwift and other training apps; its README lists macOS, Linux, iOS and Android | \"supports any FTMS-compatible application\" | GPL-3.0 |\n| [Auuki](https://github.com/dvmarinoff/Auuki) | Browser-based progressive web app for structured smart-trainer workouts over Web Bluetooth | Works with trainers that implement FTMS or Tacx FE-C over BLE | AGPL-3.0 |\n| [OpenRowingMonitor](https://github.com/JaapvanEkris/openrowingmonitor) | Runs on a Raspberry Pi and computes rowing metrics from the flywheel | Broadcasts as an FTMS Rower or an FTMS Indoor Bike | GPL-3.0 |\n| [Zwack](https://github.com/paixaop/zwack) | Bluetooth sensor simulator for testing apps, run on macOS or a Raspberry Pi | Simulates an FTMS indoor bike (\"partial support\") | MIT |\n| [pycycling](https://github.com/zacharyedwardbull/pycycling) | Python package built on Bleak (Windows, macOS, Linux) | FTMS is among the services it supports; latest release 0.4.1, 2025-01-25 (PyPI) | MIT |\n| [flutter_ftms](https://github.com/Malte2036/flutter_ftms) | Flutter plugin built on flutter_blue_plus | Treadmill, cross trainer, rower and indoor bike implemented; step and stair climbers not; latest release 1.4.0, 2026-01-12 (pub.dev) | BSD-3-Clause |\n\nThree notes before you reuse any of it:\n\n- **Check which repository is alive.** The original OpenRowingMonitor repository is archived, and its README points to the fork linked above for active development.\n- **Copyleft travels with the code.** QZ, OpenRowingMonitor and Auuki are GPL-3.0 or AGPL-3.0, so read the license before copying their code into a closed-source app; the MIT and BSD projects are the permissive ones.\n- **They prove the protocol, not your machine.** A project that talks to one brand's treadmill does not tell you how another model handles the control point, so the per-model testing above still applies. For machine-specific integration, see [treadmill app integration](/devices/treadmill-app-integration) and [rowing machine data](/devices/rowing-machine-data).\n\n## What FTMS is not\n\nIt is not a history API. FTMS streams live; if you want a session record, your app builds it from the stream, timestamps it, and files it — which drags in day boundaries and user time zones, covered in [time zones and day boundaries](/architecture/timezones-and-day-boundaries).\n\nIt is not a heart rate service. Heart rate has its own standardized service, 0x180D, and a machine's grip sensors or a user's chest strap are a separate connection with a separate lifecycle. See [Bluetooth heart rate monitors](/devices/bluetooth-heart-rate-monitor).\n\nIt is not the only source of cycling data. Many trainers also expose the standalone Cycling Power service, which means one device can report the same work through two interfaces — see [cycling power and cadence sensors](/devices/cycling-sensors-power-cadence) and, for the reconciliation problem it creates, [deduplicating health data](/architecture/deduplicate-health-data).\n\nAnd it is not an identity system. A machine in a gym does not know who is on it. Attribution is your problem.\n\n## Platform and testing notes\n\nOn iOS, this is Core Bluetooth work, and Apple's documented requirements apply: NSBluetoothAlwaysUsageDescription in Info.plist since iOS 13, with Apple stating that \"your app will crash if its Info.plist doesn't include usage description keys for the types of data it needs to access\". Apple also documents that you should not subclass Core Bluetooth's classes, because \"overriding these classes isn't supported and results in undefined behavior\". See [iOS BLE fitness devices](/devices/ios-ble-fitness-devices).\n\nOn the web, Web Bluetooth is supported in Chrome 56+, Edge 79+, Opera 43+ and Samsung Internet 6.2+ per the caniuse dataset, with no support in Firefox at any version and none in Safari on desktop or iOS — a hard constraint for a browser-based gym product. See [Web Bluetooth for fitness](/devices/web-bluetooth-fitness).\n\nFor testing, a physical device is the only reliable target, so build a seam that lets recorded machine data drive your pipeline in CI and reserve the hardware for what only hardware proves. [Testing BLE fitness devices](/devices/testing-ble-fitness-devices) covers the pattern, and [mocking wearable data](/test/mock-wearable-data) covers the fixtures.",
    "faqs": [
      {
        "q": "Which Bluetooth service UUID is FTMS, and which characteristic carries each machine type's data?",
        "a": "The Bluetooth SIG's assigned-numbers registry lists the Fitness Machine Service as 0x1826. It defines a distinct data characteristic per machine type: Treadmill Data 0x2ACD, Cross Trainer Data 0x2ACE, Step Climber Data 0x2ACF, Stair Climber Data 0x2AD0, Rower Data 0x2AD1 and Indoor Bike Data 0x2AD2, with Training Status at 0x2AD3. Because all six sit under the same service, your discovery, subscription, reconnection and session-assembly code is shared, and only parsing and the domain model change per machine. Wire formats are defined in the FTMS specification published by the Bluetooth SIG."
      },
      {
        "q": "Can my app actually control speed or resistance through the FTMS Control Point (0x2AD9)?",
        "a": "The characteristic exists in the service, and Fitness Machine Status 0x2ADA is there for the machine to report state changes back. Whether a given machine honors a command is a different question. It is widely reported by integrators and reviewers that many machines broadcast FTMS data but ignore or restrict remote-control commands outside the brand's own app, and that control support varies by model and region. Treat control as a per-model capability you must test on real hardware, keep a capability flag in your own configuration, and design a path for machines that decline. Data is what FTMS reliably buys you."
      },
      {
        "q": "How do I discover what an FTMS machine supports before rendering controls for it?",
        "a": "Use the discovery characteristics the service provides. Fitness Machine Feature 0x2ACC declares the machine's features, and the Supported Range characteristics give you bounds: Supported Speed Range 0x2AD4, Supported Inclination Range 0x2AD5, Supported Resistance Level Range 0x2AD6, Supported Heart Rate Range 0x2AD7 and Supported Power Range 0x2AD8. Our recommendation is to read these at connection time, cache them per device, and let them drive the interface, so you never render a metric tile or a control for something the connected machine has not confirmed. Confirmed capability also gives you the clamps for any value you send."
      },
      {
        "q": "Are there open-source apps that read FTMS treadmills and bikes?",
        "a": "Yes. qdomyos-zwift (QZ, GPL-3.0) bridges bikes, treadmills, ellipticals and rowers to Zwift and says it supports any FTMS-compatible application; Auuki (AGPL-3.0) runs structured trainer workouts in the browser over FTMS; and OpenRowingMonitor (GPL-3.0) turns a Raspberry Pi into an FTMS rower. For your own code, pycycling (Python, MIT) and flutter_ftms (Flutter, BSD-3-Clause) are libraries, and Zwack (MIT) simulates an FTMS bike for testing."
      }
    ],
    "related": [
      {
        "href": "/devices/treadmill-app-integration",
        "label": "Treadmill app integration"
      },
      {
        "href": "/devices/indoor-bike-trainer-integration",
        "label": "Smart bike trainer integration"
      },
      {
        "href": "/devices/rowing-machine-data",
        "label": "Rowing machine data"
      },
      {
        "href": "/architecture/deduplicate-health-data",
        "label": "Deduplicating health data"
      },
      {
        "href": "/bluetooth-fitness",
        "label": "Bluetooth GATT byte layouts"
      }
    ],
    "cta": {
      "pitch": "FTMS support is a moving target across manufacturers and firmware revisions, and our newsletter tracks what changes in the connected-equipment ecosystem — spec updates, platform permission shifts, and radio-program deadlines — while you are still deciding what to build."
    },
    "sources": [
      {
        "url": "https://www.bluetooth.com/specifications/specs/fitness-machine-service-1-0-1/",
        "checked": "2026-11-14",
        "note": "FTMS 1.0.1 and its HTML specification: introduction, Fitness Machine Feature, Training Status, Control Point, Request Control, Fitness Machine Status (snapshot)"
      },
      {
        "url": "https://bitbucket.org/bluetooth-SIG/public/src/main/assigned_numbers/uuids/service_uuids.yaml",
        "checked": "2026-11-14",
        "note": "Fitness Machine 0x1826, Heart Rate 0x180D, Cycling Power 0x1818"
      },
      {
        "url": "https://bitbucket.org/bluetooth-SIG/public/src/main/assigned_numbers/uuids/characteristic_uuids.yaml",
        "checked": "2026-11-14",
        "note": "FTMS characteristics 0x2ACC to 0x2ADA"
      },
      {
        "url": "https://bitbucket.org/bluetooth-SIG/public/src/main/gss/org.bluetooth.characteristic.supported_speed_range.yaml",
        "checked": "2026-11-14",
        "note": "Supported Speed Range description"
      },
      {
        "url": "https://github.com/cagnulein/qdomyos-zwift",
        "checked": "2026-11-14",
        "note": "README platforms and FTMS-compatible applications, GPL-3.0 LICENSE"
      },
      {
        "url": "https://github.com/dvmarinoff/Auuki",
        "checked": "2026-11-14",
        "note": "README PWA, Web Bluetooth, FTMS or FE-C over BLE, AGPL-3.0 LICENSE"
      },
      {
        "url": "https://github.com/JaapvanEkris/openrowingmonitor",
        "checked": "2026-11-14",
        "note": "README Raspberry Pi, flywheel, FTMS Rower and Indoor Bike, GPL-3.0 LICENSE"
      },
      {
        "url": "https://github.com/laberning/openrowingmonitor",
        "checked": "2026-11-14",
        "note": "README archived, points to the active fork"
      },
      {
        "url": "https://github.com/paixaop/zwack",
        "checked": "2026-11-14",
        "note": "README FTMS partial support, macOS and Raspberry Pi, MIT LICENSE"
      },
      {
        "url": "https://github.com/zacharyedwardbull/pycycling",
        "checked": "2026-11-14",
        "note": "README Bleak, FTMS, MIT LICENSE"
      },
      {
        "url": "https://pypi.org/project/pycycling/",
        "checked": "2026-11-14",
        "note": "latest release 0.4.1, 2025-01-25"
      },
      {
        "url": "https://github.com/Malte2036/flutter_ftms",
        "checked": "2026-11-14",
        "note": "README machine types implemented, flutter_blue_plus, BSD-3-Clause LICENSE"
      },
      {
        "url": "https://pub.dev/packages/flutter_ftms",
        "checked": "2026-11-14",
        "note": "latest release 1.4.0, 2026-01-12"
      },
      {
        "url": "https://developer.apple.com/documentation/corebluetooth",
        "checked": "2026-11-14",
        "note": "usage description keys, iOS 13, no subclassing"
      },
      {
        "url": "https://developer.apple.com/documentation/bundleresources/information-property-list/nsbluetoothalwaysusagedescription",
        "checked": "2026-11-14",
        "note": "NSBluetoothAlwaysUsageDescription, iOS 13"
      },
      {
        "url": "https://caniuse.com/web-bluetooth",
        "checked": "2026-11-14",
        "note": "browser support, read from the caniuse dataset on GitHub"
      }
    ]
  },
  {
    "slug": "treadmill-app-integration",
    "primaryQuery": "connect treadmill data to fitness app",
    "h1": "Treadmill App Integration: Reading FTMS Treadmill Data",
    "metaTitle": "Treadmill App Integration Over Bluetooth FTMS",
    "metaDescription": "Read Treadmill Data 0x2ACD over FTMS, discover speed range 0x2AD4 and inclination range 0x2AD5 first, and treat remote control as a per-model question.",
    "updated": "2026-08-14",
    "answer": "A treadmill that speaks the Bluetooth Fitness Machine Service exposes Treadmill Data on characteristic 0x2ACD under service 0x1826, and that is the one integration you need for the data side. Before rendering anything, read the capability characteristics: Supported Speed Range 0x2AD4 and Supported Inclination Range 0x2AD5 tell you the bounds this machine actually works within. Control is a separate matter: the Fitness Machine Control Point 0x2AD9 exists, but integrators commonly report that many machines broadcast data while ignoring or restricting remote-control commands outside the brand's own app, so treat it as a per-model capability you must test. If you do ship control, engineer it conservatively, because a human is standing on the belt.",
    "body": "A treadmill is the easiest machine in the [FTMS](/devices/ftms-fitness-machine-service) family to read and the most consequential one to write to. Both halves are worth doing carefully, and they deserve different amounts of caution.\n\n## Where treadmill data lives\n\nThe Bluetooth SIG's public assigned-numbers registry lists the Fitness Machine Service as **0x1826** and the Treadmill Data characteristic as **[0x2ACD](/bluetooth-fitness/treadmill-data)**. A conforming treadmill advertises the service and streams its metrics through that characteristic, which means your integration is not against a manufacturer — it is against the profile. Discovery, subscription and reconnection are the same code you would write for a [rower](/devices/rowing-machine-data) or an [indoor bike](/devices/indoor-bike-trainer-integration); only the parsing changes.\n\nWhat the characteristic's value contains and how it is laid out is defined in the FTMS specification published by the Bluetooth SIG. We are not paraphrasing byte layouts here, and neither should your parser be written from a forum post. Read the spec, and diff any borrowed parsing code against it.\n\n## Read the ranges before you draw a dial\n\nTwo capability characteristics matter for treadmills specifically: **Supported Speed Range, [0x2AD4](/bluetooth-fitness/supported-speed-range)**, and **Supported Inclination Range, [0x2AD5](/bluetooth-fitness/supported-inclination-range)**. The service also carries **Fitness Machine Feature, 0x2ACC**, for the machine's feature declaration.\n\nRead them at connection time and cache them per device. This is judgment rather than a spec requirement, but it pays for itself immediately: a treadmill in a hotel gym and a treadmill in a garage are different machines with different bounds, and a UI that renders a 0-to-15 incline slider on a machine with no incline motor is a bug report waiting to be filed. Range data also gives you your clamps, which matters enormously the moment you write anything back.\n\nThe design rule we would apply: nothing appears in the interface that the connected machine has not confirmed. Not a metric tile, not a slider, not a workout preset that depends on incline.\n\n## Control is a per-model question, not a spec question\n\nFTMS includes **Fitness Machine Control Point, 0x2AD9**, for writing commands, and **Fitness Machine Status, 0x2ADA**, through which the machine reports state changes. That is the mechanism.\n\nWhether a given treadmill honors a command is a different matter, and here the honest answer is a reported one rather than a verified one. It is widely reported by integrators and reviewers that many machines broadcast FTMS data but ignore or restrict remote-control commands — speed and incline included — outside the brand's own app, and that control support varies by model and by region. We could not verify a universal rule, and you should not assume one.\n\nPlan accordingly. The presence of 0x2AD9 in a characteristic list proves the characteristic exists, not that your write will move the belt. If control is on your roadmap, budget for a hardware test matrix, keep a per-model capability flag in your own configuration rather than inferring it, and design the product so that a machine which declines control is a supported configuration and not an error state.\n\n## If you ship control, engineer it like machinery\n\nThis section is engineering judgment, stated as such, and it comes from a simple observation: writing a speed command to a machine that a human is currently standing on is not the same class of operation as changing a setting. A UI mistake here has a physical consequence. Everything below is what we would consider a minimum.\n\n**Clamp to discovered ranges, always.** Never send a value your app has not confirmed against Supported Speed Range or Supported Inclination Range, and clamp in the layer closest to the write, not in the view.\n\n**Rate-limit and serialize writes.** A slider that emits a command per pixel of drag is a stress test of firmware you did not write. Debounce, send the settled value, and do not pipeline commands.\n\n**Confirm rather than assume.** Do not update your UI optimistically from what you sent. Update it from Machine Status and from the data characteristic — the machine's own report of what happened. A control loop with no feedback leg is a display that lies at exactly the moment the user needs it to be truthful.\n\n**Make jumps deliberate.** Large speed or incline changes deserve an explicit confirmation, and automated programs deserve a visible preview of what is about to happen and when. Ramping is kinder than stepping.\n\n**Own the stop path.** There must be a way to stop that does not depend on your animation loop, your Bluetooth queue being drained, or the user finding the right screen. And the physical controls on the machine are always the real safety mechanism — your app is an accessory to them, never a replacement.\n\n**Decide what a disconnect means before it happens.** If the link drops mid-program, the machine is left in whatever state your last command put it in. Never resume an interval program automatically on reconnect; require a deliberate action to re-enter a controlling state.\n\nNone of this makes your app a safety-certified controller, and you should not describe it as one. It makes it a conservative accessory to a machine the user is responsible for.\n\n## Reconciling treadmill data with everything else\n\nA user on an instrumented treadmill wearing a watch and carrying a phone is generating three claims about the same run. If you sum them, their day doubles. Pick one source of truth per metric per session, record which source each sample came from, and reconcile explicitly — the design is in [deduplicating health data](/architecture/deduplicate-health-data), and the surrounding metrics live in [step counting](/data/step-counting-api) and [calorie tracking](/data/calorie-tracking-api).\n\nHeart rate is a separate connection with a separate lifecycle, through service 0x180D — see [Bluetooth heart rate monitors](/devices/bluetooth-heart-rate-monitor). And session boundaries need a decision about whose midnight ends the day, covered in [time zones and day boundaries](/architecture/timezones-and-day-boundaries).\n\n## Testing\n\nA physical device is the only reliable test target for BLE, and a treadmill is not a thing you can keep on every developer's desk. Put a seam in front of the transport so recorded treadmill streams can drive parsing, range clamping, session assembly and reconnect handling in CI, then reserve hardware time for the control matrix, which is the part that genuinely requires a machine. [Testing BLE fitness devices](/devices/testing-ble-fitness-devices) and [device lab and CI](/test/device-lab-and-ci) cover the setup.",
    "faqs": [
      {
        "q": "Which BLE characteristic carries treadmill speed and incline data?",
        "a": "Treadmill Data, characteristic 0x2ACD, under the Fitness Machine Service 0x1826, per the Bluetooth SIG's assigned-numbers registry. A conforming treadmill advertises the service and streams its metrics through that one characteristic, so you integrate against the profile rather than against a manufacturer. The exact contents and layout of the value are defined in the FTMS specification published by the Bluetooth SIG, and that document is the only thing worth parsing against. Pair it with Supported Speed Range 0x2AD4 and Supported Inclination Range 0x2AD5, read at connection time, so you know the bounds the machine reports within."
      },
      {
        "q": "Can a third-party app change treadmill speed or incline over Bluetooth FTMS?",
        "a": "Sometimes, and you have to test per model. The Fitness Machine Control Point 0x2AD9 is the characteristic for writing commands, with Fitness Machine Status 0x2ADA reporting state changes back. But it is widely reported by integrators and reviewers that many machines broadcast FTMS data while ignoring or restricting remote-control commands outside the brand's own app, with support varying by model and region. So the presence of the control point proves the characteristic exists, not that your write will move the belt. Keep a per-model capability flag in your own configuration and treat a machine that declines control as a supported configuration rather than an error."
      },
      {
        "q": "How should a treadmill app use the Supported Inclination Range characteristic (0x2AD5)?",
        "a": "Read it once at connection time, cache it per device, and let it drive the interface. Two things follow. First, presentation: do not render an incline slider or an incline-dependent workout preset on a machine that has not confirmed it can do incline, because a control that silently does nothing is worse than a control that is visibly absent. Second, safety: the discovered range is your clamp for any value you send, applied in the layer closest to the write rather than in the view. Pair it with Supported Speed Range 0x2AD4 and the Fitness Machine Feature characteristic 0x2ACC for the full capability picture."
      }
    ],
    "related": [
      {
        "href": "/devices/ftms-fitness-machine-service",
        "label": "The FTMS fitness machine service"
      },
      {
        "href": "/devices/bluetooth-heart-rate-monitor",
        "label": "Bluetooth heart rate monitors"
      },
      {
        "href": "/architecture/deduplicate-health-data",
        "label": "Deduplicating health data"
      },
      {
        "href": "/devices/testing-ble-fitness-devices",
        "label": "Testing BLE fitness devices"
      },
      {
        "href": "/bluetooth-fitness/treadmill-data",
        "label": "Treadmill Data byte layout"
      }
    ],
    "cta": {
      "pitch": "Treadmill control support shifts with firmware revisions and regional models, and our newsletter follows those connected-equipment changes — plus the platform and radio deadlines behind them — so a shipped control feature does not quietly stop working."
    }
  },
  {
    "slug": "indoor-bike-trainer-integration",
    "primaryQuery": "integrate smart bike trainer app",
    "h1": "Smart Bike Trainer Integration: FTMS and Cycling Power",
    "metaTitle": "Integrate a Smart Bike Trainer: FTMS and Power",
    "metaDescription": "Smart trainers often expose Indoor Bike Data 0x2AD2 over FTMS and the Cycling Power service 0x1818 at once. How to discover capability and pick one source.",
    "updated": "2026-08-14",
    "answer": "A smart trainer usually presents two standardized interfaces at the same time: Indoor Bike Data, characteristic 0x2AD2, under the Fitness Machine Service 0x1826, and the standalone Cycling Power service 0x1818 with its Cycling Power Measurement characteristic 0x2A63. Both can describe the same pedaling, so pick one source of truth per metric per session and record which one you used. Discover capability before you render anything: Supported Resistance Level Range 0x2AD6 and Supported Power Range 0x2AD8 tell you the bounds a given trainer reports. The FTMS Control Point 0x2AD9 exists as a characteristic, but exact command support varies per trainer and integrators commonly report that machines restrict control outside the brand's own app, so verify against the hardware and the vendor's documentation.",
    "body": "Smart trainers are the most generous devices in the [FTMS](/devices/ftms-fitness-machine-service) family — they usually give you more than one way to read the same effort — and that generosity is the first design problem you have to solve.\n\n## Two services, frequently on one device\n\nPer the Bluetooth SIG's public assigned-numbers registry:\n\n- The Fitness Machine Service is **0x1826**, and **Indoor Bike Data** is characteristic **[0x2AD2](/bluetooth-fitness/indoor-bike-data)**.\n- **Cycling Power** is a separate service, **0x1818**, with **Cycling Power Measurement** at **[0x2A63](/bluetooth-fitness/cycling-power-measurement)**.\n\nMany trainers expose the standalone Cycling Power service alongside FTMS. That is a feature, not a bug — Cycling Power is the older, narrower profile that head units and cycling apps have consumed for years, and keeping it means the trainer works with things that never heard of FTMS. But it means your app can end up subscribed to two characteristics that are both describing one rider's legs.\n\n## Pick one source of truth, and write it down\n\nOur recommendation, as judgment: choose a source per metric per session, decide it at connection time from what the device advertises, persist that decision alongside the session, and do not switch mid-ride. Switching sources mid-session produces a discontinuity that looks like a physiological event and is not one.\n\nThe reconciliation this avoids is the same problem in a different costume from watch-and-phone double counting, and the general design lives in [deduplicating health data](/architecture/deduplicate-health-data). The trainer-specific twist is that both readings come from one device, so a naive \"different device, different source\" heuristic will not save you. Key on the service, not on the peripheral.\n\nFor the standalone sensor side of this — a separate power meter, a cadence sensor, a speed sensor — see [cycling power and cadence sensors](/devices/cycling-sensors-power-cadence), which covers services 0x1818, 0x1816 and 0x1814 and the pairing UX that goes with owning several of them.\n\n## Discover capability before you render controls\n\nFTMS supplies **Fitness Machine Feature, 0x2ACC**, for the machine's feature declaration, and two range characteristics that matter for trainers in particular: **Supported Resistance Level Range, [0x2AD6](/bluetooth-fitness/supported-resistance-level-range)**, and **Supported Power Range, [0x2AD8](/bluetooth-fitness/supported-power-range)**. There is also **Supported Heart Rate Range, [0x2AD7](/bluetooth-fitness/supported-heart-rate-range)**, though heart rate itself belongs to its own service.\n\nRead those at connection time, cache them per device, and drive the interface from them. A resistance slider on a trainer that has not confirmed a resistance range is a control that will disappoint someone, and a power target field with no discovered power bounds gives you nothing to clamp against. This is the same rule as everywhere else in the cluster: nothing in the UI that the connected hardware has not confirmed.\n\n## Control: the characteristic exists, the guarantee does not\n\nFTMS defines **Fitness Machine Control Point, 0x2AD9**, for writing commands to a machine, and **Fitness Machine Status, 0x2ADA**, for the machine to report state changes back.\n\nWe are deliberately not documenting command layouts, op codes or specific control modes here, because we have not read the specification PDF and inventing that detail is how broken integrations get born. The FTMS specification published by the Bluetooth SIG is the source of truth for every wire format, and the trainer manufacturer's own documentation is the source of truth for what that particular trainer implements.\n\nWhat we can say about the ecosystem is reported rather than verified: integrators and reviewers widely report that many machines broadcast FTMS data but ignore or restrict remote-control commands outside the brand's own app, with support varying by model and region. Capability and exact command support vary per trainer. So build the resistance and target-power features behind a per-model capability flag you set from testing, not from the presence of a characteristic, and make \"this trainer reports but does not accept control\" a first-class supported state in your product rather than an error screen.\n\nIf you do write to a trainer, the conservative practices from [treadmill integration](/devices/treadmill-app-integration) carry over in spirit: clamp to discovered ranges, debounce and serialize writes rather than emitting one per slider pixel, and update the UI from Machine Status and the data characteristic rather than optimistically from what you sent. The consequences are lower than on a treadmill — nobody falls off a trainer because a resistance command landed twice — but a control loop with no feedback leg still lies to the user.\n\n## Cadence, speed and the metrics you will be asked for\n\nCyclists ask for more than watts. Some of what you want may arrive through Indoor Bike Data, some through Cycling Power Measurement, and some only from a separate sensor. Rather than guessing which fields a given trainer populates, do the boring thing: read the spec for the exact contents of each characteristic, then confirm empirically per model what is actually present, and let your UI reflect what arrived rather than what you hoped would.\n\nHeart rate is not part of this. It has its own standardized service, 0x180D, with its own connection lifecycle — see [Bluetooth heart rate monitors](/devices/bluetooth-heart-rate-monitor). A trainer session that also shows heart rate is two independent connections that can fail independently, and your session model should survive one of them dropping.\n\n## Platform notes\n\nOn iOS this is Core Bluetooth work. Apple requires NSBluetoothAlwaysUsageDescription in Info.plist since iOS 13 (NSBluetoothPeripheralUsageDescription on iOS 12 and earlier) and states that \"your app will crash if its Info.plist doesn't include usage description keys for the types of data it needs to access\". Apple also documents that you should not subclass Core Bluetooth classes, because \"overriding these classes isn't supported and results in undefined behavior\". See [iOS BLE fitness devices](/devices/ios-ble-fitness-devices).\n\nFor a browser-based trainer app, the caniuse dataset puts Web Bluetooth in Chrome 56+, Edge 79+, Opera 43+ and Samsung Internet 6.2+, with no support in Firefox at any version and none in Safari on desktop or iOS. That is a product decision, not a polyfill problem — see [Web Bluetooth for fitness](/devices/web-bluetooth-fitness).\n\nOn radios: BLE is the default for new fitness-sensor development in 2026. Garmin, whose developer site now hosts the ANT program, says the ANT+ membership and certification programs ended on June 30, 2025, that \"ANT+ has been deprecated and is no longer supported\" and that no new ANT+ profiles will be introduced, while existing ANT and ANT+ devices continue to operate as before. [ANT+ versus Bluetooth](/devices/ant-plus-vs-bluetooth) lays out what Garmin's pages say and what follows for a trainer app.\n\n## Testing\n\nBuild the seam. A physical trainer is the only reliable target for the radio layer, but parsing, source selection, range clamping, reconnect behavior and session assembly can all run deterministically in CI from recorded streams. Reserve the hardware for the capability matrix, which is the part no fixture can answer. See [testing BLE fitness devices](/devices/testing-ble-fitness-devices) and [mocking wearable data](/test/mock-wearable-data).",
    "faqs": [
      {
        "q": "Should a smart trainer app read Indoor Bike Data (0x2AD2) or the Cycling Power service (0x1818)?",
        "a": "Many trainers expose both, so the answer is to choose deliberately rather than subscribe to everything. Indoor Bike Data 0x2AD2 sits under the Fitness Machine Service 0x1826; Cycling Power Measurement 0x2A63 sits under the standalone Cycling Power service 0x1818. Both can describe the same pedaling, so decide a source per metric at connection time based on what the device advertises, persist that decision with the session, and do not switch mid-ride, because switching produces a discontinuity that looks like a physiological event. Key the decision on the service rather than the peripheral, since here both interfaces belong to one device."
      },
      {
        "q": "Does every FTMS smart trainer accept resistance or target power commands from a third-party app?",
        "a": "No, and you should assume nothing from the characteristic list. The Fitness Machine Control Point 0x2AD9 exists in the service, with Fitness Machine Status 0x2ADA for the machine to report changes back, but capability and exact command support vary per trainer. Integrators and reviewers widely report that many machines broadcast FTMS data while ignoring or restricting remote-control commands outside the brand's own app, varying by model and region. Verify against the actual hardware and the manufacturer's documentation, gate control features behind a per-model capability flag you set from testing, and make a report-only trainer a supported state rather than an error."
      },
      {
        "q": "Which characteristics tell me a smart trainer's resistance and power limits?",
        "a": "Supported Resistance Level Range 0x2AD6 and Supported Power Range 0x2AD8, both under the Fitness Machine Service 0x1826, alongside Fitness Machine Feature 0x2ACC for the machine's feature declaration. Supported Heart Rate Range 0x2AD7 also exists, though heart rate itself is served by its own service 0x180D. Read these once at connection time and cache them per device. They do two jobs: they tell you which controls are worth rendering at all, and they give you the bounds to clamp any value you send, applied close to the write rather than in the view layer."
      }
    ],
    "related": [
      {
        "href": "/devices/ftms-fitness-machine-service",
        "label": "The FTMS fitness machine service"
      },
      {
        "href": "/devices/cycling-sensors-power-cadence",
        "label": "Cycling power and cadence sensors"
      },
      {
        "href": "/devices/treadmill-app-integration",
        "label": "Treadmill app integration"
      },
      {
        "href": "/architecture/deduplicate-health-data",
        "label": "Deduplicating health data"
      },
      {
        "href": "/bluetooth-fitness/indoor-bike-data",
        "label": "Indoor Bike Data byte layout"
      }
    ],
    "cta": {
      "pitch": "Trainer control support is a per-model, per-firmware moving target, and our newsletter tracks the connected-equipment ecosystem changes and platform deadlines that decide whether your integration still works next quarter."
    }
  },
  {
    "slug": "rowing-machine-data",
    "primaryQuery": "get rowing machine data into app",
    "h1": "Getting Rowing Machine Data Into an App (2026)",
    "metaTitle": "Rowing Machine Data Over Bluetooth FTMS: Rower Data 0x2AD1",
    "metaDescription": "Rower Data 0x2AD1 under FTMS 0x1826 is the standard path for ergometer metrics, but some vendors document their own interfaces and those docs win.",
    "updated": "2026-08-14",
    "answer": "The standard path for ergometer metrics is Rower Data, characteristic 0x2AD1, under the Bluetooth Fitness Machine Service 0x1826. A conforming rower advertises that service and streams its metrics through that characteristic, so one integration covers conforming machines from any vendor rather than one per brand. The exact contents and layout of the value are defined in the FTMS specification published by the Bluetooth SIG, which is the only thing worth parsing against. Some manufacturers also document their own proprietary interfaces alongside or instead of FTMS, and where that is the case the vendor's own documentation is the source of truth. Build the transport and session layers so a second data source can be added without rewriting them.",
    "body": "Rowing is the machine category where standardization and vendor-specific interfaces coexist most visibly, so it is worth being clear about which path you are on before you write any parsing code.\n\n## Rower Data is the standard path\n\nThe Bluetooth SIG's public assigned-numbers registry lists the Fitness Machine Service as **0x1826** and the **Rower Data** characteristic as **[0x2AD1](/bluetooth-fitness/rower-data)**. A conforming ergometer advertises the service and streams through that characteristic, which is the whole point of [FTMS](/devices/ftms-fitness-machine-service): one integration against a profile instead of one per manufacturer.\n\nThe mechanics are identical to every other machine in the family. Scan filtered on the service UUID, connect, discover services and characteristics by UUID rather than by handle, enable notifications on the data characteristic, and treat disconnects as an ordinary event rather than an exception. If you have already built [treadmill](/devices/treadmill-app-integration) or [indoor bike](/devices/indoor-bike-trainer-integration) support, the only genuinely new code is parsing and the domain model.\n\n## What a rowing app needs, without inventing a field list\n\nRowing apps are built around the stroke. Whatever your product does — pacing, splits, intervals, a session summary, a leaderboard — the metrics it presents are stroke-derived, and the session is a sequence of strokes rather than a continuous distance readout that happens to have a cadence attached.\n\nWe are not publishing a field list here. What Rower Data contains and how it is laid out is defined in the FTMS specification published by the Bluetooth SIG, and inventing that detail from memory is exactly how a plausible-looking parser ends up misreading one manufacturer's machine. Read the spec, then confirm empirically per model which of the optional content a given ergometer actually populates, and render what arrived rather than what you assumed would. A metric tile that shows a stale zero because the machine never sent that field is a bug your users will find before you do.\n\nCapability discovery helps here too. **Fitness Machine Feature, 0x2ACC**, carries the machine's feature declaration, and the Supported Range characteristics — including **Supported Power Range, [0x2AD8](/bluetooth-fitness/supported-power-range)**, and **Supported Heart Rate Range, [0x2AD7](/bluetooth-fitness/supported-heart-rate-range)** — describe bounds. Read them at connection time and cache them per device. The cluster-wide rule applies: nothing in the interface that the connected machine has not confirmed.\n\n## Vendor interfaces are real, and vendor docs win\n\nSome manufacturers document their own interfaces alongside or instead of FTMS. We are making no claims about which ones, because that is exactly the kind of detail that changes with a firmware release and that we could not verify for this page. What we will say is structural.\n\nIf the ergometer you need to support documents a proprietary interface, that documentation is the source of truth for it — not a forum thread, not a reverse-engineering write-up, and not an analogy from FTMS. Read what the manufacturer publishes, note the date you read it, and re-check it when you next touch the integration.\n\nAnd design for the possibility from the start. Keep the transport, the session model and the reconciliation layer independent of any one interface, so that adding a second source is a new adapter rather than a rewrite. In practice that means: a domain type of your own that neither FTMS nor any vendor type leaks into, a single place where raw notifications become domain events, and a session assembler that does not care which adapter produced them. This is judgment, but it is cheap judgment — the seam costs a morning up front and saves the rewrite that a second supported machine would otherwise force.\n\n## Heart rate is a separate connection\n\nRowing apps almost always want heart rate alongside stroke data, and it does not come from the ergometer's service. Heart rate has its own standardized service, 0x180D, with its own connection, its own lifecycle and its own ways of failing — see [Bluetooth heart rate monitors](/devices/bluetooth-heart-rate-monitor) and [heart rate APIs](/data/heart-rate-api).\n\nThe consequence for your session model is that a rowing session is two independent streams that can drop independently. Decide now what a session looks like when the strap dies at minute twelve and the erg keeps streaming. Our answer would be: keep the session, mark the heart rate range unknown rather than zero, and never let a missing secondary stream discard a primary one.\n\n## Sessions, storage and reconciliation\n\nFTMS streams live; it does not hand you history. Your app builds the session record from the stream, which means you own the timestamping, the pause semantics, and the decision about whose midnight ends the day. See [time zones and day boundaries](/architecture/timezones-and-day-boundaries) for that decision, and [data quality monitoring](/architecture/data-quality-monitoring) for catching the sessions that come out implausible.\n\nIf your users also wear a watch, you now have two claims about the same twenty minutes. Pick one source of truth per metric per session and record it on the session — the design is in [deduplicating health data](/architecture/deduplicate-health-data). Rowing is a case where the machine is usually the better authority for work done and the wearable is the better authority for physiological response, but that is a judgment about your product, not a rule.\n\n## Testing\n\nA physical device is the only reliable test target for BLE, and ergometers are not standard desk furniture. So put a seam in front of the transport, capture real notification streams from whatever hardware you can get access to, and let those recordings drive parsing, session assembly, gap handling and reconnect logic in CI. Then use scarce hardware time for the things fixtures cannot answer: which fields a given model populates, how it behaves when a user stops mid-piece, and whether it survives a reconnect cleanly. [Testing BLE fitness devices](/devices/testing-ble-fitness-devices), [mocking wearable data](/test/mock-wearable-data) and [device lab and CI](/test/device-lab-and-ci) cover the pattern.\n\nOne more limit worth naming honestly: the first ergometer you support will teach you things about the profile that no specification reading would have. Budget for the second machine to be cheaper than the first only if you built the adapter seam. If you did not, it will cost the same again.",
    "faqs": [
      {
        "q": "Which Bluetooth characteristic carries rowing machine data under FTMS?",
        "a": "Rower Data, characteristic 0x2AD1, under the Fitness Machine Service 0x1826, per the Bluetooth SIG's assigned-numbers registry. A conforming ergometer advertises the service and streams its metrics through that characteristic, so the integration is against the profile rather than a manufacturer. The exact contents and layout of the value are defined in the FTMS specification published by the Bluetooth SIG, and that document is what your parser should be written against. Pair it with Fitness Machine Feature 0x2ACC and the Supported Range characteristics, read at connection time, so your interface only shows what this machine has confirmed."
      },
      {
        "q": "Why does my rowing machine expose a proprietary interface instead of FTMS Rower Data?",
        "a": "Some manufacturers document their own interfaces alongside or instead of the standard service, and we make no claims about which ones, because that changes with firmware and we could not verify it for this page. The rule that holds is about authority: where a vendor documents its own interface, that documentation is the source of truth for it, not a forum thread or a reverse-engineering write-up. Note the date you read it and re-check when you next touch the integration. Design for it from the start by keeping your transport, domain model and session assembly independent of any one interface, so a second source is a new adapter rather than a rewrite."
      },
      {
        "q": "How should a rowing app record a session when the ergometer only streams live data?",
        "a": "Build the session record yourself, because FTMS streams live and hands you no history. That means you own the timestamping, the pause semantics and the day-boundary decision about whose midnight ends the day. Model the session as a sequence of stroke-derived events from the data characteristic, and treat heart rate as an independent stream on service 0x180D that can drop without ending the session. When a secondary stream disappears, mark that range unknown rather than writing zeros, and if the user also wore a watch, pick one source of truth per metric and record which source the session used."
      }
    ],
    "related": [
      {
        "href": "/devices/ftms-fitness-machine-service",
        "label": "The FTMS fitness machine service"
      },
      {
        "href": "/devices/bluetooth-heart-rate-monitor",
        "label": "Bluetooth heart rate monitors"
      },
      {
        "href": "/architecture/timezones-and-day-boundaries",
        "label": "Time zones and day boundaries"
      },
      {
        "href": "/devices/testing-ble-fitness-devices",
        "label": "Testing BLE fitness devices"
      },
      {
        "href": "/bluetooth-fitness/rower-data",
        "label": "Rower Data byte layout"
      }
    ],
    "cta": {
      "pitch": "Ergometer support splits between a standard profile and vendor-documented interfaces that move with firmware, and our newsletter tracks those connected-equipment changes so your rowing integration does not go stale between releases."
    }
  },
  {
    "slug": "apple-watch-live-heart-rate",
    "primaryQuery": "get live heart rate from apple watch in app",
    "h1": "Live Heart Rate From Apple Watch in Your App (2026)",
    "metaTitle": "Apple Watch Live Heart Rate: HKWorkoutSession",
    "metaDescription": "HealthKit is a store, not a stream. Apple documents high-frequency heart rate during an HKWorkoutSession, plus when a chest strap wins instead.",
    "updated": "2026-08-14",
    "answer": "HealthKit is a store, not a live stream, so polling it harder will not give you a number that updates while somebody is mid-interval. On Apple Watch the live path is a workout session: Apple documents that a session fine-tunes the watch's sensors for the activity you declare, and that all workout sessions generate high-frequency heart rate samples. HKWorkoutSession is available from watchOS 2.0, and Apple also lists iOS, iPadOS and Mac Catalyst 17.0 and visionOS 1.0. Apple Watch runs one session at a time, so a second workout started elsewhere ends yours, which makes session-ended a normal state your UI has to handle. If you need heart rate without requiring an Apple Watch at all, pair a Bluetooth strap directly and read the standard Heart Rate service instead.",
    "body": "Most teams arrive at this question having already tried the obvious thing. They read heart rate out of HealthKit, watch the numbers land late and in clumps, and conclude that the watch sensor is slow. It isn't. They are reading the wrong surface. HealthKit is where health data is stored and queried; the live path on Apple Watch is a workout session, and those are different APIs with different jobs.\n\n## What the store is for, and what it isn't for\n\nHealthKit is excellent at the things a store should be good at: history, authorization, cross-app sharing, rollups over a week. It is the wrong shape for a screen that has to redraw a number every couple of seconds while somebody is holding a plank. If you are building the history half of the product, [the Apple HealthKit integration guide](/integrate/healthkit) covers setup and permissions and [heart rate APIs](/data/heart-rate-api) covers what the data looks like once you have it. This page is about the other half, and the distinction is the single most useful thing to get straight before you design anything.\n\n## The workout session is the live path\n\nApple's abstract for `HKWorkoutSession` is one sentence: \"A session that tracks a person's workout.\" The behavior that matters for live data is in the surrounding documentation, and it is unusually explicit. Apple writes that \"the session fine-tunes Apple Watch's sensors for the specified activity,\" and then, in the sentence worth hanging your architecture on: \"All workout sessions generate high-frequency heart rate samples; however, an outdoor cycling activity generates accurate location data, while an indoor cycling activity doesn't.\"\n\nTwo consequences fall out of that. First, high-frequency heart rate is a property of *being in a session*, not of asking HealthKit more often. There is no query parameter that substitutes for it. Second, the activity type you declare is not a label for the summary card at the end — it is an instruction to the sensor stack about what to spend power on. Declaring indoor cycling for an outdoor ride is not a cosmetic mistake.\n\nApple lists availability as watchOS 2.0 and later, with iOS, iPadOS and Mac Catalyst from 17.0 and visionOS from 1.0. Our reading of that spread, offered as judgment rather than as an Apple statement: the watch is still where the sensors are, and the newer platform availability matters mostly for the phone side of a mirrored session rather than as an alternative source of wrist heart rate.\n\n## One session at a time, and what that does to your state machine\n\nApple is direct about the exclusivity rule: \"Apple Watch runs one workout session at a time. If a second workout starts while your workout is running, your session ends.\"\n\nDesign for that sentence rather than around it. Your session can terminate for reasons that have nothing to do with your UI — the user starts a run in Apple's own Workout app, or opens a different third-party app and taps start there. So \"session ended\" is an ordinary state, not an error state, and the honest thing to show is that live data stopped, not a frozen last value that quietly ages on screen. Teams that treat termination as exceptional tend to ship a screen that displays a two-minute-old heart rate with no indication that it is stale.\n\nThe same rule shapes onboarding. If your app is one of several a user might run during a single session in the gym, you are competing for a slot rather than sharing one, and it is worth saying so in the interface before the user discovers it mid-workout.\n\n## Locked, mirrored, and voice-controlled\n\nApple documents three further session capabilities that change what you can build: sessions support background execution while the watch is locked, they can mirror the workout to a companion iPhone, and they can be started, paused, resumed and canceled through Siri.\n\nBackground execution while locked is the one that makes a real workout app possible at all — a wrist that has dropped to sleep is the normal case during exercise, not an edge case. Mirroring is what lets the phone be the big screen while the watch stays the sensor. Siri control is worth planning for because it means state changes can originate outside your own UI, which is the same lesson the exclusivity rule teaches: your session state is authoritative, your view is downstream of it.\n\n## The other route: pair a strap directly\n\nA workout session ties your live heart rate to Apple Watch. The alternative is to skip the watch and connect a Bluetooth Low Energy heart rate sensor from the phone, reading the SIG-standard Heart Rate service (0x180D) with its Heart Rate Measurement characteristic ([0x2A37](/bluetooth-fitness/heart-rate-measurement)) and the optional Body Sensor Location characteristic ([0x2A38](/bluetooth-fitness#char-body-sensor-location)). The mechanics of that are in [Bluetooth heart rate monitors](/devices/bluetooth-heart-rate-monitor), and the iOS framework side is in [Core Bluetooth for fitness devices](/devices/ios-ble-fitness-devices).\n\nThe trade is structural, not a matter of one being better. A workout session requires the user to own and wear an Apple Watch, and gives you Apple's sensor tuning, background behavior and mirroring for free. A direct BLE connection works for users with no watch, uses the same standard profile on Android and in the browser, and puts you in charge of pairing, reconnection and parsing. If you need one implementation that serves iPhone, Android and a gym kiosk, the strap path is the one that ports; [Wear OS Health Services](/devices/wear-os-health-services) is the equivalent watch-native path on the other platform.\n\nOn which one reads *better*: placement and sensor type differ between a wrist optical sensor and a chest strap, and we are not going to publish accuracy numbers for either. Measure it for your own use case, with your own population and your own activity mix, before you make a claim in your marketing.\n\n## What to instrument\n\nWhichever path you take, treat the live stream as a data source that can degrade quietly. Log session start and end with the reason, log gaps between samples, and watch the rate at which sessions end without a user-initiated stop — that number is your best early signal that something in the app or the OS is interrupting you. [Data quality monitoring](/architecture/data-quality-monitoring) covers the general pattern, and [mocking wearable data](/test/mock-wearable-data) covers building fixtures ugly enough to catch the interruptions before your users do.",
    "faqs": [
      {
        "q": "Does an HKWorkoutSession give higher-frequency heart rate than reading HealthKit samples on Apple Watch?",
        "a": "Yes, and Apple states it directly: all workout sessions generate high-frequency heart rate samples. Apple also documents that the session fine-tunes Apple Watch's sensors for the activity type you declare, which is why the declared activity is a real input rather than a label. There is no equivalent query parameter on the store side. HealthKit is where samples are persisted and queried, so polling it more aggressively does not raise the rate at which the watch produces them. If your product needs a number that updates while somebody is mid-interval, the session is the mechanism, and the store is where the record lands afterward."
      },
      {
        "q": "What happens to my watchOS workout session if the user starts a workout in Apple's Workout app?",
        "a": "Yours ends. Apple documents that Apple Watch runs one workout session at a time, and that if a second workout starts while your workout is running, your session ends. Treat that as an ordinary state transition rather than an error. In practice it means your live screen must be able to say that data has stopped instead of leaving the last received value on screen to age silently, and any recording you were doing needs a defined close-out path. It also affects onboarding: if users are likely to run more than one fitness app during a gym session, you are competing for the single slot rather than sharing it."
      },
      {
        "q": "Can an Apple Watch workout session keep running while the watch is locked and show data on iPhone?",
        "a": "Both are documented capabilities of workout sessions. Apple lists background execution while the watch is locked, mirroring the workout to a companion iPhone, and starting, pausing, resuming or canceling the session with Siri. Background execution while locked is what makes a usable workout app possible, since a wrist that has gone to sleep is the normal case during exercise. Mirroring lets the phone act as the large display while the watch remains the sensor. Plan for Siri control specifically, because it means session state can change from outside your own interface, so your view has to follow session state rather than assume it drives it."
      }
    ],
    "related": [
      {
        "href": "/devices/bluetooth-heart-rate-monitor",
        "label": "Bluetooth heart rate monitors"
      },
      {
        "href": "/devices/ios-ble-fitness-devices",
        "label": "Core Bluetooth for fitness devices"
      },
      {
        "href": "/integrate/healthkit",
        "label": "Integrate HealthKit"
      },
      {
        "href": "/data/heart-rate-api",
        "label": "Heart rate APIs"
      },
      {
        "href": "/devices/track-gaming-session-apple-watch",
        "label": "Tracking a gaming session on Apple Watch"
      }
    ],
    "cta": {
      "pitch": "Apple moves session behavior and availability with every watchOS release, and our newsletter tracks those platform changes alongside the device-ecosystem deadlines that quietly invalidate an integration you shipped last year."
    }
  },
  {
    "slug": "wear-os-health-services",
    "primaryQuery": "wear os health services live workout data",
    "h1": "Wear OS Health Services for Live Workout Data (2026)",
    "metaTitle": "Wear OS Health Services: Live Workout Data",
    "metaDescription": "ExerciseClient for rapid updates during a workout, PassiveMonitoringClient for infrequent ones, and when to pair a BLE sensor directly instead.",
    "updated": "2026-12-24",
    "answer": "Health Services is the platform service on Wear OS 3 and later that sits between your app and the watch's sensors and algorithms, so you ask it for metrics rather than reading hardware yourself. Google says it computes metrics like heart rate, distance, calories, elevation, floors, speed, pace and more. Use ExerciseClient for an active workout: it manages the workout, sets exercise goals, reports exercise state updates, and delivers rapid data updates as long as the exercise belongs to your app. Use PassiveMonitoringClient for the long-lived, low-frequency case, which Google describes as suited to experiences where data updates are relatively infrequent. A third client, MeasureClient, gives rapid updates for short moments while the user is looking at your screen, and Google says it is not intended for background capture or workout tracking. Google states that Health Services conserves battery using sensor configurations optimized for power efficiency, and verifies data consistency across all applications on the same device by using standardized platform computations. You would still pair a Bluetooth sensor directly when the signal has to come from hardware the watch does not contain, or when the same code has to run on phones and in a browser.",
    "sources": [
      {
        "url": "https://developer.android.com/health-and-fitness/health-services",
        "checked": "2026-12-24",
        "note": "Wear OS 3 and higher; intermediary to sensors and algorithms; computed metrics list; battery and consistency benefits; PassiveMonitoringClient, MeasureClient and ExerciseClient descriptions"
      },
      {
        "url": "https://developer.android.com/health-and-fitness/health-services/active-data",
        "checked": "2026-12-24",
        "note": "ExerciseClient controls the exercise, goals and state; continuously running ForegroundService for the entire workout"
      },
      {
        "url": "https://developer.android.com/health-and-fitness/health-services/monitor-background",
        "checked": "2026-12-24",
        "note": "passive use cases span hours, days or longer; background data is delivered in batches"
      }
    ],
    "body": "On Wear OS the mistake mirrors the one people make on watchOS: reaching for the health data store and wondering why the numbers arrive slowly. Health Connect on the phone is a store. The live path on the watch is Health Services, and it is not a thin sensor wrapper — it is a platform service that owns the sensors and the algorithms on top of them.\n\n## What sits between you and the sensor\n\nGoogle's overview says \"Wear OS 3 and higher includes a service called Health Services,\" which \"acts as an intermediary to the various sensors and related algorithms on the device.\" You do not open a heart rate sensor and integrate accelerometer samples into a pace figure yourself; you tell Health Services what you want and it decides how to produce it.\n\nTwo claims Google makes about that arrangement are worth reading as design constraints rather than marketing. The first is battery: Health Services \"conserves battery by using sensor configurations from Health Services that are optimized for power efficiency.\" The second is consistency: it \"verifies data consistency across all applications on the same device by using standardized platform computations.\"\n\nThat second one matters more than it looks. If two apps on the same watch each computed calories their own way from raw sensor data, a user would see two different numbers for the same run and would reasonably conclude one of the apps is broken. Standardized platform computations mean the watch answers the question once. The cost is that you are consuming the platform's answer rather than your own, which is a real constraint if a differentiated metric is your product.\n\n## ExerciseClient: the active-workout path\n\n`ExerciseClient` is the API for a workout that is happening now. Google's description: \"your app can manage a user's workout, set exercise goals, and listen for updates about the current exercise state. Your app can also receive rapid data updates through this API, as long as the exercise belongs to your app.\" The metrics Google says Health Services computes are \"heart rate, distance, calories, elevation, floors, speed, pace, and more.\"\n\nThree parts of that are easy to skim past. *Exercise goals* means the platform can tell you when a target is reached rather than you polling and comparing — a distance goal or a duration goal is something Health Services tracks on your behalf. *Exercise state updates* means the session has a lifecycle you subscribe to, and your UI should follow that lifecycle rather than assume it. And *rapid updates during active exercise* is the phrase that answers the question this page exists for: the high-frequency path is a property of being in an exercise your app owns, exactly as it is on watchOS with a workout session (see [live heart rate on Apple Watch](/devices/apple-watch-live-heart-rate) for the parallel).\n\nGoogle's exercise guide adds a structural requirement that is easy to miss: because the activity can be stopped when the user switches apps or the screen turns off, \"Use a continuously running ForegroundService in conjunction with ExerciseClient to help ensure correct operation for the entire workout.\"\n\nThere is a second rapid-update client, and it is not for workouts. With `MeasureClient`, Google says, \"your app registers listeners to receive rapid data updates. This is suited for short-lived experiences, such as while the user looks at your app UI.\" It comes with a warning, \"Try to minimize the time your app spends with a registered listener, because it increases the sensor sampling rate and thus increases power consumption,\" and a boundary: \"This API is not intended for background capture or workout tracking.\" A spot heart rate reading on a screen is `MeasureClient`; a recorded run is `ExerciseClient`.\n\n## PassiveMonitoringClient: the everything-else path\n\n`PassiveMonitoringClient` is the background path. Google's framing: your app implements a service that \"receives updates about a data type or an event,\" and this \"is suited for long-lived experiences where data updates are relatively infrequent.\" The passive guide puts a scale on it, \"use cases that span hours, days, or even longer,\" and says that data received in the background \"is delivered in batches.\"\n\nThat is the client for a background step count, a daily activity ring, a passive heart rate trend, or an event you want to react to without holding an exercise open all day. The choice between the exercise client and the passive client is not a preference; it is a statement about whether the user is doing a workout right now. Holding an exercise session open to get frequent updates for an ambient feature is the kind of decision that shows up in battery complaints and in store reviews rather than in your test suite.\n\nA useful rule of thumb, offered as judgment: if the user tapped \"start,\" you want the exercise client, and when they tap \"stop\" you should stop wanting it.\n\n## Where the store fits\n\nHealth Services gives you live data. Health Connect on the phone is where records land and where other apps read them from, and it is a separate integration with separate permissions — [integrating Health Connect](/integrate/google-health-connect) covers that side. Getting a workout onto the watch screen and getting it into the user's phone-side health record are two pieces of work, and a plan that assumes one implies the other will discover the gap late.\n\n## When you would still pair a BLE sensor directly\n\nHealth Services is the right default on Wear OS, and there are three situations where it is not enough.\n\nThe first is hardware the watch does not have. Cycling power and cadence come from sensors on the bike, not the wrist, and they arrive over the SIG-standard Cycling Power (0x1818) and Cycling Speed and Cadence (0x1816) services — see [cycling sensors for power and cadence](/devices/cycling-sensors-power-cadence). Gym equipment reports through the Fitness Machine Service (0x1826), covered in [FTMS](/devices/ftms-fitness-machine-service). No platform service on the watch can conjure those.\n\nThe second is a chest strap the user already owns and prefers. That is a standard Heart Rate service (0x180D) connection, described in [Bluetooth heart rate monitors](/devices/bluetooth-heart-rate-monitor). On placement and sensor type: they genuinely differ between a wrist optical sensor and a strap, and we will not publish accuracy numbers for either — measure it for your own use case.\n\nThe third is portability. Health Services code runs on Wear OS. A direct BLE integration against the standard GATT profiles is the same conceptual work on [iOS](/devices/ios-ble-fitness-devices), on Android phones, and — on Chromium browsers only — [in the browser](/devices/web-bluetooth-fitness). If one implementation has to serve several surfaces, the standard profiles are what ports.\n\n## Testing it\n\nLive sensor behavior on a watch is not something a unit test reaches. Put a seam between the Health Services callbacks and your aggregation logic so recorded update streams can drive the pipeline without hardware, keep the arithmetic behind that seam pure, and reserve real watches for a device pass. The general pattern is in [testing BLE fitness device integrations](/devices/testing-ble-fitness-devices) and [the device lab and CI](/test/device-lab-and-ci); [mocking wearable data](/test/mock-wearable-data) covers making the fixtures ugly enough to be worth running.",
    "faqs": [
      {
        "q": "Should a Wear OS app use ExerciseClient or PassiveMonitoringClient for heart rate?",
        "a": "It depends on what the user is doing, and Google documents a third option. ExerciseClient is for a workout your app manages: it sets exercise goals, reports exercise state and delivers rapid data updates as long as the exercise belongs to your app. PassiveMonitoringClient receives updates about a data type or an event, and Google says it suits long-lived experiences where data updates are relatively infrequent. For a short reading while the user looks at your screen, Google points to MeasureClient, and says that API is not intended for background capture or workout tracking. Holding an exercise open to get frequent updates for a background feature is the classic battery mistake. Read from Google's documentation on December 24, 2026."
      },
      {
        "q": "What does Health Services on Wear OS do about battery and cross-app consistency?",
        "a": "Google makes two specific claims. On power, Health Services conserves battery by using sensor configurations that are optimized for power efficiency, which is one of the main arguments for going through the platform service rather than approaching sensors yourself. On consistency, it verifies data consistency across all applications on the same device by using standardized platform computations. The practical effect is that two apps on the same watch report the same figure for the same activity, so a user does not see two contradictory calorie counts and assume one app is broken. The trade is that you are consuming the platform's computation rather than your own."
      },
      {
        "q": "Does Wear OS Health Services replace pairing a Bluetooth sensor to the watch?",
        "a": "For anything the watch itself senses, it generally should be your default. It does not help for signals that come from hardware the watch does not contain, such as cycling power or cadence from bike-mounted sensors, or data from gym equipment reporting over the Fitness Machine Service. It also does not help when a user prefers a chest strap they already own, or when you need one implementation that also runs on iOS, on Android phones, or in a Chromium browser, since the standard Bluetooth GATT profiles are what port across those surfaces. Many products end up doing both: Health Services for wrist metrics, direct Bluetooth for external sensors."
      }
    ],
    "related": [
      {
        "href": "/watch-apps/wear-os-exerciseclient-kotlin",
        "label": "ExerciseClient in Kotlin"
      },
      {
        "href": "/watch-apps/wear-os-passive-monitoring-measureclient",
        "label": "PassiveMonitoringClient and MeasureClient"
      },
      {
        "href": "/devices/bluetooth-heart-rate-monitor",
        "label": "Bluetooth heart rate monitors"
      },
      {
        "href": "/devices/apple-watch-live-heart-rate",
        "label": "Apple Watch live heart rate"
      },
      {
        "href": "/integrate/google-health-connect",
        "label": "Integrate Health Connect"
      },
      {
        "href": "/fitness-apis/wearable-data-apis",
        "label": "Wearable data APIs"
      },
      {
        "href": "/wear-os-data-types",
        "label": "Wear OS Health Services data types"
      }
    ],
    "cta": {
      "pitch": "Wear OS shifts what the platform computes for you from release to release, and our newsletter follows those API terms and device-ecosystem changes so your watch integration does not go stale between OS versions."
    }
  },
  {
    "slug": "ant-plus-vs-bluetooth",
    "primaryQuery": "ant+ vs bluetooth fitness sensors",
    "h1": "ANT+ vs Bluetooth for Fitness Sensors (2026)",
    "metaTitle": "ANT+ vs Bluetooth for Fitness Apps: Why New Apps Pick BLE",
    "metaDescription": "Build new fitness apps on Bluetooth LE. Garmin, which now hosts the ANT+ program, says certification ended June 30, 2025 and ANT+ is deprecated.",
    "updated": "2026-11-18",
    "answer": "For a new fitness app in 2026, Bluetooth Low Energy is the default radio and ANT+ is a compatibility question about hardware your users already own. The ANT program's pages have moved from thisisant.com to Garmin's developer site, which says the ANT+ membership and certification programs ended on June 30, 2025, that \"ANT+ has been deprecated and is no longer supported\", and that no new ANT+ device profiles will be introduced. Garmin also says existing ANT and ANT+ devices will continue to operate as before, and that ANT+ documentation and tools remain available under the ANT+ Adopter Agreement. BLE APIs are first-class on both iOS and Android, whereas Garmin's ANT FAQ describes Android reception through an ANT USB stick on an OTG cable plus two ANT service apps, and says nothing about iPhone. The practical answer: build on BLE, and treat ANT+ as an ecosystem you interoperate with rather than a second radio you design around.",
    "body": "Every few months someone asks whether their new fitness app should support ANT+ alongside Bluetooth. In 2026 the answer is easier than it used to be, but the reasoning matters more than the conclusion, because what changed is a program and a roadmap rather than the radios already in the field.\n\n## The short version\n\nBuild on Bluetooth Low Energy. Treat ANT+ as a question about hardware your users already own, not as a second radio you design your architecture around. That is judgment, and the rest of this page is the evidence behind it, quoted from the program's own pages where they exist, plus the parts we could not verify.\n\n## What Garmin now says about the ANT+ program\n\nUntil this page's November 18, 2026 re-check, this section was graded *reported*: the official ANT+ page was unreachable through our proxy, and the dates came from consistent January 2025 coverage quoting thisisant.com. It can now be read at source. thisisant.com redirects to Garmin's developer site, whose ANT overview says \"Content from thisisant.com has now been moved to Garmin Developer\". Everything below is quoted from those pages, read that day.\n\n- **The programs ended.** Garmin's ANT downloads page states: \"The ANT+ membership program and ANT+ product certification programs, along with associated engineering support ended on June 30, 2025.\" Its FAQ adds that the ANT+ Adopter Agreement \"was updated on January 3, 2024 to remove ANT+ Certification as a requirement\", leaving adopters responsible for meeting the interoperability requirements themselves with the ANT+ documentation and design tools.\n- **ANT+ itself is deprecated.** Asked whether ANT+ is being discontinued, the FAQ answers: \"ANT+ has been deprecated and is no longer supported.\" It also says there will be no new ANT+ device profiles: the ecosystem \"is transitioning to maintaining existing profiles rather than introducing new ones\".\n- **Existing devices keep working.** Garmin's FAQ says \"existing ANT and ANT+ devices and products will continue to operate as before, and no changes were made that impact interoperability or functionality of deployed devices.\"\n- **The documents stay available.** ANT+ documentation and tools \"remain accessible\" under the ANT+ Adopter Agreement, through the same downloads page, which still carries an Android ANT+ SDK.\n- **Why.** Garmin gives \"evolving regulatory requirements, particularly around security and authentication\" as the reason. It names no specific regulation, so neither do we.\n\nRead carefully, none of that is \"ANT+ stopped working.\" Radios in the field keep transmitting, the profiles stay published, and a sensor bought in 2023 does not become inert. What ended is the organizational apparatus and the roadmap: membership, certification, engineering support and new profiles. That is exactly the part that matters if you were planning to build and certify new ANT+ hardware, and much less of the story if you are writing an app that reads sensors already in the field. Garmin's own advice for new work points the same way: its FAQ tells developers to keep supporting existing ANT-based products \"while evaluating complementary technologies such as Bluetooth LE for new feature development and broader ecosystem integration.\"\n\nIf you want to know whether any of this has moved since, we track platform and program changes in [the changes tracker](/changes) rather than editing dates into a page and hoping readers notice. [The monthly digest](/digest) gathers those tracked changes month by month, with the pages re-checked in the same month.\n\n## Why BLE is the default anyway\n\nEven before the program ended, BLE had the argument. Bluetooth Low Energy is a first-class platform API on both phone operating systems: Core Bluetooth on iOS, described by Apple as a framework to \"communicate with Bluetooth low energy and BR/EDR ('Classic') Devices\" and covered in [Core Bluetooth for fitness devices](/devices/ios-ble-fitness-devices), and on Android, whose documentation says it \"provides built-in platform support for Bluetooth Low Energy (BLE) in the central role\". No dongle, no plugin, no extra hardware in the user's pocket.\n\nThe other half of the argument is the profile ecosystem. The Bluetooth SIG publishes standard services for exactly the sensors a fitness app cares about: Heart Rate (0x180D), Cycling Power (0x1818), Cycling Speed and Cadence (0x1816), Running Speed and Cadence (0x1814), and the Fitness Machine Service (0x1826) for gym equipment. Those are the same identifiers whether you are reading them from a native iOS app, an Android app, or — on Chromium browsers — [a web page](/devices/web-bluetooth-fitness). Writing against a published profile rather than a vendor SDK is what lets one integration serve many devices; see [Bluetooth heart rate monitors](/devices/bluetooth-heart-rate-monitor) and [cycling sensors](/devices/cycling-sensors-power-cadence) for the per-profile detail.\n\n## Phones and ANT+\n\nReceiving ANT+ on a phone has historically required more than the phone. Garmin's ANT FAQ, read November 18, 2026, describes the Android route: \"Any ANT USB2 stick or newer (such as the ANTUSB-m) can be used with any Android device (phone or tablet) using a USB OTG cable by installing the ANT Radio Service and ANT USB Service from the Google Play Store if the device supports the Android USB Host Mode API.\" The FAQ says nothing about iPhone, and we did not verify any specific handset, accessory or iOS route, so if ANT+ phone reception is load-bearing for your product, check the current vendor documentation before you plan around it.\n\nWhat is safe to say as judgment: whatever the details, this is a materially higher-friction path than BLE, where the receiving capability is simply present in the operating system and the API is documented by the platform vendor.\n\n## Where ANT+ still matters\n\nThree situations, all of them about installed hardware rather than about protocol merit.\n\nYour users own Garmin-ecosystem gear. ANT+ receivers remain relevant mainly through that ecosystem, and a rider with a bike computer and a set of sensors already has a working chain that does not involve you.\n\nTheir sensors dual-broadcast. Some fitness sensors transmit on both radios; Garmin's ANT FAQ describes ANT running \"alongside Bluetooth LE using shared radio infrastructure\". In that case your phone app connects over BLE and the question resolves itself — the user's head unit keeps using ANT+, your app uses Bluetooth, and nobody has to choose.\n\nThey have a desktop or head-unit setup with a USB stick. If ANT+ is already working for a user there, nothing about the program's end asks them to change it; Garmin says deployed devices continue to operate as before.\n\n| Your situation | Reasonable default (our judgment) |\n|---|---|\n| New phone app, no hardware constraints | BLE only |\n| Users own dual-broadcast sensors | BLE from the phone; leave their head unit alone |\n| Users deep in Garmin-ecosystem hardware | BLE in the app, plus a pull-based sync from their platform account |\n| Desktop or head-unit setup already using an ANT+ stick | Change nothing on their side |\n\nFor that third row, the sync route is often the honest answer for a phone app: rather than trying to receive the sensor, read the finished activity from the user's account. [The Garmin API](/integrate/garmin-api) covers that path, and [wearable data APIs](/fitness-apis/wearable-data-apis) covers the general shape of account-level integrations.\n\n## What to actually decide\n\nPick BLE for anything you are building new. Decide separately, based on who your users are, whether you also need an account-level sync to pick up sessions recorded on hardware you never talk to directly. Those two decisions are independent, and conflating them is how teams end up building a second radio integration to solve what was really a data-import problem.\n\nAnd quote the program's own words rather than the headline. If a partner or a customer asks you to commit to something because \"ANT+ is discontinued,\" the accurate sentence, per Garmin's ANT pages, is that the membership and certification programs ended on June 30, 2025, that ANT+ is deprecated with no new profiles coming, that documentation and tools remain available under the ANT+ Adopter Agreement, and that existing devices continue to operate as before. That is a smaller claim than the one usually made, and it is the one you can defend.",
    "faqs": [
      {
        "q": "Is the ANT+ certification program really discontinued, and do existing ANT+ sensors stop working?",
        "a": "The programs ended, and existing sensors keep working. The ANT program's pages have moved from thisisant.com to Garmin's developer site, which states that the ANT+ membership and product certification programs, along with associated engineering support, ended on June 30, 2025. Garmin's ANT FAQ adds that ANT+ has been deprecated and is no longer supported, that no new ANT+ device profiles will be introduced, and that existing ANT and ANT+ devices and products will continue to operate as before. ANT+ documentation and tools remain available under the ANT+ Adopter Agreement. So nothing on those pages says sensors in the field stop transmitting; what ended is membership, certification and new profile work."
      },
      {
        "q": "Can an iPhone or Android phone receive ANT+ sensor data without extra hardware?",
        "a": "Historically this has needed more than the phone itself. Garmin's ANT FAQ describes the Android route: an ANT USB2 stick or newer on a USB OTG cable, with the ANT Radio Service and ANT USB Service apps installed from the Google Play Store, on a device that supports Android's USB Host Mode API. The FAQ says nothing about iPhone, and we did not verify any specific handset or accessory, so check current vendor documentation before planning around it. What we can say plainly is that the comparison is lopsided. Bluetooth Low Energy reception is a documented, first-class platform capability on both iOS and Android, with Apple's Core Bluetooth and Android's built-in BLE support, and needs no dongle or plugin. That asymmetry, rather than any claim about signal quality, is the practical reason new phone apps default to Bluetooth."
      },
      {
        "q": "Should a new fitness app in 2026 implement ANT+ support alongside Bluetooth Low Energy?",
        "a": "Our judgment is no, not as a second radio integration, and the program's owner now points the same way: Garmin says ANT+ is deprecated and that no new ANT+ profiles will be introduced. Build on Bluetooth Low Energy and the SIG-standard profiles, which are documented, cross-platform, and available through first-class APIs on both phone operating systems. Then treat ANT+ as a compatibility question about hardware your users already own. Where a sensor transmits on both radios, your app connects over Bluetooth and the user's head unit keeps using ANT+ with no conflict. Where users are deep in an ecosystem whose sensors you cannot reach, the better answer is usually an account-level sync that imports the finished activity, rather than trying to receive the sensor stream yourself."
      }
    ],
    "related": [
      {
        "href": "/devices/bluetooth-heart-rate-monitor",
        "label": "Bluetooth heart rate monitors"
      },
      {
        "href": "/devices/cycling-sensors-power-cadence",
        "label": "Cycling power and cadence sensors"
      },
      {
        "href": "/integrate/garmin-api",
        "label": "Integrate the Garmin API"
      },
      {
        "href": "/changes",
        "label": "Platform changes tracker"
      }
    ],
    "cta": {
      "pitch": "Program wind-downs and certification deadlines like the ANT+ one rarely arrive with a developer email, so our newsletter watches device-ecosystem and API term changes and tells you which ones actually touch your build."
    },
    "sources": [
      {
        "url": "https://developer.garmin.com/ant-program/overview/",
        "checked": "2026-11-18",
        "note": "thisisant.com redirects here; content moved from thisisant.com (snapshot)"
      },
      {
        "url": "https://developer.garmin.com/ant-program/downloads/",
        "checked": "2026-11-18",
        "note": "membership and certification programs ended June 30, 2025; ANT+ Adopter Agreement; Android ANT+ SDK (snapshot)"
      },
      {
        "url": "https://developer.garmin.com/ant-program/faq/?category=ant-changes",
        "checked": "2026-11-18",
        "note": "deprecated, no new profiles, existing devices keep operating, documentation stays available, reason given; the answers are served in the page's script bundle (snapshot)"
      },
      {
        "url": "https://developer.garmin.com/ant-program/faq/?category=ant-in-mobile-phones",
        "checked": "2026-11-18",
        "note": "Android route: ANT USB stick, OTG cable, ANT Radio Service and ANT USB Service (snapshot)"
      },
      {
        "url": "https://bitbucket.org/bluetooth-SIG/public/src/main/assigned_numbers/uuids/service_uuids.yaml",
        "checked": "2026-11-18",
        "note": "Heart Rate 0x180D, Cycling Power 0x1818, Cycling Speed and Cadence 0x1816, Running Speed and Cadence 0x1814, Fitness Machine 0x1826"
      },
      {
        "url": "https://developer.apple.com/documentation/corebluetooth",
        "checked": "2026-11-18",
        "note": "Core Bluetooth abstract"
      },
      {
        "url": "https://developer.android.com/develop/connectivity/bluetooth/ble/ble-overview",
        "checked": "2026-11-18",
        "note": "built-in platform support for BLE in the central role"
      },
      {
        "url": "https://caniuse.com/web-bluetooth",
        "checked": "2026-11-18",
        "note": "Chromium-only support, read from the caniuse dataset on GitHub"
      }
    ]
  },
  {
    "slug": "web-bluetooth-fitness",
    "primaryQuery": "web bluetooth fitness app browser",
    "h1": "Web Bluetooth for Fitness Apps in the Browser (2026)",
    "metaTitle": "Web Bluetooth for Fitness: Browser Support in 2026",
    "metaDescription": "Chrome 56+, Edge 79+, Opera 43+, Samsung Internet 6.2+, and not Firefox or Safari. What that support matrix means for a browser-based fitness product.",
    "updated": "2026-12-29",
    "answer": "Web Bluetooth lets a web page talk to heart rate straps and gym machines over the same standard GATT profiles a native app uses, but the browser support is the whole story. Per the caniuse dataset, it is supported in Chrome 56 and later, Edge 79 and later, Opera 43 and later, and Samsung Internet 6.2 and later; it is not supported in Firefox at any version, and not in Safari on desktop or iOS, where a third-party Safari web extension can polyfill the API but is not part of WebKit. Support also varies by operating system: the Web Bluetooth Community Group's status file says Chrome ships it without a flag on Android, ChromeOS, Mac and Windows, and that Linux is partially implemented and not supported. Both were read on December 29, 2026. The product conclusion follows directly: a Chromium-only, kiosk-style or desktop experience is viable, and any product that must reach iPhone users in Safari cannot be built on it.",
    "sources": [
      {
        "url": "https://github.com/Fyrd/caniuse/blob/main/features-json/web-bluetooth.json",
        "checked": "2026-12-29",
        "note": "Chrome 56, Edge 79, Opera 43, Samsung Internet 6.2-6.4; Firefox, Safari and iOS Safari unsupported; status unofficial; iOS Safari extension polyfill note"
      },
      {
        "url": "https://github.com/WebBluetoothCG/web-bluetooth/blob/main/implementation-status.md",
        "checked": "2026-12-29",
        "note": "Chrome ships without a flag on Android, ChromeOS, Mac, Windows; Linux partial and not supported; Windows 10 1703; Opera desktop not working; Firefox and Safari no plan"
      },
      {
        "url": "https://github.com/WebBluetoothCG/web-bluetooth/blob/main/index.bs",
        "checked": "2026-12-29",
        "note": "Bluetooth interface is SecureContext; only secure contexts can access Bluetooth devices; a user gesture is required to trigger a scan"
      }
    ],
    "body": "Web Bluetooth is one of those APIs where the interesting engineering question is settled before you write a line of code. The API is capable, the profiles are the standard ones, and the browser support matrix decides whether your product can exist. So start there.\n\n## Where it runs\n\nPer the caniuse dataset, which is the source we checked:\n\n| Browser | Web Bluetooth |\n|---|---|\n| Chrome | 56 and later |\n| Edge | 79 and later |\n| Opera | 43 and later |\n| Samsung Internet | 6.2 and later |\n| Firefox | Not supported, any version |\n| Safari, desktop and iOS | Not supported |\n\nThose rows were re-read on December 29, 2026 from the caniuse feature file on GitHub, which marks the feature's status as unofficial and describes it as letting sites \"communicate over GATT with nearby user-selected Bluetooth devices in a secure and privacy-preserving way.\"\n\nSupport also varies by operating system, and the dataset points to the Web Bluetooth Community Group's implementation status file for the detail. For Chrome that file says: \"In Android, Chrome OS, Mac and Windows, the GATT Communication API is shipped without any flag,\" while \"Linux is partially implemented and not supported\" and needs an experimental flag. The Windows implementation \"requires Windows 10 version 1703 (Creators Update).\" So a Linux kiosk is not a supported target today, whatever the browser version.\n\nTwo more rows in that file cut against the version table. Opera is \"Supported but not working on latest versions on desktop,\" though it \"Works on Android since version 46.\" And for both Firefox and Safari the file's words are \"Not supported and no plan to support it in the near future.\"\n\nOn iOS specifically: there is no native support in Safari. The dataset's note says a third-party Safari web extension polyfills `navigator.bluetooth` by bridging to CoreBluetooth, \"so a website can use Web Bluetooth once a user installs and enables the extension,\" and adds: \"This is userland support and not part of WebKit, so the support status above stays unsupported.\" It is not something you can assume any of your users have. A web page loaded in Safari on an iPhone cannot connect to a heart rate strap, and no amount of feature detection changes that.\n\nFeature-detect anyway. Not because it will rescue the unsupported browsers, but because the alternative is a page that appears to hang when a user opens it in Firefox. Detect, and route to whatever your fallback is — a native app, a manual entry form, or an honest explanation.\n\n## Why the profiles are the same ones\n\nThe reason Web Bluetooth is worth considering at all is that it is not a separate ecosystem. A browser-based fitness page talks to the same SIG-standard GATT services a native app does: Heart Rate (0x180D) with its Heart Rate Measurement characteristic ([0x2A37](/bluetooth-fitness/heart-rate-measurement)), the Fitness Machine Service (0x1826) for gym equipment, Cycling Power (0x1818), Cycling Speed and Cadence (0x1816), Running Speed and Cadence (0x1814).\n\nThat has a real architectural payoff. The parsing, the unit handling, the reconnection semantics and the domain model you build for [Bluetooth heart rate monitors](/devices/bluetooth-heart-rate-monitor) or [FTMS machines](/devices/ftms-fitness-machine-service) are not browser-specific work — they are the same concepts you would implement in [Core Bluetooth on iOS](/devices/ios-ble-fitness-devices). Only the transport API differs. Teams that write their device layer against the profile rather than against the platform API end up with the browser version as a port rather than a rewrite.\n\nFor wire formats, go to the FTMS specification published by the Bluetooth SIG and the corresponding SIG service specifications. We are not going to paraphrase packet layouts from memory here, and neither should your implementation.\n\n## Secure context and user gesture\n\nThe API requires a secure context and an explicit user action before a page can reach a device — you do not get to scan for nearby sensors on page load. Both are in the specification's source, read on December 29, 2026. Its interface is declared `[Exposed=Window, SecureContext]`, and its security section says \"this specification requires that only secure contexts can access Bluetooth devices.\" On the gesture, the same document says \"This spec does require a user gesture for a website to trigger a scan.\" The spec is a Community Group draft, which is why caniuse lists the feature as unofficial.\n\nPlan the product around the shape of it regardless. Device selection is a user-initiated moment, not something that happens in the background while a page warms up, and that constrains the interface: there will be a button, the user will press it, and a chooser will appear. Design for that instead of hoping to hide it.\n\n## Where the web version is the right call\n\nThree product situations where our judgment is that Web Bluetooth earns its place.\n\n**Gym and studio kiosks.** You control the hardware, you control the browser, and Chromium on a fixed screen is a completely reasonable target, provided the kiosk runs ChromeOS, Android, macOS or Windows and not Linux. A rowing machine or bike feeding a leaderboard display is exactly the case where \"Chromium only\" costs nothing. [Rowing machine data](/devices/rowing-machine-data) and [indoor bike trainer integration](/devices/indoor-bike-trainer-integration) cover the profile side.\n\n**Desktop-first tools.** Coach dashboards, lab setups, bike-fitting rigs, internal test harnesses. The users are at a computer, you can specify the browser, and shipping a web page is dramatically cheaper than shipping a signed desktop application.\n\n**Prototypes and device exploration.** Before you commit to a native BLE layer, a browser page is the fastest way to see what a machine actually advertises and what it actually sends. That alone justifies knowing the API exists.\n\n## Where it is not\n\nAny consumer product that must reach iPhone users in the browser. This is not a hedge or a \"degraded experience\" caveat — Safari on iOS does not support the API, so the connect flow does not exist there. If iPhone reach in a browser is a requirement, Web Bluetooth is not the technology, and the decision is a native app or a different data source entirely, such as an account-level sync through [wearable data APIs](/fitness-apis/wearable-data-apis).\n\nThe same applies, less dramatically, to Firefox users on desktop. If a meaningful share of your audience is there, plan the fallback before you build the happy path.\n\n## One more honest caveat about machines\n\nIf you are planning browser-based control of gym equipment — changing resistance or incline rather than just reading data — note that FTMS defines a Fitness Machine Control Point characteristic (0x2AD9), and that integrators commonly report that many machines broadcast data while ignoring or restricting remote-control commands outside the manufacturer's own app, varying by model and region. Treat control as a per-model capability you have to test on the actual hardware, in the browser you intend to ship, not as something the profile guarantees. [FTMS](/devices/ftms-fitness-machine-service) goes into what the specification defines; [testing BLE fitness device integrations](/devices/testing-ble-fitness-devices) covers how to find out what a specific machine does.",
    "faqs": [
      {
        "q": "Can a web page use Web Bluetooth to connect a heart rate strap in Safari on iPhone?",
        "a": "No. Per the caniuse dataset, Safari does not support Web Bluetooth on desktop or on iOS. A third-party Safari web extension can polyfill the API once a user installs and enables it, but the dataset calls that userland support that is not part of WebKit, and it is not something you can assume your users have installed, so a page loaded in an ordinary Safari on an iPhone has no path to a heart rate strap. Feature detection will correctly report the API as absent, and there is no flag or permission that changes that. If reaching iPhone users through a browser is a hard requirement for your product, Web Bluetooth is the wrong technology and you need either a native app or an account-level data sync."
      },
      {
        "q": "Which browsers support Web Bluetooth for talking to fitness sensors and machines?",
        "a": "Per the caniuse dataset, the supporting browsers are Chrome from version 56, Edge from 79, Opera from 43, and Samsung Internet from 6.2. Firefox does not support it in any version, and Safari does not support it on desktop or iOS. Support also varies by operating system: the Web Bluetooth Community Group's status file says Chrome ships the API without a flag on Android, ChromeOS, Mac and Windows, and that Linux is partially implemented and not supported. It also notes Opera is not working on recent desktop versions. In practice that means Chromium is the target. Feature-detect and route unsupported browsers to a fallback rather than leaving a connect button that appears to do nothing, because a silent failure at the device chooser is indistinguishable from a broken page."
      },
      {
        "q": "Does a Web Bluetooth fitness page read the same GATT services as a native app?",
        "a": "Yes, and that is the main reason to consider it. A browser page connects to the same SIG-standard services a native application would: Heart Rate at 0x180D with the Heart Rate Measurement characteristic 0x2A37, the Fitness Machine Service at 0x1826 for gym equipment, Cycling Power at 0x1818, Cycling Speed and Cadence at 0x1816, and Running Speed and Cadence at 0x1814. The transport API differs between the browser and a native framework, but the profile, the characteristics and the domain model do not. Teams that write their device layer against the profile rather than the platform API can port between the two rather than reimplementing."
      }
    ],
    "related": [
      {
        "href": "/devices/bluetooth-heart-rate-monitor",
        "label": "Bluetooth heart rate monitors"
      },
      {
        "href": "/devices/ftms-fitness-machine-service",
        "label": "The Fitness Machine Service"
      },
      {
        "href": "/devices/ios-ble-fitness-devices",
        "label": "Core Bluetooth for fitness devices"
      },
      {
        "href": "/fitness-apis/wearable-data-apis",
        "label": "Wearable data APIs"
      },
      {
        "href": "/bluetooth-fitness",
        "label": "Bluetooth GATT byte layouts"
      },
      {
        "href": "/devices/heart-rate-api-for-games",
        "label": "Heart rate APIs for games and overlays"
      }
    ],
    "cta": {
      "pitch": "Browser support for device APIs moves without announcements, and our newsletter tracks those shifts alongside the vendor term changes and ecosystem deadlines that decide whether a web-based device integration stays shippable."
    }
  },
  {
    "slug": "ios-ble-fitness-devices",
    "primaryQuery": "ios core bluetooth fitness devices",
    "h1": "Core Bluetooth for Fitness Devices on iOS (2026)",
    "metaTitle": "Core Bluetooth for Fitness Devices on iOS",
    "metaDescription": "CBCentralManager, the Info.plist key your app crashes without, Apple's no-subclassing rule, and a thin BLE layer you can actually test in CI.",
    "updated": "2026-08-14",
    "answer": "Core Bluetooth is the iOS framework for talking to heart rate straps, cycling sensors and gym machines, and Apple's abstract for it is to communicate with Bluetooth low energy and BR/EDR Classic devices. Your fitness app is almost always the central: CBCentralManager scans for, connects to and manages peripherals, while CBPeripheralManager is the other role, for advertising services from the device your code runs on. Since iOS 13 you must include NSBluetoothAlwaysUsageDescription in Info.plist, and Apple states that your app will crash if its Info.plist doesn't include usage description keys for the types of data it needs to access; iOS 12 and earlier used NSBluetoothPeripheralUsageDescription. Apple also says not to subclass any Core Bluetooth class, because overriding them isn't supported and results in undefined behavior. Keep the framework behind a narrow protocol so recorded device data can drive the rest of your pipeline without hardware.",
    "body": "Core Bluetooth is a small API surface with a few sharp edges, and most of the pain teams hit on iOS comes from three of them: a missing Info.plist key, an attempt to make the framework testable by subclassing it, and a device layer that has spread through the codebase so that nothing downstream can run without hardware in the room. All three are avoidable on day one.\n\n## What the framework covers\n\nApple's abstract for Core Bluetooth is precise about scope: \"Communicate with Bluetooth low energy and BR/EDR ('Classic') Devices.\" For fitness work you are almost entirely in Bluetooth Low Energy territory, because the sensors and machines you care about publish SIG-standard GATT services — Heart Rate (0x180D), Cycling Power (0x1818), Cycling Speed and Cadence (0x1816), Running Speed and Cadence (0x1814), and the Fitness Machine Service (0x1826).\n\nThat is worth internalizing before you write anything: the interesting part of your integration is the profile, not the framework. Core Bluetooth is the transport. The knowledge that transfers between iOS, Android and [the browser](/devices/web-bluetooth-fitness) lives in the profile documents, and we point at the SIG specifications for wire formats rather than restating them.\n\n## Central or peripheral\n\nApple describes two roles. `CBCentralManager` handles the central side: scanning, connecting, and managing discovered peripherals. `CBPeripheralManager` handles the peripheral side, advertising local services from your own device.\n\nFor a fitness app reading a strap, a power meter or a treadmill, you are the central and the sensor is the peripheral. `CBCentralManager` is where you will spend your time. `CBPeripheralManager` becomes relevant only if your app is the thing being read — a phone pretending to be a sensor, which is occasionally useful in test rigs and rarely what a consumer product needs.\n\nGetting the role right at the start matters because the two APIs are not interchangeable and a team that starts on the wrong one usually notices late.\n\n## The Info.plist key, and Apple's warning about it\n\nFrom iOS 13 onward, accessing Core Bluetooth APIs requires `NSBluetoothAlwaysUsageDescription` in your Info.plist. On iOS 12 and earlier the key was `NSBluetoothPeripheralUsageDescription`.\n\nApple's sentence about what happens if you skip it is blunt: \"Your app will crash if its Info.plist doesn't include usage description keys for the types of data it needs to access.\"\n\nThis is the single most common first-run failure in a new BLE integration, and it has a nasty property: it is invisible in code review, because nothing in the Swift file is wrong. The check belongs in your build, not in your memory. Add an assertion in a test or a build-phase script that the key is present and non-empty, because a plist merge, a target duplication or a fresh app extension can drop it long after somebody first added it.\n\nWrite the string for the user, not for the reviewer. \"Connects to your heart rate strap and gym equipment\" tells someone what they are agreeing to; a sentence about Bluetooth peripherals does not.\n\n## Do not subclass\n\nApple states it without qualification: \"Don't subclass any of the classes of the Core Bluetooth framework. Overriding these classes isn't supported and results in undefined behavior.\"\n\nThat closes off the shortcut people reach for when they want a testable BLE layer, and it closes it for the right reason. A subclassed central manager would still be a real central manager holding a real connection to the Bluetooth stack, so you would be fighting the framework to produce a fake that is not actually fake. The supported route is to define your own protocol and let a real Core Bluetooth implementation sit behind it, which is where the next section goes.\n\n## One platform caveat\n\nBackground modes are not supported in iPad apps running on macOS. If your product ships as an iPad app that also runs on Mac and you were relying on background Bluetooth behavior, that is a documented limitation to design around rather than a bug to file.\n\n## Keep the framework in one thin layer\n\nThis is judgment, not Apple's advice, but it is the structural decision that decides how much of your product can be tested and how much of it can be reused.\n\nDefine a protocol that expresses what your app asks of a device, and nothing wider. Not \"scan,\" \"discover services,\" \"discover characteristics,\" \"set notify\" — those are Core Bluetooth's vocabulary, and a protocol that mirrors them has bought you an extra type and nothing else. Express your own questions instead: connect to a heart rate source, stream heart rate readings, stop. The adapter behind the protocol is the only file that imports CoreBluetooth.\n\nEverything downstream — smoothing, zone calculation, interval detection, session assembly, whatever your product actually does — takes your domain types and can be driven by recorded data with no radio involved. That is what makes [testing BLE fitness device integrations](/devices/testing-ble-fitness-devices) possible at all, and it mirrors the seam pattern used for camera features in [testing camera features without a device](/test/camera-features-without-a-device).\n\nThe rule of thumb: put the seam at the point where the last `CB` type disappears from your call graph, and push that point as early as you can. Devices, connection state and characteristic notifications should turn into your own types within a few lines of arriving.\n\n## Where the data goes afterward\n\nA BLE session that only lives in memory is half a product. Live readings usually need to end up somewhere durable and, on iOS, usually in HealthKit — a separate integration with its own permissions model, covered in [integrating HealthKit](/integrate/healthkit). If your app is also reading wrist heart rate, [live heart rate from Apple Watch](/devices/apple-watch-live-heart-rate) explains why that path is a workout session rather than a store query, and why the two can end up delivering overlapping data for the same minutes. Reconciling overlapping sources is its own problem; [deduplicating health data](/architecture/deduplicate-health-data) is where that lives.",
    "faqs": [
      {
        "q": "Which Info.plist key does Core Bluetooth require on iOS 13 and later?",
        "a": "NSBluetoothAlwaysUsageDescription. It is required to access Core Bluetooth APIs from iOS 13 onward; iOS 12 and earlier used NSBluetoothPeripheralUsageDescription. Apple's warning is unambiguous: your app will crash if its Info.plist doesn't include usage description keys for the types of data it needs to access. Because nothing in your Swift code looks wrong when the key is missing, this is worth enforcing mechanically rather than remembering. Add a test or a build-phase check that asserts the key exists and is non-empty, since plist merges, duplicated targets and new app extensions all drop it easily. Write the description for the user, naming the devices you connect to."
      },
      {
        "q": "Should an iOS fitness app use CBCentralManager or CBPeripheralManager for a heart rate strap?",
        "a": "CBCentralManager. Apple describes the central role as scanning for, connecting to, and managing peripherals, which is exactly what an app reading a strap, a power meter or a treadmill does: the sensor is the peripheral and your app is the central. CBPeripheralManager is the opposite role, used to advertise local services from the device your code runs on, so it applies when the phone is the thing being read rather than the thing reading. That is occasionally useful in a test rig and rarely what a consumer fitness product needs. The two APIs are not interchangeable, so pick the role deliberately before writing the connection layer."
      },
      {
        "q": "Can I subclass CBCentralManager or CBPeripheral to make my BLE fitness layer testable?",
        "a": "No, and Apple says so directly: don't subclass any of the classes of the Core Bluetooth framework, because overriding these classes isn't supported and results in undefined behavior. The instinct is understandable, since a fake central manager looks like the easy route to a testable device layer, but a subclass would still be a real manager attached to the real Bluetooth stack. The supported approach is to define your own narrow protocol expressing what your app asks of a device, put a Core Bluetooth adapter behind it as the only file importing the framework, and let everything downstream run against recorded data with no radio involved."
      }
    ],
    "related": [
      {
        "href": "/devices/testing-ble-fitness-devices",
        "label": "Testing BLE device integrations"
      },
      {
        "href": "/devices/bluetooth-heart-rate-monitor",
        "label": "Bluetooth heart rate monitors"
      },
      {
        "href": "/devices/apple-watch-live-heart-rate",
        "label": "Apple Watch live heart rate"
      },
      {
        "href": "/integrate/healthkit",
        "label": "Integrate HealthKit"
      },
      {
        "href": "/bluetooth-fitness",
        "label": "Bluetooth GATT byte layouts"
      }
    ],
    "cta": {
      "pitch": "Apple changes usage-description requirements and background rules between iOS releases, and our newsletter flags those deadlines and device-ecosystem shifts before they turn into a crash on somebody's first run."
    }
  },
  {
    "slug": "testing-ble-fitness-devices",
    "primaryQuery": "test bluetooth fitness device integration",
    "h1": "Testing Bluetooth Fitness Device Integrations (2026)",
    "metaTitle": "Testing BLE Fitness Device Integrations: Record and Replay",
    "metaDescription": "A physical device is the only reliable BLE test target. Build a seam so recorded notification streams drive your pipeline in CI, plus a manual matrix.",
    "updated": "2026-08-14",
    "answer": "A physical device is the only reliable test target for live Bluetooth behavior, so the goal is not to fake the radio but to make sure almost nothing in your product depends on it. Put a narrow seam between the platform Bluetooth API and everything downstream, record real notification streams from real sensors and machines, and replay those recordings as fixtures in CI so parsing, aggregation and session assembly are covered without hardware. That leaves a small set of behaviors that only a device lab catches, in our judgment: first-time pairing, reconnection after a dropout, and interference in a room full of other sensors. Cover those with a short manual matrix per release rather than pretending a green CI run has tested them.",
    "body": "The temptation with Bluetooth testing is to look for a simulator that pretends to be a heart rate strap. Resist it — chasing one solves the least interesting part of the problem. The parsing, the session assembly, the reconnect state machine, the arithmetic your users actually see: none of that needs a radio, and all of it is where the bugs are.\n\nThe rule we use, borrowed from the pattern this site published for camera features in [testing camera features without a device](/test/camera-features-without-a-device): a physical device is the only reliable test target for live BLE behavior, so design a seam that lets recorded data drive the pipeline in CI.\n\n## The seam\n\nYou need one boundary in the codebase, placed early and kept narrow. Above it: the platform Bluetooth API — Core Bluetooth on iOS, covered in [Core Bluetooth for fitness devices](/devices/ios-ble-fitness-devices), the Android stack, or the browser API discussed in [Web Bluetooth for fitness](/devices/web-bluetooth-fitness). Below it: your own types, and everything your product does with them.\n\nThe protocol should express your questions, not the framework's. \"Stream heart rate readings from the connected source\" is a question your app asks; \"discover characteristics for service\" is the framework's vocabulary leaking through. If your protocol reads like a thin renaming of the platform API, the seam is in the wrong place.\n\nThe placement rule: the last platform Bluetooth type should disappear from your call graph within a few lines of a notification arriving. Everything after that point is testable without hardware, and the amount of your product sitting after that point is the number you are maximizing.\n\n## What to record\n\nOnce the seam exists, the fixtures are recordings. Capture, from real hardware, the stream of characteristic notifications with their arrival timestamps, and the device's advertised services and characteristics at connect time. That is enough to replay a session deterministically through your parser and everything downstream.\n\nRecord from more than one device per profile. A single strap or a single treadmill teaches you what one manufacturer does, and the whole reason to write against a published profile is that you will meet others. Cover the profiles your product touches — Heart Rate (0x180D) with its Heart Rate Measurement characteristic ([0x2A37](/bluetooth-fitness/heart-rate-measurement)), Cycling Power (0x1818), Cycling Speed and Cadence (0x1816), Running Speed and Cadence (0x1814), and the Fitness Machine Service (0x1826) with its per-machine-type data characteristics for treadmills, cross trainers, step climbers, stair climbers, rowers and indoor bikes.\n\nRecord the ugly sessions specifically, because the clean ones are the ones you collect by accident. A dropout in the middle. A user who walked out of range and came back. A machine that stopped notifying and resumed. A device that advertises a service and then does not deliver what you expected. Those are worth more than a hundred clean minutes, for the reason given in [mocking wearable data](/test/mock-wearable-data): a fixture that cannot fail your code is not a test.\n\nKeep the recordings with your source and pin them. A fixture set that drifts is a suite that stops meaning anything.\n\n## What CI can genuinely claim\n\nWith recordings driving the seam, a normal CI run can cover parsing of each profile you support, unit conversions, handling of a notification stream that stops and resumes, session assembly and interval detection, aggregation and rollups, and the UI states for connecting, connected, stale and disconnected.\n\nThat is most of your product, and it should run in milliseconds with no hardware attached. On what a simulator does or does not offer for Bluetooth: we are not making a claim either way, because that is exactly the kind of platform detail that changes between releases and gets repeated as folklore long after it stops being true. The position that holds regardless is the one above — a physical device is the only reliable target for live BLE behavior, so build so that you need it rarely.\n\n## What only real hardware catches\n\nJudgment, based on the failures that recur in this category rather than on any published study.\n\n**First-time pairing.** The first connection between a specific phone model, a specific OS version and a specific sensor is where permission prompts, bonding behavior and manufacturer quirks all land at once. A recording made after a successful pairing cannot reproduce the pairing.\n\n**Reconnection.** Users walk away from the bike, put the phone in a locker, get a call, or let the screen sleep. Whether your app comes back, how fast, and whether it produces a duplicate session when it does, is a hardware-and-OS question.\n\n**Interference and crowding.** A gym floor with a dozen active sensors is not a desk with one strap. Discovery times, connection stability and chooser ordering all change.\n\n**Per-machine control behavior.** Integrators commonly report that many machines broadcast FTMS data but ignore or restrict remote-control commands for speed, incline or resistance outside the manufacturer's own app, and that control support varies per machine and region. Treat control as a per-model capability you must test on the actual machine — see [FTMS](/devices/ftms-fitness-machine-service) and [treadmill app integration](/devices/treadmill-app-integration).\n\n## A manual matrix worth keeping short\n\nSmall enough that somebody will actually run it before a release. Ours would be roughly this shape, adapted to the profiles you support:\n\n| Check | Why hardware is required |\n|---|---|\n| First pairing on a clean install, one iOS and one Android handset | Permission prompts and bonding only happen once per device pair |\n| Walk out of range for a minute, return | Reconnection timing and duplicate-session behavior |\n| Background or lock the phone mid-session, return | OS scheduling, not reproducible from a recording |\n| Battery-low or mid-session power-off on the sensor | Disconnect path with no clean close |\n| Two sensors of the same profile present | Chooser behavior and connecting to the wrong one |\n| One control command per machine model you claim to support | Control support is reported to vary per machine and region |\n\nRun it on every release that touches the device layer, and on every OS major version. Record the result somewhere durable — [the device lab and CI](/test/device-lab-and-ci) covers how a small hardware pass fits alongside an automated suite.\n\n## The honest split\n\nAutomate the parsers, the state machine, the assembly and the arithmetic against pinned recordings, strictly enough that they can fail. Keep a short manual matrix for pairing, reconnection, interference and per-model control. And when production breaks, capture the notification stream that caused it and promote it to a fixture, because the tenth failure mode is in your users' gyms right now and not on this page.",
    "faqs": [
      {
        "q": "Can I test a Bluetooth heart rate strap integration without physical hardware?",
        "a": "Not the live radio behavior. A physical device is the only reliable test target for live BLE behavior, so the productive move is designing a seam that lets recorded data drive the pipeline in CI rather than hunting for a way to fake the radio. Record real characteristic notification streams with their arrival timestamps from real sensors, pin those recordings as fixtures, and replay them through everything below the seam. That covers parsing, unit handling, dropout and resume handling, session assembly and every rollup your users see. What remains hardware-only is a short list: first-time pairing, reconnection after going out of range, interference in a crowded room, and per-model machine control behavior."
      },
      {
        "q": "What should I record from a BLE fitness sensor or machine to replay as a test fixture?",
        "a": "Two things are enough for deterministic replay: the device's advertised services and characteristics at connect time, and the stream of characteristic notifications with their arrival timestamps. Record from more than one device per profile, because a single strap or treadmill only teaches you one manufacturer's behavior and writing against a published profile is precisely a bet that you will meet others. Prioritize the ugly sessions over the clean ones: a dropout mid-session, a walk out of range and back, a machine that stops notifying and resumes, a device advertising a service it does not populate as expected. Pin the fixtures in source so the suite does not drift."
      },
      {
        "q": "Which Bluetooth fitness device failures only show up with real hardware in the room?",
        "a": "In our judgment, four categories. First-time pairing, where permission prompts, bonding and manufacturer quirks all arrive at once for a specific handset, OS version and sensor combination, and which a recording made afterward cannot reproduce. Reconnection, covering whether your app recovers when a user walks away or the screen sleeps, and whether it creates a duplicate session on return. Interference and crowding, since a gym floor with a dozen active sensors behaves nothing like a desk with one strap. And per-model control behavior on gym equipment, since integrators commonly report that many machines broadcast data while ignoring or restricting remote-control commands outside the manufacturer's own app."
      }
    ],
    "related": [
      {
        "href": "/devices/ios-ble-fitness-devices",
        "label": "Core Bluetooth for fitness devices"
      },
      {
        "href": "/devices/ftms-fitness-machine-service",
        "label": "The Fitness Machine Service"
      },
      {
        "href": "/test/camera-features-without-a-device",
        "label": "Testing camera features without a device"
      },
      {
        "href": "/test/device-lab-and-ci",
        "label": "The device lab and CI"
      },
      {
        "href": "/bluetooth-fitness",
        "label": "Bluetooth GATT byte layouts"
      }
    ],
    "cta": {
      "pitch": "Firmware revisions, OS releases and vendor policy changes quietly break device integrations that passed last month, so our newsletter tracks the ecosystem changes and deadlines that should send you back to the hardware bench."
    }
  },
  {
    "slug": "heart-rate-overlay-for-streaming",
    "primaryQuery": "heart rate overlay for streaming",
    "h1": "Heart Rate Overlay for Streaming GTA 6 and Other Games (2026)",
    "metaTitle": "Heart Rate Overlay for Streaming: Pulsoid, HypeRate, OBS",
    "metaDescription": "Put your live heart rate on a GTA 6 stream: how Pulsoid and HypeRate relay a strap or watch to an OBS browser source, the native plugin, and Streamer.bot.",
    "updated": "2026-11-21",
    "answer": "A heart rate overlay is a small web page or plugin that your streaming software draws over the game. In the usual setup a chest strap or watch sends readings to a phone app, the app uploads them to a service such as Pulsoid or HypeRate, and the service gives you a widget URL that you add as a browser source in OBS or Streamlabs. HypeRate also lists a native OBS plugin with heart rate sources and filters, and Pulsoid lists a Twitch extension that needs no browser source. For a console game such as GTA 6, the overlay lives in the streaming software on the computer that captures the console, never on the console itself.",
    "body": "Grand Theft Auto VI is out: Rockstar's own page says \"Grand Theft Auto VI Out Now\" and lists PlayStation 5 and Xbox Series X|S, and the Business Wire launch release dated November 19, 2026 says the same two platforms. Plenty of people streaming it want their pulse in a corner of the frame. This page covers how that works with two hosted heart rate services, Pulsoid and HypeRate, and what actually carries the number from your body to your viewers. This site is not affiliated with Rockstar Games, Pulsoid or HypeRate; product details below come from each vendor's own pages and OBS forum listings, read on November 21, 2026.\n\n## How the number gets from your chest to the stream\n\nA hosted overlay is a relay. Pulsoid's OBS forum listing spells out its version step by step: the app lists the BLE devices near you and you choose your monitor, \"The heart Rate monitor connects to the Pulsoid app on your phone\", the app \"sends heart rate data through an Internet connection\", and to put it on stream you \"copy the widget URL from the Configuration page and add it as a Browser Source in OBS\".\n\n```text\nchest strap or armband (Bluetooth Heart Rate service, 0x180D)\n  -> phone or watch app\n  -> the vendor's servers, over the internet\n  -> a widget URL, which is just a web page\n  -> a browser source in OBS or Streamlabs\n  -> your stream\n```\n\nThe first hop is a standard, which is why both services can list many strap brands. A conforming chest strap or armband exposes the Bluetooth SIG's Heart Rate service, listed in the SIG's assigned numbers as 0x180D, and pushes each reading as a notification on the Heart Rate Measurement characteristic, 0x2A37. The [Heart Rate Measurement byte layout](/bluetooth-fitness/heart-rate-measurement) has its own page, and the pairing flow is in [connecting a Bluetooth heart rate monitor to an app](/devices/bluetooth-heart-rate-monitor). A watch is a different first hop: it measures on the wrist and its own app does the sending. How a watch app gets a reading that updates during activity, rather than a delayed sample from the health store, is covered in [live heart rate from Apple Watch](/devices/apple-watch-live-heart-rate).\n\nTwo consequences follow from the shape of the chain, and they are our reading rather than anything either vendor states:\n\n- **Every hop fails on its own.** A strap that lost skin contact, a phone that put the app to sleep, a dropped connection and a stale browser source all look identical on stream: the number stops moving. Walk the chain from the strap outward before you start reloading OBS.\n- **The overlay needs the internet even though the strap is a meter from the PC.** The cloud hop is what makes setup quick, and it is also why the number freezes when your phone loses its connection.\n\n## Pulsoid\n\nPulsoid's homepage says you can set up a widget for a Twitch or YouTube stream \"in less than 3 minutes\" and names where it goes: \"Add your widget as a browser source in OBS, Streamlabs, Streamelements, XSplit, etc.\" It lists chest straps (Polar H10, CooSpo H808S, Wahoo TICKR), arm bands, Apple Watch, Wear OS, Samsung Galaxy and Fitbit as heart rate sources, and says of its mobile app that it is \"Also available on Windows\". The OBS listing's own setup list is short: a supported monitor, the Android or iOS app, and an account on pulsoid.net.\n\nOn the widget side the homepage advertises \"60+ widgets and overlays\", and the OBS listing names the kinds: custom images, sound alerts, graph, calories, animated text, max, zones bar and speedometer, with fonts, colors, ranges and transparency set on the Configuration page. For a GTA stream specifically, the listing says \"There are a lot of heart rate widgets styled to match your game\", and GTA is in its list next to Resident Evil, Minecraft, Dead by Daylight and Valorant. The listing does not say whether its GTA designs were drawn for GTA VI or for an earlier game in the series, so look at the gallery before assuming a match.\n\nTwo more Pulsoid features matter for a streamer. The OBS listing's update log includes a Pulsoid Twitch Extension, described as a way to \"Show your heart rate directly on Twitch without adding an OBS Browser Source!\" And the homepage lists integrations with Voicemod, LumiaStream, Streamer.bot and Discord. The homepage also offers a paid BRO plan next to \"Get started for free\"; neither page we read states the plan's price, so we do not either.\n\n## HypeRate\n\nHypeRate's llms.txt says it connects wearables (Apple Watch, Wear OS, Garmin, Fitbit, Amazfit, Polar) to streaming software, and that there is \"No account required to get started.\" Its overlay route is the same browser-source model, \"OBS and Streamlabs integration via browser source\", and its web studio at studio.hyperate.io is described as a free studio for stream overlays \"for OBS, Streamlabs and TikTok Live Studio\". HypeRate also lists a Web Bluetooth mode: \"Stream your heart rate directly from your browser, no smartphone needed\". That takes the phone out of the chain, and it inherits the browser support limits set out in [Web Bluetooth for fitness devices](/devices/web-bluetooth-fitness).\n\nThe newer HypeRate option is native to OBS. The OBS forum lists a HypeRate Studio Plugin at v0.1.11, first released July 9, 2026, for Windows, macOS and Linux, 64-bit, with a minimum OBS Studio version of 32.0.2. The listing says it \"provides sources and filters that use live heart rate data from HypeRate directly inside OBS scenes\":\n\n- **Heart Rate Source**: the live value, for other sources and plugin components to use.\n- **BPM Display Source**: \"a native OBS text source\" that takes the standard OBS text properties, including font, size, color, alignment and outline.\n- **Heartbeat Filter**: scales an image, text, media or camera source in time with the incoming BPM.\n- **Automation**: heartbeat sounds, heart rate zones, smoothing, and Pulse Actions, which let OBS sources react to user-defined thresholds and zones.\n\nSetup, per the listing, is to install the plugin, start OBS, enter your HypeRate ID, and add a source or filter. The source code is linked on GitHub, and the listing discloses that \"AI-assisted development tools were used during the development of this project.\" Our view: a native source avoids running a web page inside OBS, at the price of a plugin that has to keep up with OBS releases, and a 0.1 version number is a good reason to keep a browser-source widget in a backup scene.\n\n## Making the overlay react\n\nStreamer.bot's documentation for its HypeRate.io integration is headed \"Trigger actions based on your heart rate\". You enter your HypeRate ID under Integrations, optionally turn on Auto Connect and Auto Reconnect, and Streamer.bot then receives heart rate events you can attach actions to. The same page notes: \"You can enter internal-testing in this field to have fake testing data sent to Streamer.bot\", which lets you build and test scenes before the strap is on. Pulsoid's homepage lists Streamer.bot among its own integrations, and HypeRate's plugin handles thresholds inside OBS through Pulse Actions.\n\nSome design notes, offered as our recommendation and not as any vendor's rule:\n\n- **Smooth before you trigger.** HypeRate's listing describes its smoothing option as a way \"to reduce rapid visual changes caused by short fluctuations\". Any threshold you set on a raw value will fire on noise.\n- **Use two thresholds, not one.** Enter a \"high\" scene at one value and leave it at a lower one, or the scene will flicker while you sit on the boundary.\n- **Think twice about scares tied to your pulse.** Viewer alerts designed to push your heart rate up are a loop with your body as the target. Cap how often they can fire.\n- **Show stale data as stale.** If readings stop, hide or dim the widget rather than leaving a number on screen that quietly stopped being true.\n\n## Console streams: where the overlay lives\n\nGTA VI runs on a console, and none of this setup touches the console. The overlay is drawn by your streaming software, so it lives in OBS, Streamlabs or XSplit on the computer that receives the console's video, while the phone or watch relays your heart rate to that same scene over the internet. The game never sees your heart rate, and nothing here changes how it plays.\n\nIf your stream starts on the console with no computer in the chain, there is no browser source to add. Pulsoid's Twitch extension is the one route above that its listing says works \"without adding an OBS Browser Source\". We have not verified how it behaves for a stream broadcast straight from a console, so test it before you plan a launch-night stream around it.\n\n## Pulsoid and HypeRate side by side\n\n| | Pulsoid | HypeRate |\n|---|---|---|\n| Account | Account on pulsoid.net, per its OBS listing | No account required, per its llms.txt |\n| Into OBS | Widget URL as a browser source | Browser source, or the native OBS plugin (v0.1.11, OBS 32.0.2 or later) |\n| Without OBS | Twitch extension | Not stated on the pages we read |\n| Heart rate sources named | Chest straps, arm bands, Apple Watch, Wear OS, Samsung Galaxy, Fitbit | Apple Watch, Wear OS, Garmin, Fitbit, Amazfit, Polar |\n| Phone-free option | Not stated on the pages we read | Web Bluetooth in the browser |\n| Streamer.bot | Listed integration | Listed integration, with a test ID |\n\nNeither column is a verdict. Choose on whether you want an account, whether you want a native OBS source, and which device you already own.\n\n## Heart rate is health data\n\nYour viewers will be watching a live physiological signal, and the two services describe their handling differently. HypeRate's llms.txt says it \"transmits biometric data in real time; values are not stored persistently.\" Pulsoid's homepage advertises finding \"Highlights by heart rate\", which in our reading means it keeps heart rate history linked to your account. Read each service's privacy policy before you choose. In our view, treat the widget URL as private and assume anyone who has it can watch your live number.\n\nIf you also want to log the session on a watch, [tracking a gaming session on Apple Watch](/devices/track-gaming-session-apple-watch) covers which workout type fits and why a gaming session's calorie estimate is not exercise. If you are building your own overlay or a game integration rather than using a hosted widget, the APIs behind both services are in [heart rate APIs for games](/devices/heart-rate-api-for-games). And for the game's own in-game fitness, which is a separate thing from your real heart rate, see [how GTA 6's fitness system works](/engagement/gta-6-fitness-system).",
    "faqs": [
      {
        "q": "How do I add a heart rate widget to OBS for a console stream?",
        "a": "Add it to OBS on the computer that captures the console, not to the console. With Pulsoid, its OBS forum listing says you pair your monitor in the Pulsoid phone app, which sends the readings over the internet, then copy the widget URL from the Configuration page and add it as a Browser Source in OBS. HypeRate works the same way through a browser source, or through its native OBS plugin, which the OBS forum lists at v0.1.11 with a minimum OBS Studio version of 32.0.2. The game never sees your heart rate; the overlay is drawn on top of the captured video."
      },
      {
        "q": "Do I need an account to show my heart rate on stream?",
        "a": "It depends on the service. Pulsoid's OBS listing includes creating an account on pulsoid.net as a setup step. HypeRate's llms.txt says there is no account required to get started: you connect a supported device and use its widgets, and the OBS plugin asks for your HypeRate ID. Both offer browser-source widgets for OBS and Streamlabs. Whichever you pick, treat the widget URL as private, because in our view anyone who has it can watch your live heart rate."
      },
      {
        "q": "Can I show heart rate on Twitch without an OBS browser source?",
        "a": "Pulsoid says yes for Twitch: its OBS forum listing describes a Pulsoid Twitch Extension that shows your heart rate directly on Twitch without adding an OBS Browser Source. HypeRate's alternative to a browser source is its native OBS plugin, which still runs inside OBS. We have not verified how the Twitch extension behaves for a stream broadcast straight from a console with no computer in the chain, so test it before relying on it for a live session."
      },
      {
        "q": "Why does my heart rate overlay freeze in the middle of a stream?",
        "a": "Because any hop in the chain can stop on its own. The reading travels from the strap or watch to a phone app, from the app to the vendor's servers over the internet, and from there to a widget in OBS. A strap that lost skin contact, a phone that suspended the app, a dropped connection and a stale browser source all look the same on screen. Check the chain from the strap outward. In our view a good overlay also hides or dims itself when readings stop, rather than showing a frozen number."
      }
    ],
    "related": [
      {
        "href": "/devices/heart-rate-api-for-games",
        "label": "Heart rate APIs for games"
      },
      {
        "href": "/devices/track-gaming-session-apple-watch",
        "label": "Track a gaming session on Apple Watch"
      },
      {
        "href": "/engagement/gta-6-fitness-system",
        "label": "How GTA 6's fitness system works"
      },
      {
        "href": "/devices/bluetooth-heart-rate-monitor",
        "label": "Bluetooth heart rate monitors"
      },
      {
        "href": "/devices/web-bluetooth-fitness",
        "label": "Web Bluetooth for fitness devices"
      }
    ],
    "cta": {
      "pitch": "Streaming tools for heart rate ship new plugins and change their plans faster than most fitness APIs; our newsletter tracks those changes alongside the platform rules that decide what a watch can send."
    },
    "sources": [
      {
        "url": "https://pulsoid.net/",
        "checked": "2026-11-21",
        "note": "setup, OBS and other browser-source hosts, supported devices, widget count, integrations"
      },
      {
        "url": "https://obsproject.com/forum/resources/pulsoid-heart-rate-streaming.559/",
        "checked": "2026-11-21",
        "note": "how the data flows, widget types, game-styled widgets including GTA, Twitch extension"
      },
      {
        "url": "https://www.hyperate.io/llms.txt",
        "checked": "2026-11-21",
        "note": "no account, browser source, devices, values not stored persistently, studio"
      },
      {
        "url": "https://www.hyperate.io/api",
        "checked": "2026-11-21",
        "note": "Web Bluetooth mode"
      },
      {
        "url": "https://obsproject.com/forum/resources/hyperate-studio-plugin.2591/",
        "checked": "2026-11-21",
        "note": "v0.1.11, minimum OBS 32.0.2, platforms, sources, filters, automation, AI-assisted development note"
      },
      {
        "url": "https://docs.streamer.bot/guide/integrations/hyperate",
        "checked": "2026-11-21",
        "note": "HypeRate triggers, internal-testing ID, Pulsoid in the integrations list"
      },
      {
        "url": "https://www.rockstargames.com/VI",
        "checked": "2026-11-21",
        "note": "out now, PlayStation 5 and Xbox Series X|S"
      },
      {
        "url": "https://finviz.com/news/425095/rockstar-games-announces-grand-theft-auto-vi-now-available",
        "checked": "2026-11-21",
        "note": "Business Wire release, November 19, 2026, platforms"
      }
    ]
  },
  {
    "slug": "heart-rate-api-for-games",
    "primaryQuery": "heart rate api for games",
    "h1": "Heart Rate API for Games: Pulsoid, HypeRate or Bluetooth (2026)",
    "metaTitle": "Heart Rate API for Games: Pulsoid, HypeRate, Bluetooth",
    "metaDescription": "Read a player's live heart rate in a game: Pulsoid's OAuth flows and WebSocket, HypeRate's listed tiers, or the Bluetooth Heart Rate service direct.",
    "updated": "2026-11-21",
    "answer": "A game can get a player's live heart rate in two ways. A relay service reads the player's strap or watch through its own app and lets your game read the value over the network: Pulsoid documents OAuth tokens and a WebSocket that pushes messages carrying a heart_rate value and a measured_at timestamp, and HypeRate describes a per-user ID through which your service obtains the data stream. The other way skips the middleman and connects to a Bluetooth strap directly through the standard Heart Rate service, 0x180D, which costs you pairing and parsing work but needs no account or third party. Pulsoid's docs warn that the WebSocket can be interrupted at any time, so either way, build for dropped data from the start.",
    "body": "A game that reacts to the player's pulse needs a reading that arrives while they are playing, not a summary that lands in a health store afterward. That rules out the obvious first stop: HealthKit and Health Connect are where heart rate is stored and queried, and [heart rate APIs](/data/heart-rate-api) covers what that data looks like once it is there. For a live input you either read the sensor yourself or go through a service that already does. This page is the developer view of both. If you only want a number on your stream, [heart rate overlays for streaming](/devices/heart-rate-overlay-for-streaming) is the setup guide.\n\n## Two architectures\n\n**A relay service.** The player runs the vendor's phone or watch app, the app sends readings to the vendor's servers, and your game reads them over the network. You get every device the vendor supports and no Bluetooth code, and you take on an account flow, a network dependency and a third party in the path of a health signal.\n\n**A direct connection.** Your game, or a companion app, pairs with a Bluetooth heart rate strap and reads the standard profile itself. You get no account, no vendor and no internet hop, and you take on pairing, reconnection, parsing and the platform's Bluetooth permissions, with no help for players whose only sensor is a watch.\n\nNeither is better in general. The rest of the page is what each one looks like in practice.\n\n## The Pulsoid API\n\nPulsoid's documentation describes the service as enabling \"real-time heart rate data transmission from the peripherals\" to client applications. Users are the people streaming their heart rate; Clients are \"applications that want to read Pulsoid users' data\". You create client credentials at pulsoid.net/ui/api-clients, and the docs say the client_secret \"should be stored securely and never shared.\"\n\nEvery call needs an authorization token, and the docs pick the OAuth flow by kind of app:\n\n| Your app | Flow Pulsoid documents |\n|---|---|\n| Personal use, your own stream | Manual token issuing; client credentials not needed |\n| Website | OAuth2 Implicit Grant |\n| Desktop app that handles deep links | Implicit Grant |\n| Backend server | Authorization Code Grant, recommended |\n| Plugin or desktop app | OAuth 2 Device Authorization Flow |\n| Enterprise application | Contact Pulsoid |\n\nFor a game client, our recommendation is the device flow. Pulsoid notes that the Authorization Code Grant \"requires trusted server\", and a game binary on a player's machine is not one, so the client_secret must never ship inside it. In the authorization code flow, scopes are a comma-separated list, the docs' example requests `data:heart_rate:read,profile:read`, and the token endpoint returns `access_token`, `refresh_token`, `expires_in` and `token_type`. The docs add: \"Note that code can be exchanged for an access token only once.\" Their example response shows `expires_in` as 3600 seconds; read the field rather than hard-coding the number.\n\n### Reading heart rate over the WebSocket\n\nPulsoid documents a WebSocket at `wss://dev.pulsoid.net/api/v1/data/real_time`, with the scope `data:heart_rate:read`. The token goes either in an `access_token` query parameter or in an Authorization header. The docs' example message:\n\n```json\n{\n  \"measured_at\": 1625310655000,\n  \"data\": {\n    \"heart_rate\": 40\n  }\n}\n```\n\nAdding `response_mode=text_plain_only_heart_rate` to the URL makes each message the bare number instead, which is handy for engines with weak JSON handling. Pulsoid labels this endpoint \"WebSocket v1 (Legacy)\" and points to a v2 endpoint to \"also receive the battery level of the measuring device or data ingestion pause notifications\". We read the v1 page only, so the v2 message format is not reproduced here; for a new build, start from Pulsoid's v2 page.\n\nThe most important line on the page is operational: \"The WebSocket connection can be interrupted at any point in time, make sure to have retry logic with backoff.\" A minimal client that does that, written by us as a sketch rather than taken from Pulsoid:\n\n```ts\n// Sketch: reconnect with capped exponential backoff, and treat silence as \"no data\".\nconst URL_BASE = \"wss://dev.pulsoid.net/api/v1/data/real_time\";\n\nexport function connectHeartRate(token: string, onBpm: (bpm: number | null) => void) {\n  let attempt = 0;\n  let ws: WebSocket | null = null;\n  let stale: ReturnType<typeof setTimeout> | undefined;\n\n  const markStale = () => {\n    clearTimeout(stale);\n    stale = setTimeout(() => onBpm(null), 10_000); // our choice of window, not Pulsoid's\n  };\n\n  const open = () => {\n    ws = new WebSocket(`${URL_BASE}?access_token=${encodeURIComponent(token)}`);\n    ws.onopen = () => { attempt = 0; markStale(); };\n    ws.onmessage = (ev) => {\n      const msg = JSON.parse(ev.data as string);\n      const bpm = msg?.data?.heart_rate;\n      if (typeof bpm === \"number\") { onBpm(bpm); markStale(); }\n    };\n    ws.onclose = () => {\n      onBpm(null);\n      const delay = Math.min(30_000, 1_000 * 2 ** attempt++);\n      setTimeout(open, delay);\n    };\n  };\n\n  open();\n  return () => { clearTimeout(stale); ws?.close(); };\n}\n```\n\nFor JavaScript and TypeScript, Pulsoid publishes an official library, `@pulsoid/socket`, which its docs say provides \"auto-reconnection with exponential backoff, typed events, and zero dependencies\". Their example:\n\n```js\nimport PulsoidSocket from '@pulsoid/socket';\n\nconst socket = PulsoidSocket.create('YOUR_TOKEN');\n\nsocket.on('heart-rate', (data) => {\n  console.log(`${data.heartRate} BPM`);\n});\n\nawait socket.connect();\n```\n\nThe same documentation lists HTTP endpoints to read the latest heart rate and battery level, heart rate statistics, and writing data, plus rooms and game-specific sections: a VRChat world integration and a Geometry Dash mod configuration. The homepage also lists VR routes: MagicChatbox, OyasumiVR, VRChat worlds and custom prefabs.\n\n## The HypeRate API\n\nHypeRate's API page explains the model in four steps: users track their heart rate through compatible devices, \"HypeRate creates an individual ID for each user and provides a data stream on server\", \"Your services can obtain heart rate data through user ID\", and you build interactions on top. The page says games built with heart-rate triggers use \"our SDK in Unity\", and HypeRate's llms.txt says it \"offers a real-time API and WebSocket integration for developers.\"\n\nThe API page lists three annual tiers, quoted here as listed on November 21, 2026:\n\n| Tier | Price as listed | Access as listed |\n|---|---|---|\n| Research and Indie Projects | €0 /annually | Free Access to HypeRate API; Request API Key |\n| Partner | €1,900 /annually | Free Access to HypeRate API, plus co-marketing opportunities |\n| Commercial Projects | €3,800 /annually | Priority Access to HypeRate API, plus custom development options |\n\nTwo further details shape a design. HypeRate's llms.txt says the service \"transmits biometric data in real time; values are not stored persistently\", so if your game needs a player's history, you store it yourself, with their consent. And for testing, Streamer.bot's HypeRate documentation says \"You can enter internal-testing in this field to have fake testing data sent to Streamer.bot\". That is Streamer.bot's statement about its own integration; the HypeRate pages we read do not say whether your own API client can use the same ID. They also do not publish the message format, so we do not describe one: get it from HypeRate with your API key.\n\n## The direct route: the standard Heart Rate service\n\nSkip the relay and you are reading the Bluetooth SIG's Heart Rate service directly. The SIG's assigned numbers list the service as 0x180D, Heart Rate Measurement as 0x2A37 and Body Sensor Location as 0x2A38. Scan filtered on the service, subscribe to notifications on the measurement characteristic, and parse each value against the [Heart Rate Measurement field layout](/bluetooth-fitness/heart-rate-measurement); the whole flow is in [connecting a Bluetooth heart rate monitor](/devices/bluetooth-heart-rate-monitor).\n\nWhere your game runs decides how hard this is. A browser game can use Web Bluetooth, but support is limited to some browsers and excludes others entirely; check the matrix in [Web Bluetooth for fitness devices](/devices/web-bluetooth-fitness) before you plan on it. A native PC or mobile game uses the operating system's Bluetooth stack. This page does not cover consoles.\n\n## Side by side\n\n| | Pulsoid API | HypeRate API | Direct Bluetooth |\n|---|---|---|---|\n| What the player runs | Pulsoid app and account | HypeRate app and their HypeRate ID | Nothing extra, just a standard strap |\n| How your game authenticates | OAuth2 flows or a manual token | API key, requested from HypeRate | No account; the OS's Bluetooth permission |\n| Transport | WebSocket, plus HTTP endpoints | Real-time API and WebSocket, per its llms.txt | Bluetooth notifications on 0x2A37 |\n| Price | Not stated on the docs pages we read | €0, €1,900 or €3,800 a year, as listed | No service fee |\n| Watches | Apple Watch, Wear OS, Samsung Galaxy, Fitbit, per its homepage | Apple Watch, Wear OS, Garmin, Fitbit, Amazfit, Polar, per its llms.txt | Not through this route |\n| Libraries named | `@pulsoid/socket` for JS and TS | An SDK in Unity | Web Bluetooth in browsers; native stacks elsewhere |\n\n## Designing with a heart rate input\n\nThese are our recommendations, not any vendor's requirements:\n\n- **Make it optional.** A game that cannot be played without a strap shuts out every player who does not own one. Heart rate should change the experience, not gate it.\n- **Work from the player's own baseline.** Heart rate varies from person to person for reasons a game cannot see, so react to change relative to the player's own resting reading rather than to absolute numbers, and make no health claims about any value.\n- **Model \"no data\" as a state.** Pulsoid's v2 endpoint reports data ingestion pauses, which in our reading says pauses are routine. A dropped strap should freeze the mechanic, not snap it to zero or to maximum.\n- **Do not reward a higher heart rate for its own sake.** A mechanic that pays out for raising the player's pulse is an incentive aimed at their body. If you want durable progress from real activity, build it from logged workouts instead, as in [turning workouts into RPG stats](/engagement/rpg-stats-from-health-data); if you want the body to be the controller, see [controlling games with body movement](/motion/control-games-with-body-movement).\n- **Store nothing by default.** Live heart rate is health data. Keep what the mechanic needs for the session and ask before you keep anything longer.",
    "faqs": [
      {
        "q": "Which OAuth flow should a game use to read Pulsoid heart rate?",
        "a": "Pulsoid's docs match the flow to the kind of app: manual token issuing for personal use, the Implicit Grant for websites and for desktop apps that handle deep links, the Authorization Code Grant for backend servers, and the OAuth 2 Device Authorization Flow for plugins and desktop applications. For a game client our recommendation is the device flow. Pulsoid notes that the Authorization Code Grant requires a trusted server, and a game running on a player's machine is not one, so the client_secret must never be bundled into the game."
      },
      {
        "q": "What does a Pulsoid WebSocket heart rate message look like?",
        "a": "On the v1 endpoint, wss://dev.pulsoid.net/api/v1/data/real_time with the data:heart_rate:read scope, Pulsoid's example message is a JSON object with measured_at, a millisecond timestamp, and data.heart_rate, the value. Adding response_mode=text_plain_only_heart_rate makes each message the bare number. Pulsoid labels v1 as legacy and points to a v2 endpoint that also carries the device's battery level and data ingestion pause notifications. The docs say the connection can be interrupted at any point, so retry with backoff."
      },
      {
        "q": "How much does the HypeRate API cost for a game developer?",
        "a": "HypeRate's API page listed three tiers on November 21, 2026: Research and Indie Projects at €0 annually, Partner at €1,900 annually, and Commercial Projects at €3,800 annually. The free tier is listed with free access to the API and a Request API Key button; the Commercial tier is listed with priority access and custom development options. Prices on a vendor page change, so check the page itself before you budget, and note that HypeRate's llms.txt says values are not stored persistently, so any history your game needs is yours to keep."
      },
      {
        "q": "Can a game read a Bluetooth heart rate strap without Pulsoid or HypeRate?",
        "a": "Yes, if the strap implements the standard profile. The Bluetooth SIG's assigned numbers list the Heart Rate service as 0x180D and Heart Rate Measurement as 0x2A37, so a game or a companion app can scan for the service, subscribe to measurement notifications and parse the values itself. That removes the account, the vendor and the internet hop, and adds pairing, reconnection and parsing to your work. It does not cover players whose only sensor is a watch, which is the gap the relay services fill."
      }
    ],
    "related": [
      {
        "href": "/devices/heart-rate-overlay-for-streaming",
        "label": "Heart rate overlays for streaming"
      },
      {
        "href": "/devices/bluetooth-heart-rate-monitor",
        "label": "Bluetooth heart rate monitors"
      },
      {
        "href": "/bluetooth-fitness/heart-rate-measurement",
        "label": "Heart Rate Measurement byte layout"
      },
      {
        "href": "/engagement/rpg-stats-from-health-data",
        "label": "Turn workouts into RPG stats"
      },
      {
        "href": "/motion/control-games-with-body-movement",
        "label": "Control games with body movement"
      }
    ],
    "cta": {
      "pitch": "Relay services relabel endpoints as legacy and reprice their tiers without much notice; our newsletter tracks those changes and the platform Bluetooth rules underneath them."
    },
    "sources": [
      {
        "url": "https://docs.pulsoid.net/llms-full.txt",
        "checked": "2026-11-21",
        "note": "users and clients, client credentials, token flow per app type, authorization code grant, scopes, @pulsoid/socket"
      },
      {
        "url": "https://docs.pulsoid.net/heart-rate-and-sensor-data/read-heart-rate-via-websocket",
        "checked": "2026-11-21",
        "note": "v1 WebSocket URL, scope, auth methods, message example, text_plain_only_heart_rate, retry with backoff, v2 pointer, docs navigation"
      },
      {
        "url": "https://pulsoid.net/",
        "checked": "2026-11-21",
        "note": "supported watches, VR integrations"
      },
      {
        "url": "https://www.hyperate.io/api",
        "checked": "2026-11-21",
        "note": "how it works, Unity SDK, three annual tiers"
      },
      {
        "url": "https://www.hyperate.io/llms.txt",
        "checked": "2026-11-21",
        "note": "real-time API and WebSocket, values not stored persistently, devices"
      },
      {
        "url": "https://docs.streamer.bot/guide/integrations/hyperate",
        "checked": "2026-11-21",
        "note": "internal-testing ID"
      },
      {
        "url": "https://bitbucket.org/bluetooth-SIG/public/src/main/assigned_numbers/uuids/service_uuids.yaml",
        "checked": "2026-11-21",
        "note": "Heart Rate 0x180D, as read by this site's generated GATT dataset"
      },
      {
        "url": "https://bitbucket.org/bluetooth-SIG/public/src/main/assigned_numbers/uuids/characteristic_uuids.yaml",
        "checked": "2026-11-21",
        "note": "Heart Rate Measurement 0x2A37, Body Sensor Location 0x2A38, as read by this site's generated GATT dataset"
      }
    ]
  },
  {
    "slug": "track-gaming-session-apple-watch",
    "primaryQuery": "track gaming session apple watch",
    "h1": "Track a Gaming Session on Apple Watch or Wear OS (2026)",
    "metaTitle": "Track a Gaming Session on Apple Watch or Wear OS",
    "metaDescription": "Logging a GTA 6 session on a watch: what fitnessGaming means, why Health Connect has no gaming type, live heart rate, and why calories are not exercise.",
    "updated": "2026-11-21",
    "answer": "HealthKit has a fitnessGaming workout type, but Apple defines it as the constant for playing fitness-based video games, so in our view a seated session of a game like GTA 6 does not fit it. Health Connect has no gaming exercise type at all, while the Google Health API lists FITNESS_GAMING. For a non-fitness game we would either discard the session after using it for live heart rate, or save it as HKWorkoutActivityType.other or EXERCISE_TYPE_OTHER_WORKOUT and label it as gaming. Live heart rate during the session comes from a workout session on the watch, and the calorie estimate it produces should not be presented as exercise.",
    "body": "Grand Theft Auto VI went on sale on November 19, 2026 for PlayStation 5 and Xbox Series X|S, per Rockstar's page and its Business Wire release, and launch week means long sessions. If you wear a watch, two questions come up: can I see my heart rate while I play, and should the session be saved, and as what? The platforms answer the first one cleanly and the second one only by definition, so most of this page is about reading those definitions honestly. This site is not affiliated with Rockstar Games. The game's own in-game fitness system, where the characters train, is a different subject, covered in [how GTA 6's fitness system works](/engagement/gta-6-fitness-system).\n\n## What each platform defines\n\nApple's HealthKit has a dedicated constant, `HKWorkoutActivityType.fitnessGaming`, available from iOS 13.0 and watchOS 6.0. Apple's abstract for it is one sentence: \"The constant for playing fitness-based video games.\" The catch-all is `HKWorkoutActivityType.other`, \"The constant for a workout that does not match any of the other workout activity types.\" Apple attaches a condition to that one: \"If your app uses the HKWorkoutActivityType.swimming or HKWorkoutActivityType.other activity type, you must explain how your app calculates workout data when sensor information is not available.\"\n\nHealth Connect has no gaming type. Among the `ExerciseSessionRecord` exercise types, none mentions gaming, video games or esports, and the closest fit is `EXERCISE_TYPE_OTHER_WORKOUT`, which Google describes as one that \"Can be used to represent any generic workout that does not fall into a specific category.\" Wear OS Health Services' `ExerciseType` list has no gaming constant either. The Google Health API does: its `Exercise.exerciseType` enum includes `FITNESS_GAMING`, described as \"Fitness gaming type.\", alongside `OTHER`, \"Other type.\"\n\n| Platform | Gaming constant | Catch-all |\n|---|---|---|\n| HealthKit | `fitnessGaming`, for fitness-based video games | `other` |\n| Health Connect | None | `EXERCISE_TYPE_OTHER_WORKOUT` |\n| Wear OS Health Services | None | None named; `WORKOUT` exists, with no description in Google's reference |\n| Google Health API | `FITNESS_GAMING` | `OTHER` |\n\nThe full list of constants on all four platforms, joined only where names match, is in the [workout types crosswalk](/workout-types). The gaming row joins two platforms, HealthKit and the Google Health API, and nothing else.\n\n## Which type fits a GTA 6 session\n\nThis is our judgment, and the test is Apple's own wording. `fitnessGaming` is for fitness-based video games, the kind where moving your body is how you play. Nothing on Rockstar's page presents GTA VI as a fitness game, and while its characters train inside the game, the player at the console is not exercising to make that happen. Logging a seated GTA session as `fitnessGaming` stretches the definition until it describes any game at all, and the user's own history becomes less true for it.\n\nWhat we would do, in order of preference:\n\n1. **Do not save a workout at all.** If the point is to watch your heart rate during a session, you can run a session for the live signal and then throw the result away. Apple documents `HKWorkoutBuilder.discardWorkout()` as a call that \"Stops the collection of data and discards the current results without saving the workout.\"\n2. **If the user wants a record, save it as `other`** on HealthKit and `EXERCISE_TYPE_OTHER_WORKOUT` on Health Connect, label it plainly as a gaming session in your app, and meet Apple's condition by explaining how the numbers were calculated.\n3. **Keep `fitnessGaming` for games that are exercise.** If the game is played by moving, through a camera or motion controls, the constant fits, and [controlling games with body movement](/motion/control-games-with-body-movement) covers how those games read the player.\n\nOne cross-platform trap: a workout typed `FITNESS_GAMING` in the Google Health API has no identically named Health Connect constant, so any sync between the two has to pick a fallback. Health Connect's own fallback points the same way: Google's reference says \"Any unknown new value definition will also fall automatically into EXERCISE_TYPE_OTHER_WORKOUT.\" Our recommendation is to keep the original label in your own record, so \"gaming\" is not silently lost on the way through.\n\n## Heart rate while you play\n\nOn Apple Watch, the live path is a workout session, not the health store. Apple's documentation for `HKWorkoutSession` says \"The session fine-tunes Apple Watch's sensors for the specified activity\" and \"All workout sessions generate high-frequency heart rate samples\". The activity type you declare is therefore an instruction to the watch, not only a label, which is one more reason to declare an honest one. The full treatment, including background behavior and mirroring to iPhone, is in [live heart rate from Apple Watch](/devices/apple-watch-live-heart-rate). On Wear OS the equivalent is Health Services' ExerciseClient, covered in [Wear OS Health Services](/devices/wear-os-health-services).\n\nTwo documented constraints matter for a gaming evening:\n\n- **One session at a time.** Apple writes that \"Apple Watch runs one workout session at a time.\" If a second workout starts while yours is running, Apple says your session's delegate receives an `errorAnotherWorkoutSessionStarted` error \"and your session ends.\" If you use a watch app to stream your heart rate to an overlay, check whether it runs a workout session itself; if it does, starting a workout in a second app will end one of them.\n- **The phone has no heart rate sensor.** Apple states that \"Collecting heart rate data on iPhone or iPad requires pairing with an external heart rate sensor because these devices don't have one.\" Without a watch, the route is a chest strap or armband over the standard Bluetooth Heart Rate service, covered in [connecting a Bluetooth heart rate monitor](/devices/bluetooth-heart-rate-monitor).\n\nIf the goal is to show that heart rate on a stream, [heart rate overlays for streaming](/devices/heart-rate-overlay-for-streaming) covers the hosted services and OBS setup, and [heart rate APIs for games](/devices/heart-rate-api-for-games) covers reading it in your own code.\n\n## Why a gaming session's calories are not exercise\n\nThis section is our judgment, and it contains no numbers on purpose. An estimate that infers energy from heart rate cannot know why the heart rate rose. If your pulse climbs during a tense mission, an estimate built from that signal counts the climb the same way it would count a climb on a bike, and credits the sofa with work. Presented as \"calories burned playing GTA\", the number tells the user that a gaming session was exercise, which it was not, and it can quietly feed goals, streaks and weekly totals that are supposed to describe activity.\n\nOur recommendations for an app that logs gaming sessions:\n\n- **Do not show a calorie figure for a non-fitness game**, or if you must, label it as an estimate from heart rate, not as exercise.\n- **Keep gaming sessions out of activity goals and streaks** unless the game is a fitness game in Apple's sense.\n- **Record what you actually know**: start and end time, the game, and the heart rate samples with their source device. Those are measurements; the calorie figure is an inference.\n\n## Sessions that cross midnight\n\nA session that starts before midnight and ends after it belongs to two calendar days. Decide which day owns it before you show daily totals, and decide in the user's local time zone. The general rules are in [day boundaries for health data](/day-boundaries).",
    "faqs": [
      {
        "q": "Should a GTA 6 session be logged as fitness gaming on Apple Watch?",
        "a": "In our view, no. Apple's abstract for HKWorkoutActivityType.fitnessGaming is the constant for playing fitness-based video games, and GTA 6 is not presented as a fitness game. If the user wants a record, HKWorkoutActivityType.other is the honest type, which Apple describes as a workout that does not match any of the other activity types, and Apple asks apps using it to explain how they calculate workout data when sensor information is not available. If you only wanted live heart rate, Apple's HKWorkoutBuilder.discardWorkout() stops collection and discards the results without saving a workout."
      },
      {
        "q": "Does Health Connect have a fitness gaming exercise type?",
        "a": "No. None of the ExerciseSessionRecord exercise types mentions gaming, and Wear OS Health Services has no gaming constant either. The closest Health Connect type is EXERCISE_TYPE_OTHER_WORKOUT, which Google describes as usable for any generic workout that does not fall into a specific category. The Google Health API is the exception on Google's side: its Exercise.exerciseType enum includes FITNESS_GAMING, described as fitness gaming type. A sync from the Google Health API into Health Connect therefore has to pick a fallback, and we recommend keeping the original label in your own record."
      },
      {
        "q": "How do I get live heart rate on Apple Watch while playing a console game?",
        "a": "Run a workout session on the watch. Apple documents that all workout sessions generate high-frequency heart rate samples and that the session fine-tunes the watch's sensors for the declared activity, so declare an honest type. Apple Watch runs one workout session at a time, and a second workout started elsewhere ends yours, which matters if you also use a watch app to stream heart rate to an overlay. iPhone has no heart rate sensor of its own, so without a watch the route is a Bluetooth chest strap or armband."
      },
      {
        "q": "Should a fitness app count calories burned during a video game session?",
        "a": "Our recommendation is not to present them as exercise. An estimate that infers energy from heart rate cannot tell why heart rate rose, so a tense mission on a sofa is counted the same way as effort. Shown as calories burned playing a game, the number tells the user a gaming session was exercise and can leak into goals, streaks and weekly totals. Record what you measured instead: start and end time, the game, and the heart rate samples with their source device. If you show an energy figure at all, label it as an estimate from heart rate."
      }
    ],
    "related": [
      {
        "href": "/devices/apple-watch-live-heart-rate",
        "label": "Apple Watch live heart rate"
      },
      {
        "href": "/devices/wear-os-health-services",
        "label": "Wear OS Health Services"
      },
      {
        "href": "/workout-types",
        "label": "Workout types crosswalk"
      },
      {
        "href": "/devices/heart-rate-overlay-for-streaming",
        "label": "Heart rate overlays for streaming"
      },
      {
        "href": "/motion/control-games-with-body-movement",
        "label": "Control games with body movement"
      }
    ],
    "cta": {
      "pitch": "Apple and Google add and redefine workout types with platform releases; our newsletter tracks those constants so the type your app writes still means what you think it means."
    },
    "sources": [
      {
        "url": "https://developer.apple.com/documentation/healthkit/hkworkoutactivitytype/fitnessgaming",
        "checked": "2026-11-21",
        "note": "abstract: the constant for playing fitness-based video games"
      },
      {
        "url": "https://developer.apple.com/documentation/healthkit/hkworkoutactivitytype/other",
        "checked": "2026-11-21",
        "note": "abstract and the explain-your-calculation discussion"
      },
      {
        "url": "https://developer.apple.com/documentation/healthkit/hkworkoutsession",
        "checked": "2026-11-21",
        "note": "sensor fine-tuning, high-frequency heart rate, iPhone needs an external sensor, one session at a time"
      },
      {
        "url": "https://developer.apple.com/documentation/healthkit/hkworkoutbuilder/discardworkout()",
        "checked": "2026-11-21",
        "note": "discards the current results without saving the workout"
      },
      {
        "url": "https://developer.android.com/reference/kotlin/androidx/health/connect/client/records/ExerciseSessionRecord",
        "checked": "2026-11-21",
        "note": "no gaming exercise type; EXERCISE_TYPE_OTHER_WORKOUT description"
      },
      {
        "url": "https://developer.android.com/reference/kotlin/androidx/health/services/client/data/ExerciseType",
        "checked": "2026-11-21",
        "note": "Wear OS Health Services exercise types: no gaming constant"
      },
      {
        "url": "https://health.googleapis.com/$discovery/rest?version=v4",
        "checked": "2026-11-21",
        "note": "Exercise.exerciseType FITNESS_GAMING and OTHER descriptions"
      },
      {
        "url": "https://www.rockstargames.com/VI",
        "checked": "2026-11-21",
        "note": "out now, PlayStation 5 and Xbox Series X|S"
      },
      {
        "url": "https://finviz.com/news/425095/rockstar-games-announces-grand-theft-auto-vi-now-available",
        "checked": "2026-11-21",
        "note": "Business Wire release, November 19, 2026"
      }
    ]
  }
];
