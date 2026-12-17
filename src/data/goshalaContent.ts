import { SubsystemKind } from '../components/SubsystemPreview3D';
import { FocusTarget } from '../components/GoshalaViewport3D';

export interface MilestoneSpec {
  id: 1 | 2 | 3;
  code: string;
  title: string;
  subtitle: string;
  focusTarget: FocusTarget;
  summary: string;
  deliverables: string[];
  mechanismNotes: string;
}

export const MILESTONES: MilestoneSpec[] = [
  {
    id: 1,
    code: 'Milestone 1',
    title: 'Reservoir and Dock',
    subtitle: 'Direct overhead feed silo, gravity collection gate, and 24V dock bay',
    focusTarget: 'milestone-1',
    summary:
      'Establishes the stationary feed infrastructure directly above the West docking bay. Bulk silage and dry fodder are stored in an overhead galvanized silo on a four-pillar gantry so the 80 kg robot drives straight underneath and collects fodder directly from the reservoir valve without any intermediate escalator.',
    deliverables: [
      'Elevated bulk feed reservoir silo over the docking bay',
      'Direct bottom gravity discharge collar (no transfer escalator)',
      'Four-pillar portal frame with clear drive-under robot clearance',
      'Low-profile robot docking pad with safety bollards',
      'Spring-loaded copper charging contact plates',
      'Automated 80 kg hopper ultrasonic fill-level shutoff',
    ],
    mechanismNotes:
      'When the robot parks directly beneath the overhead reservoir gate, an alignment switch opens the bottom gravity valve until the ultrasonic sensor detects 100% fill (80 kg).',
  },
  {
    id: 2,
    code: 'Milestone 2',
    title: 'Smart Automation',
    subtitle: 'ESP32 control loop, sensor fusion, and differential motor drive',
    focusTarget: 'milestone-2',
    summary:
      'Integrates the embedded intelligence onboard the rectangular mobile platform. An ESP32 dual-core microcontroller processes downward IR track-following sensors and forward ultrasonic obstacle sensors to regulate differential DC geared wheel motors and dosed auger dispensing.',
    deliverables: [
      'ESP32-based real-time navigation and telemetry controller',
      'Dual forward ultrasonic distance sensors for cattle and aisle safety',
      '3-channel bottom IR reflectance array for aisle track lock',
      'Dual H-bridge high-current motor driver stage',
      'Four high-torque DC geared drive motors with encoder feedback',
      'Closed-loop timed auger rotation for uniform ration dosing',
    ],
    mechanismNotes:
      'The ESP32 polls IR sensors at 50 Hz to stay centered on the painted aisle guide line, braking immediately if an ultrasonic echo falls below 60 cm.',
  },
  {
    id: 3,
    code: 'Milestone 3',
    title: 'Advanced System',
    subtitle: 'End-to-end autonomous feeding cycles and central telemetry',
    focusTarget: 'milestone-3',
    summary:
      'Connects all hardware subsystems into a repeatable, scheduled goshala operation. The robot autonomously serves all 8 cattle feeding stations along both rows, returns to dock for recharging and replenishment, and streams simulated cycle logs to the central dashboard.',
    deliverables: [
      'Full 8-station autonomous loop across North and South rows',
      'Automatic directional chute orientation per trough side',
      'Live wireless status monitoring and cycle logging',
      'Self-docking return path and automatic battery recharge',
      'Centralized web dashboard with simulation controls',
      'Complete feeding history and station completion audit',
    ],
    mechanismNotes:
      'Each completed loop delivers 72 kg of measured fodder (9.0 kg across 8 stalls) from the 80 kg hopper before docking under the reservoir for recharge and refill.',
  },
];

export interface WorkflowStepSpec {
  stepNumber: number;
  title: string;
  description: string;
  telemetryHighlight: string;
  focusTarget: FocusTarget;
}

export const HOW_IT_WORKS_STEPS: WorkflowStepSpec[] = [
  {
    stepNumber: 1,
    title: 'Feed is stored in the main reservoir',
    description:
      'Chopped fodder, dry hay, and rationed grain mix are held in the elevated galvanized reservoir silo mounted on a portal frame directly above the West dock bay.',
    telemetryHighlight: 'Silo Reserve: 92% · Overhead Gravity Gate Ready',
    focusTarget: 'step-reservoir',
  },
  {
    stepNumber: 2,
    title: 'Robot collects fodder directly from the reservoir',
    description:
      'Parked straight beneath the silo cone valve, the robot opens its 80 kg stainless hopper to collect fodder directly from the reservoir—with no connecting escalator.',
    telemetryHighlight: 'Reservoir Gate: Open · Hopper 32% → 100% (80 kg)',
    focusTarget: 'step-loading',
  },
  {
    stepNumber: 3,
    title: 'The robot starts from its docking station',
    description:
      'Once the hopper reaches full capacity and battery charge is verified, the ESP32 disengages the dock brake and accelerates onto the North aisle track.',
    telemetryHighlight: 'Drive Motors: 68 RPM · Departing Dock',
    focusTarget: 'step-docking',
  },
  {
    stepNumber: 4,
    title: 'Sensors help the robot navigate along the track',
    description:
      'Bottom IR sensors track the painted central lane stripe while front ultrasonic transducers continuously scan 180 cm ahead for cattle, handlers, or obstacles.',
    telemetryHighlight: 'IR Offset: ±2 mm · Ultrasonic Front: 165 cm',
    focusTarget: 'step-navigation',
  },
  {
    stepNumber: 5,
    title: 'The robot reaches the designated cattle feeding area',
    description:
      'Floor station markers trigger a smooth deceleration at each numbered stall trough (Stations A1–A4 on the North row, B1–B4 on the South row).',
    telemetryHighlight: 'Station Marker Detected · Speed: 0.0 m/s',
    focusTarget: 'step-navigation',
  },
  {
    stepNumber: 6,
    title: 'The feeding mechanism distributes feed into the trough',
    description:
      'The side-swivel screw auger swings over the concrete trough wall and rotates for a calibrated interval to deposit a consistent 9.0 kg ration without spillage.',
    telemetryHighlight: 'Auger Drive: 120 RPM · Dispensing 9.0 kg',
    focusTarget: 'step-dispensing',
  },
  {
    stepNumber: 7,
    title: 'The robot continues to the remaining feeding stations',
    description:
      'After completing North stations A1–A4, the robot rounds the East aisle turnaround and serves South stations B1–B4 in a single continuous circuit.',
    telemetryHighlight: 'Stations Completed: 4 / 8 → 8 / 8',
    focusTarget: 'overview',
  },
  {
    stepNumber: 8,
    title: 'After completing the feeding cycle, the robot returns to dock',
    description:
      'Upon finishing Station 8, the vehicle navigates back to the West dock pad, aligns with the copper charging contacts, logs the cycle, and prepares for the next shift.',
    telemetryHighlight: 'Docked · Cycle Logged · Auto-Charging',
    focusTarget: 'step-docking',
  },
];

export interface HardwareComponentSpec {
  id: SubsystemKind;
  name: string;
  category: string;
  summary: string;
  roleInSystem: string;
  specs: { label: string; value: string }[];
}

export const SYSTEM_COMPONENTS: HardwareComponentSpec[] = [
  {
    id: 'esp32',
    name: 'ESP32 Microcontroller',
    category: 'Compute & Control',
    summary:
      'Dual-core 32-bit Tensilica LX6 MCU running at 240 MHz with integrated Wi-Fi and Bluetooth LE for deterministic motor control and wireless dashboard telemetry.',
    roleInSystem:
      'Executes the 50 Hz PID line-following loop, ultrasonic safety stops, station timer state machine, and WebSocket telemetry publishing.',
    specs: [
      { label: 'Clock Speed', value: '240 MHz Dual-Core' },
      { label: 'GPIO / PWM', value: '34 Pins · 16 PWM Channels' },
      { label: 'Connectivity', value: '802.11 b/g/n Wi-Fi + BLE' },
      { label: 'Logic Voltage', value: '3.3 V Regulated' },
    ],
  },
  {
    id: 'ultrasonic',
    name: 'Ultrasonic Sensors',
    category: 'Obstacle Detection',
    summary:
      'Waterproof 40 kHz acoustic rangefinders mounted on the front steel bumper pods to detect cattle, workers, or equipment blocking the feeding aisle.',
    roleInSystem:
      'Continuously measures forward clearance from 20 cm to 400 cm; halts drive motors whenever an object enters the 60 cm safety zone.',
    specs: [
      { label: 'Detection Range', value: '20 cm – 400 cm' },
      { label: 'Beam Cone', value: '15° Acoustic Spread' },
      { label: 'Poll Rate', value: '20 Hz Alternating Ping' },
      { label: 'Enclosure', value: 'IP65 Sealed Transducer' },
    ],
  },
  {
    id: 'ir',
    name: 'IR Sensors',
    category: 'Track Guidance & Station ID',
    summary:
      'Multi-channel infrared reflectance sensor bar mounted beneath the front nose to track the painted high-contrast guide line and detect stall stop markers.',
    roleInSystem:
      'Computes lateral offset in millimeters for differential steering correction and counts station cross-bars along the aisle.',
    specs: [
      { label: 'Array Width', value: '3-Channel Digital/Analog' },
      { label: 'Ground Clearance', value: '18 mm Optimal' },
      { label: 'Response Time', value: '< 2 ms' },
      { label: 'Ambient Shield', value: 'Shrouded Skirt Mount' },
    ],
  },
  {
    id: 'motors',
    name: 'DC Geared Motors',
    category: 'Propulsion & Auger Drive',
    summary:
      'High-torque 24V planetary and worm-geared DC motors driving the four industrial rubber wheels and the stainless feed dispensing screw auger.',
    roleInSystem:
      'Delivers smooth low-speed torque (68 RPM) capable of hauling an 80 kg wet silage payload across damp concrete slabs without wheel slip.',
    specs: [
      { label: 'Operating Voltage', value: '24 V DC' },
      { label: 'Rated Torque', value: '18 N·m Geared Output' },
      { label: 'Wheel Speed', value: '60 – 80 RPM' },
      { label: 'Auger Drive', value: '120 RPM High-Torque' },
    ],
  },
  {
    id: 'driver',
    name: 'Motor Driver',
    category: 'Power Electronics',
    summary:
      'Dual H-bridge high-current MOSFET driver stage with aluminum finned heatsink, opto-isolated PWM inputs, and thermal/over-current protection.',
    roleInSystem:
      'Translates 3.3 V PWM speed signals from the ESP32 into bi-directional 24 V power for left/right drive banks and the auger motor.',
    specs: [
      { label: 'Peak Current', value: '43 A per Channel (BTS7960)' },
      { label: 'PWM Frequency', value: '20 kHz Silent Drive' },
      { label: 'Protection', value: 'Thermal + Undervoltage Lockout' },
      { label: 'Cooling', value: 'Extruded Aluminum Heatsink' },
    ],
  },
  {
    id: 'battery',
    name: 'Battery System',
    category: 'Energy Storage',
    summary:
      '24V 30Ah LiFePO4 industrial battery pack housed inside the low-profile lower underframe tray with integrated Battery Management System (BMS).',
    roleInSystem:
      'Provides safe, thermally stable power for 4–6 full feeding cycles per charge and automatically tops up via the rear copper dock plates.',
    specs: [
      { label: 'Chemistry', value: '24 V LiFePO4 (8S)' },
      { label: 'Capacity', value: '720 Wh (30 Ah)' },
      { label: 'Cycle Life', value: '2,500+ Charge Cycles' },
      { label: 'Dock Charging', value: '10 A Contact Pad Auto-Charge' },
    ],
  },
  {
    id: 'dispenser',
    name: 'Feed Dispensing Mechanism',
    category: 'Payload Actuation',
    summary:
      'Tapered 304 stainless steel hopper feeding a horizontal helical screw auger inside a shrouded front throat with a directional discharge chute.',
    roleInSystem:
      'Meters exact fodder portions into concrete troughs on both North and South sides while minimizing bridging or spillage.',
    specs: [
      { label: 'Hopper Volume', value: '160 Liters (80 kg Silage)' },
      { label: 'Material', value: 'Food-Grade 304 Stainless' },
      { label: 'Dosing Accuracy', value: '±5% by Timed Auger Revs' },
      { label: 'Chute Swing', value: 'Side-Swivel Trough Aim' },
    ],
  },
  {
    id: 'chassis',
    name: 'Robotic Chassis',
    category: 'Mechanical Frame',
    summary:
      'Low-profile rectangular welded steel spaceframe (1.56 m × 0.92 m) with powder-coated side skirts, brushed steel bumpers, and 4 rugged rubber wheels.',
    roleInSystem:
      'Supports the 80 kg stainless feed hopper with a low center of gravity inside narrow shed aisles while protecting electronics from dust and washdowns.',
    specs: [
      { label: 'Footprint', value: '1560 × 920 × 1310 mm' },
      { label: 'Wheel Diameter', value: '440 mm Treaded Rubber' },
      { label: 'Payload Capacity', value: '80 kg Rated Load' },
      { label: 'Finish', value: 'Epoxy Green + Brushed Steel' },
    ],
  },
  {
    id: 'wireless',
    name: 'Wireless Communication',
    category: 'Telemetry & Control Link',
    summary:
      'Local Wi-Fi / WebSocket telemetry link bridging the ESP32 onboard controller with the goshala monitoring station and operator tablet.',
    roleInSystem:
      'Streams real-time station progress, hopper level, battery state, and start/pause commands without requiring cellular data inside the shed.',
    specs: [
      { label: 'Protocol', value: 'WebSocket / MQTT over Wi-Fi' },
      { label: 'Update Interval', value: '200 ms Telemetry Frame' },
      { label: 'Range', value: '60 m Line-of-Sight Shed Span' },
      { label: 'Fallback', value: 'Onboard Autonomous Completion' },
    ],
  },
  {
    id: 'firmware',
    name: 'Embedded C/C++',
    category: 'Control Software',
    summary:
      'Modular FreeRTOS firmware written in C/C++ for the ESP32, separating sensor sampling, motion kinematics, and safety watchdog tasks.',
    roleInSystem:
      'Guarantees deterministic non-blocking state transitions across docking, loading, track navigation, and timed dispensing.',
    specs: [
      { label: 'Framework', value: 'ESP-IDF / Arduino Core + FreeRTOS' },
      { label: 'Task Loop', value: '50 Hz Control · 10 Hz Telemetry' },
      { label: 'Safety', value: 'Hardware Watchdog + E-Stop' },
      { label: 'Calibration', value: 'Configurable Station Ration Table' },
    ],
  },
];

export interface BenefitSpec {
  title: string;
  metric: string;
  description: string;
  comparison: string;
}

export const PROJECT_BENEFITS: BenefitSpec[] = [
  {
    title: 'Reduced Manual Feeding Work',
    metric: 'Up to 75% Less Cart Pushing',
    description:
      'Eliminates heavy manual wheelbarrow hauling along long concrete shed aisles, freeing caretakers to focus on cattle health and shelter hygiene.',
    comparison: 'Replaces 2–3 manual trips per shift with a single automated circuit.',
  },
  {
    title: 'Consistent Feed Distribution',
    metric: '±5% Ration Uniformity',
    description:
      'Timed screw-auger dispensing delivers measured fodder to every stall trough so dominant cows do not deprive quieter cattle.',
    comparison: 'Uniform 9.0 kg per station compared to uneven hand scooping.',
  },
  {
    title: 'Better Feeding Management',
    metric: '100% Cycle Traceability',
    description:
      'Every feeding shift logs station completion times, dispensed weight, and remaining silo reserve for structured herd planning.',
    comparison: 'Replaces memory-based feeding checks with clear cycle records.',
  },
  {
    title: 'Reduced Unnecessary Human Effort',
    metric: 'Zero Heavy Lifting at Silo',
    description:
      'Direct gravity collection beneath the overhead reservoir into the robot’s 80 kg hopper removes repetitive shoveling during early-morning and late-evening shifts.',
    comparison: 'Direct overhead silo-to-hopper refill inside the docking bay.',
  },
  {
    title: 'Improved Operational Efficiency',
    metric: '8 Stalls in Single Loop',
    description:
      'Predictable cycle durations keep feeding schedules punctual, reducing cattle stress and minimizing wasted fodder spilled on the walkway.',
    comparison: 'Consistent shift timing in both daylight and night shed lighting.',
  },
  {
    title: 'Scalable Design for Different Goshala Sizes',
    metric: 'Modular 8 to 80+ Stalls',
    description:
      'Track waypoints, hopper volume, and multi-shift dock charging scale smoothly from small community shelters to large multi-row dairy goshalas.',
    comparison: 'Add floor station markers and ration entries without redesigning the chassis.',
  },
];
