/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { VillageProfile, CitizenSubmission, DevelopmentRecommendation, ComplaintCategory } from '../types';

export const VILLAGES: VillageProfile[] = [
  {
    id: 'VILLAGE_01',
    name: 'Peddapuram Village (Ward 2)',
    population: 3450,
    povertyIndex: 0.72, // High poverty
    literacyRate: 48, // Low literacy
    roadConnectivity: 65,
    waterQualityIndex: 38, // Severe drinking water crisis
    powerReliability: 11, // 11 hours of supply
    healthAccessKm: 14.5,
    budgetPlanned: 12500,
    lat: 17.5123,
    lng: 78.6142,
    existingProjects: ['Borewell Maintenance (2025)', 'Primary School White-washing (2024)']
  },
  {
    id: 'VILLAGE_02',
    name: 'Kanakpura Tribal Hamlet (Ward 3)',
    population: 1200,
    povertyIndex: 0.88, // Very high poverty
    literacyRate: 35, // Low literacy
    roadConnectivity: 15, // Severe road/connectivity gap
    waterQualityIndex: 52,
    powerReliability: 6, // 6 hours of power
    healthAccessKm: 28.0, // Remote
    budgetPlanned: 8000,
    lat: 17.5843,
    lng: 78.6912,
    existingProjects: ['Solar Street Light Installation (2025)']
  },
  {
    id: 'VILLAGE_03',
    name: 'Gopalapuram Agricultural Hub (Ward 5)',
    population: 4800,
    povertyIndex: 0.45,
    literacyRate: 68,
    roadConnectivity: 82,
    waterQualityIndex: 65,
    powerReliability: 14,
    healthAccessKm: 6.2,
    budgetPlanned: 22000,
    lat: 17.4789,
    lng: 78.5321,
    existingProjects: ['Irrigation Canal Desiltation (2024)', 'Sub-station Transformer upgrade (2023)']
  },
  {
    id: 'VILLAGE_04',
    name: 'Anandapuram Center (Ward 1)',
    population: 9200,
    povertyIndex: 0.31,
    literacyRate: 85,
    roadConnectivity: 98,
    waterQualityIndex: 78,
    powerReliability: 21,
    healthAccessKm: 2.0,
    budgetPlanned: 45000,
    lat: 17.4125,
    lng: 78.4356,
    existingProjects: ['Central Park Revamping (2025)', 'Municipal Sewerage Cleaning (2025)', 'CCTV Installation (2024)']
  },
  {
    id: 'VILLAGE_05',
    name: 'Shanti Nagar Suburb (Ward 4)',
    population: 6100,
    povertyIndex: 0.25,
    literacyRate: 91,
    roadConnectivity: 100,
    waterQualityIndex: 88,
    powerReliability: 23,
    healthAccessKm: 1.5,
    budgetPlanned: 35000,
    lat: 17.4412,
    lng: 78.4981,
    existingProjects: ['Streetlight LED Conversion (2025)', 'Drinking water Pipeline laying (2024)']
  },
  {
    id: 'VILLAGE_06',
    name: 'Saraswathi Education Colony (Ward 6)',
    population: 2800,
    povertyIndex: 0.58,
    literacyRate: 58,
    roadConnectivity: 78,
    waterQualityIndex: 61,
    powerReliability: 16,
    healthAccessKm: 8.5,
    budgetPlanned: 15000,
    lat: 17.5312,
    lng: 78.4712,
    existingProjects: ['Community Library Setup (2024)']
  }
];

export const INITIAL_SUBMISSIONS: CitizenSubmission[] = [
  {
    id: 'SUB_001',
    source: 'voice',
    sourceLanguage: 'Telugu (తెలుగు)',
    originalTranscript: 'మంచినీరు రావడం లేదు. అంతा మురికి నీరే వస్తోంది. మా ఊరు పెద్దాపురంలో బావులు అన్నీ ఎండిపోయాయి. పిల్లలకి గ్యాస్ట్రిక్ జ్వరాలు వస్తున్నాయి. దయచేసి మా ఊరికి మంచినీటి ప్లాంట్ ఏర్పాటు చేయండి.',
    translatedText: 'Drinking water is not coming. Only muddy water is coming. All the wells in our Peddapuram village are dried up. Children are getting gastric fevers. Please set up a clean drinking water plant in our village.',
    category: 'Water Supply',
    urgency: 'critical',
    formalPolicyProposal: `# Policy Proposal: Integrated Drinking Water Security Scheme
## Location: Peddapuram Village (Ward 2)
## Category: Infrastructure & Public Health (Water Supply)

### 1. Executive Summary
This administrative proposal details a critical public health and water infrastructure crisis in Peddapuram Village. Consistent feedback from local residents, including auditory dictation submissions, reports severe contamination of municipal well water, causing acute gastrointestinal illness among school-aged children. There is an immediate requirement to establish an overhead clean water filtration plant and restore local reservoirs.

### 2. Situational Analysis
* **Problem Statement**: Municipal wells have dropped below critical recharge rates, sucking up muddy deposits. Available groundwater contains elevated turbidity levels (measured water quality index is only 38%).
* **Demographic Impact**: Over 3,450 villagers, with a poverty index of 72%, are reliant on this infected source. High vulnerability due to lack of private purification filters.
* **Health Hazard**: Rising local clinic admissions for waterborne diarrheal illnesses in children under 12.

### 3. Policy Recommendation & Implementation Plan
* **Immediate Intervention (0-30 Days)**:
  * Deploy three mobile solar-powered water filtration tankers to Peddapuram primary school.
  * Execute chemical analysis and testing of municipal borewell sources.
* **Medium-Term Works (1-6 Months)**:
  * Install an **Integrated Reverse Osmosis (RO) Community Plant** with a capacity of 10,000 LPD.
  * Repair pipelines supplying individual homes.
* **Long-Term Sustainability (6+ Months)**:
  * Implement community-led rainwater harvesting and reservoir recharge structures in Ward 2.

### 4. Financial Plan & Oversight
* **Estimated Budget**: $18,500
* **Funding Source**: Recommended for prioritization under the MP Local Area Development (MPLAD) allocation.
* **Local Council Oversight**: Ward 2 water and sanitation committee to carry out bi-weekly maintenance.`,
    formalComplaintFile: `DEPARTMENT OF URBAN & RURAL WATER SUPPLY
ADMINISTRATIVE COMPLAINT FILE #PED-WS-2026-001

Subject: Acute contamination of drinking water and failure of public borewells.
Complainant Location: Peddapuram Village (Ward 2), Lat: 17.5123, Lng: 78.6142
Date Filed: July 01, 2026
Source Channel: Auditory Citizen Dictation (Telugu)
Urgency: Critical

Details:
The complainant reports that well-water supplied to the Peddapuram housing block is thick, muddy, and unfiltered. Outbreaks of gastrointestinal infections have been logged at the nearby health sub-center. Existing borewells are inoperable due to lack of deep-drilling maintenance.

Required Actions:
1. Urgent deployment of emergency water tankers.
2. Direct inspection and de-silting of the community overhead water tank.
3. Budget authorization for a new community RO water purification filter system.`,
    photoUrl: undefined,
    geolocation: { lat: 17.5120, lng: 78.6139 },
    detectedVillageId: 'VILLAGE_01',
    createdAt: '2026-07-01T10:14:00Z',
    status: 'submitted'
  },
  {
    id: 'SUB_002',
    source: 'voice',
    sourceLanguage: 'Hindi (हिन्दी)',
    originalTranscript: 'हमारे कनकपुरा गाँव में जाने का रास्ता बहुत ख़राब है। मिट्टी और कीचड़ की वजह से बारिश में कोई गाड़ी नहीं आ सकती। कोई बीमार हो जाए तो मरीज़ों को खाट पर उठाकर अस्पताल ले जाना पड़ता है। बहुत बुरा हाल है।',
    translatedText: 'The pathway to enter our Kanakpura village is extremely bad. Due to heavy mud and slush, no vehicle can enter during the rainy season. If someone falls sick, we have to carry them on a cot/stretcher to the hospital. The situation is very bad.',
    category: 'Roads & Connectivity',
    urgency: 'high',
    formalPolicyProposal: `# Policy Proposal: Rural Connectivity Upgrade & Health Corridor Installation
## Location: Kanakpura Tribal Hamlet (Ward 3)
## Category: Rural Infrastructure & Public Transport (Roads & Connectivity)

### 1. Executive Summary
Kanakpura Tribal Hamlet suffers from acute physical isolation due to the lack of an all-weather blacktopped road. In monsoon seasons, the existing unpaved clay path turns into deep mud, barring ambulances, school buses, and logistics. This administrative review proposes a 2.4-km concrete pavement overlay with cross-drainage culverts under rural development funds.

### 2. Situational Analysis
* **Road Infrastructure Gap**: Kanakpura has only 15% road connectivity. The current path is a clay trail traversing an erosion-prone slope.
* **Emergency Isolation**: The nearest medical center is 28 kilometers away. Medical transport is impossible during monsoons, forcing hazardous manual portage of patients on makeshift stretchers.
* **Demographic Context**: Population of 1,200 with an extremely high poverty index of 88%. This road is their single lifeline to markets and schools.

### 3. Proposed Intervention Plan
* **Immediate Phase (0-15 Days)**:
  * Lay gravel and crushed stone on deep-slush stretches to restore basic tractor accessibility.
  * Coordinate with the local Block Development Officer (BDO) for a temporary emergency medical transit vehicle stationed at the border.
* **Infrastructure Construction Phase (2-4 Months)**:
  * Construct a **2.4 km All-Weather Concrete Paved Road** designed for rural heavy transit loads.
  * Install two RCC culverts to prevent seasonal stream flooding from washing away the road.

### 4. Cost Estimates & Funding Allocations
* **Estimated Cost**: $38,000
* **Budget Head**: Rural Roads Development Scheme combined with local MP Infrastructure Fund.
* **Oversight**: Rural Development Department engineers with Ward 3 community monitors.`,
    formalComplaintFile: `DEPARTMENT OF PUBLIC WORKS (PW-ROADWAY DIVISION)
ADMINISTRATIVE COMPLAINT FILE #KAN-RD-2026-002

Subject: Complete transport blockade and lack of paved road connecting Kanakpura.
Complainant Location: Kanakpura Tribal Hamlet (Ward 3), Lat: 17.5843, Lng: 78.6912
Date Filed: July 02, 2026
Source Channel: Auditory Citizen Dictation (Hindi)
Urgency: High

Details:
Complainant states that the single unpaved access trail to Kanakpura is washed away. Emergency medical services are unable to reach the village, creating a life-threatening scenario for pregnant women and elderly residents.

Required Actions:
1. Dispatch road graders to stabilize the muddy slope.
2. Establish formal surveyor budget estimates for laying an all-weather asphalt/concrete roadway.
3. Classify Kanakpura under the Priority Remote Areas program.`,
    photoUrl: undefined,
    geolocation: { lat: 17.5841, lng: 78.6910 },
    detectedVillageId: 'VILLAGE_02',
    createdAt: '2026-07-02T14:22:00Z',
    status: 'under_review'
  },
  {
    id: 'SUB_003',
    source: 'photo',
    sourceLanguage: 'English',
    originalTranscript: 'There is a massive illegal garbage dump behind the Anandapuram Primary School. Medical waste like syringes are mixed with school plastics. Stray cows and dogs are eating it.',
    translatedText: 'There is a massive illegal garbage dump behind the Anandapuram Primary School. Medical waste like syringes are mixed with school plastics. Stray cows and dogs are eating it.',
    category: 'Sanitation & Waste',
    urgency: 'high',
    formalPolicyProposal: `# Policy Proposal: Municipal Solid Waste Clean-up & Safety Buffer Zone
## Location: Anandapuram Center (Ward 1) - Behind Primary School
## Category: Public Sanitation & Child Safety

### 1. Executive Summary
This proposal addresses a critical environmental and child safety violation at Anandapuram Center. An illegal dumpsite containing household plastics and toxic biomedical waste has accumulated adjacent to the primary school playground. This file proposes an immediate clearance operation, installation of fence boundaries, and municipal waste container logistics.

### 2. Risk Assessment
* **Proximity to Children**: The dump is less than 15 meters from the primary school playground, exposing 200+ daily students to airborne pathogens, vector-borne diseases, and sharp physical hazards (syringes).
* **Environmental Pollution**: Rainwater runoff from the unsealed dump is leaching into the school ground soil.
* **Vector Gathering**: Large packs of stray dogs and foraging livestock congregate here, threatening child safety during recess.

### 3. Action Plan
* **Emergency Cleanup (48-72 Hours)**:
  * Mobilize municipal loaders to excavate and safely dispose of all mixed municipal and hazardous waste.
  * Conduct surface-level sanitization and soil neutralization.
* **Preventative Security (1-2 Weeks)**:
  * Install an 8-foot high wire-mesh fence along the school boundary.
  * Put up warning signage regarding illegal dumping with progressive monetary fines.
  * Deploy a dedicated municipal dumpster with daily collection schedules.

### 4. Project Financing
* **Costing**: $4,500
* **Resource Pool**: Municipal Swachh Bharat / Sanitation Improvement Allocation.
* **Agency in Charge**: Anandapuram Sanitation Inspector.`,
    formalComplaintFile: `MUNICIPAL SOLID WASTE MANAGEMENT AGENCY
ENVIRONMENTAL COMPLAINT FILE #ANA-SAN-2026-003

Subject: Dangerous illegal biomedical and household dumping adjacent to school premises.
Complainant Location: Anandapuram Center (Ward 1), Lat: 17.4125, Lng: 78.4356
Date Filed: July 03, 2026
Source Channel: Citizen Photo Upload with Text
Urgency: High

Details:
The uploaded photo shows a massive garbage heap with open syringe containers, broken bottles, and putrid organic waste adjacent to the primary school perimeter wall. Children have been observed playing near the garbage.

Required Actions:
1. Immediate mobilization of municipal waste disposal vehicles.
2. Notification to local clinics regarding illegal disposal of biomedical sharps.
3. Installation of boundary fence and municipal warning signs.`,
    photoUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80',
    geolocation: { lat: 17.4128, lng: 78.4359 },
    detectedVillageId: 'VILLAGE_04',
    createdAt: '2026-07-03T09:45:00Z',
    status: 'dispatched_to_council'
  },
  {
    id: 'SUB_004',
    source: 'whatsapp',
    sourceLanguage: 'Spanish (Español)',
    originalTranscript: 'Hola, escribo desde Gopalapuram. Llevamos 3 días sin electricidad estable en el sector agrícola. Las bombas de agua no funcionan y el cultivo de arroz se está secando por completo. Ayuda por favor.',
    translatedText: 'Hello, I am writing from Gopalapuram. We have been without stable electricity for 3 days in the agricultural sector. The water pumps are not working and the rice crops are drying up completely. Please help.',
    category: 'Electricity & Power',
    urgency: 'high',
    formalPolicyProposal: `# Policy Proposal: Agricultural Grid Stabilization & Power Transformer Revitalization
## Location: Gopalapuram Agricultural Hub (Ward 5)
## Category: Energy Grid Infrastructure & Farming Livelihoods

### 1. Executive Summary
Gopalapuram agricultural sector is experiencing catastrophic power supply fluctuations and localized blackouts, causing irrigation water pumps to fail and threatening the seasonal rice harvest. This administrative report proposes an immediate grid diagnostic, the installation of two high-capacity power distribution transformers, and a dedicated farm feeder line to ensure crop survival.

### 2. Livelihood Impact
* **Economic Threat**: Rice crops covering 450 acres are on the verge of dry-out during a critical growth phase.
* **Infrastructure Gaps**: Gopalapuram grid reliability averages only 14 hours, but agricultural feeders have dropped to under 4 hours of erratic power, causing pump motor burnouts.
* **Target Demographic**: 4,800 residents mostly composed of smallholder farming families with moderate-to-low income status.

### 3. Recommended Interventions
* **Immediate Repairs (1-5 Days)**:
  * Dispatch electricity board maintenance teams to repair faulty low-tension lines and replace burnt coils in existing agricultural grid transformers.
  * Adjust feeder schedules to provide at least 8 hours of continuous, un-fluctuated nighttime power.
* **Capital Upgrades (1-3 Months)**:
  * Formally install two **250 KVA high-tension agricultural power transformers** to stabilize electrical load.
  * Introduce smart meters to prevent agricultural grid overloading.

### 4. Budgetary Framework
* **Estimated Cost**: $12,000
* **Resource Head**: State Power Infrastructure Improvement Fund.
* **Oversight**: State Electricity Distribution Corporation (Discom) and Gopalapuram Farmers Association.`,
    formalComplaintFile: `STATE ELECTRICITY REGULATORY COMMISSION
ADMINISTRATIVE COMPLAINT FILE #GOP-EL-2026-004

Subject: Agricultural power feeder failure and electrical load instability.
Complainant Location: Gopalapuram Agricultural Hub (Ward 5), Lat: 17.4789, Lng: 78.5321
Date Filed: July 04, 2026
Source Channel: Automated WhatsApp Chat Import (Spanish)
Urgency: High

Details:
Farmers report a complete absence of power on the agriculture lines for 72 hours, resulting in total stoppage of tube-wells. Rice crop failure is imminent if irrigation is not restored immediately. Burned-out copper windings detected in the main transformer.

Required Actions:
1. Fast-track replacement of agricultural transformer coils.
2. Implement fixed daily schedule for farm feeder lines.
3. Authorize surveying for agricultural grid capacity enhancements.`,
    photoUrl: undefined,
    geolocation: { lat: 17.4792, lng: 78.5318 },
    detectedVillageId: 'VILLAGE_03',
    createdAt: '2026-07-04T16:10:00Z',
    status: 'under_review'
  },
  {
    id: 'SUB_005',
    source: 'voice',
    sourceLanguage: 'Marathi (मराठी)',
    originalTranscript: 'शाळेच्या छताचे सिमेंटचे तुकडे खाली पडत आहेत. पावसाळ्यात पूर्ण छतातून पाणी गळते, ज्यामुळे वर्गांमध्ये पाणी साचते. मुले तिथे बसू शकत नाहीत आणि भीतीने शिकतात. कृपया शाळेची दुरुस्ती करा.',
    translatedText: 'Cement chunks from the school roof are falling down. During monsoons, water leaks from the entire roof causing classroom flooding. Children cannot sit there and study in constant fear. Please repair the school.',
    category: 'Education & Schools',
    urgency: 'high',
    formalPolicyProposal: `# Policy Proposal: Structural Renovation & Disasterproofing of Saraswathi Government School
## Location: Saraswathi Colony (Ward 6)
## Category: Public Education, Infrastructure & Child Safety

### 1. Executive Summary
This proposal outlines a critical structural structural safety hazard at the Saraswathi Government School. Chunks of structural concrete are delaminating from classroom ceilings, and seasonal rainwater infiltration is flooding learning blocks, ruining educational materials and posing risk of ceiling collapse. This document demands emergency roof slab repairs and classroom waterproofing.

### 2. Assessment of Hazard
* **Structural Failure**: The concrete roof of the primary block exhibits heavy reinforcement oxidation and spalling. Cement chunks exceeding 2 kgs are actively falling.
* **Flooding & Dampness**: Rainfall leads to immediate roof leaking, causing water standing 2 inches deep in three classrooms, ruining books, wiring, and furniture.
* **Psychological & Health Toll**: 120 primary school children are forced to study in damp, moldy conditions under fear of injury, leading to a 45% drop in school attendance during the monsoon.

### 3. Technical Intervention Blueprint
* **Phase 1: Emergency Structural Safety (0-15 Days)**:
  * Erect safety scaffolding and structural shoring in compromised classrooms.
  * Temporarily relocate classes to the adjacent community hall.
* **Phase 2: Roof Restoration (1-2 Months)**:
  * Remove loose concrete and treat rusted steel rebar with anti-corrosion coatings.
  * Apply a high-strength micro-concrete mortar overlay.
  * Lay standard liquid-applied elastomeric waterproof membrane.
* **Phase 3: Classroom Refurbishment (2-3 Months)**:
  * Repainting with anti-fungal paint, replacement of damaged electrical wiring, and upgrading of classroom desks.

### 4. Financial Plan
* **Estimated Cost**: $9,500
* **Budget Line**: School Maintenance & Education Infrastructure Fund.
* **Execution Lead**: District Education Officer (DEO) & PWD Building Division.`,
    formalComplaintFile: `DEPARTMENT OF SCHOOL EDUCATION & BUILDINGS
ADMINISTRATIVE COMPLAINT FILE #SAR-ED-2026-005

Subject: Severe concrete spalling and structural leaks in primary school classrooms.
Complainant Location: Saraswathi Education Colony (Ward 6), Lat: 17.5312, Lng: 78.4712
Date Filed: July 05, 2026
Source Channel: Auditory Citizen Dictation (Marathi)
Urgency: High

Details:
Citizens report that concrete chunks are actively falling from the ceiling of Grade 3 and 4 classrooms. Structural steel is exposed and severely rusted. Rainwater flooding in classrooms is rendering school blocks unusable.

Required Actions:
1. Conduct structural integrity safety inspection.
2. Seal the leaking roof using elastomeric coating.
3. Allocate budget for reinforced concrete restoration work.`,
    photoUrl: undefined,
    geolocation: { lat: 17.5310, lng: 78.4715 },
    detectedVillageId: 'VILLAGE_06',
    createdAt: '2026-07-05T08:30:00Z',
    status: 'dispatched_to_council'
  }
];

// Mathematical priorities ranker based on citizen feedback and village infrastructure gaps
export function calculatePriorityScore(
  submissionsCount: number,
  avgUrgencyWeight: number, // critical=10, high=7, medium=4, low=2
  village: VillageProfile,
  category: ComplaintCategory
): number {
  // Quantify infrastructure gaps based on village metrics
  let gapScore = 1.0;
  
  if (category === 'Water Supply') {
    gapScore = (100 - village.waterQualityIndex) / 10; // High gap if water quality is poor
  } else if (category === 'Roads & Connectivity') {
    gapScore = (100 - village.roadConnectivity) / 10; // High gap if road connectivity is poor
  } else if (category === 'Electricity & Power') {
    gapScore = (24 - village.powerReliability) / 2; // High gap if hours of power are low
  } else if (category === 'Healthcare Access') {
    gapScore = village.healthAccessKm / 3; // High gap if hospital is far
  } else if (category === 'Sanitation & Waste') {
    gapScore = (village.povertyIndex * 10) / 1.5; // High gap in poor communities
  } else if (category === 'Education & Schools') {
    gapScore = (100 - village.literacyRate) / 10; // High gap if literacy is low
  } else if (category === 'Environment & Agriculture') {
    gapScore = (village.povertyIndex * 8) / 2;
  } else if (category === 'Public Safety') {
    gapScore = (village.roadConnectivity > 80 ? 3.0 : 6.0) * (1 + village.povertyIndex);
  }

  // Weight demographics
  const povertyFactor = 1.0 + village.povertyIndex * 1.8; // Poverty increases priority weight up to 2.8x
  const sizeFactor = Math.log10(village.population) / 2.0; // Population multiplier

  // Base demand
  const demandFactor = submissionsCount * avgUrgencyWeight;

  // Final priority score (normalized out of 100)
  const rawScore = demandFactor * gapScore * povertyFactor * (1.0 + sizeFactor);
  return Math.min(100, Math.max(15, Math.round(rawScore * 1.5)));
}

export function generateStaticRecommendations(submissions: CitizenSubmission[]): DevelopmentRecommendation[] {
  const recommendations: DevelopmentRecommendation[] = [];

  // Group submissions by village and category
  const groups: Record<string, Record<ComplaintCategory, CitizenSubmission[]>> = {};

  submissions.forEach(sub => {
    if (!groups[sub.detectedVillageId]) {
      groups[sub.detectedVillageId] = {} as Record<ComplaintCategory, CitizenSubmission[]>;
    }
    if (!groups[sub.detectedVillageId][sub.category]) {
      groups[sub.detectedVillageId][sub.category] = [];
    }
    groups[sub.detectedVillageId][sub.category].push(sub);
  });

  let recIdCounter = 1;

  // Loop through all villages and categories to see where demands exist
  VILLAGES.forEach(village => {
    const categories: ComplaintCategory[] = [
      'Water Supply',
      'Roads & Connectivity',
      'Electricity & Power',
      'Sanitation & Waste',
      'Healthcare Access',
      'Education & Schools',
      'Environment & Agriculture',
      'Public Safety'
    ];

    categories.forEach(category => {
      const matchingSubs = groups[village.id]?.[category] || [];
      const count = matchingSubs.length;
      
      // We can also generate recommendations for high known structural gaps even if direct citizen voice counts are 0,
      // simulating "public datasets" comparison!
      let simulatedCount = count;
      let urgWeight = 4; // default medium

      if (count > 0) {
        const totalUrgWeight = matchingSubs.reduce((acc, s) => {
          if (s.urgency === 'critical') return acc + 10;
          if (s.urgency === 'high') return acc + 7;
          if (s.urgency === 'medium') return acc + 4;
          return acc + 2;
        }, 0);
        urgWeight = totalUrgWeight / count;
      } else {
        // Evaluate infrastructure gap from public datasets
        let structuralGap = false;
        if (category === 'Roads & Connectivity' && village.roadConnectivity < 40) {
          structuralGap = true;
          simulatedCount = 0.8; // simulated demand
          urgWeight = 6;
        } else if (category === 'Water Supply' && village.waterQualityIndex < 45) {
          structuralGap = true;
          simulatedCount = 0.9;
          urgWeight = 7;
        } else if (category === 'Healthcare Access' && village.healthAccessKm > 20) {
          structuralGap = true;
          simulatedCount = 0.7;
          urgWeight = 8;
        } else if (category === 'Electricity & Power' && village.powerReliability < 8) {
          structuralGap = true;
          simulatedCount = 0.8;
          urgWeight = 6;
        }

        if (!structuralGap) return; // skip if no demand and no major gap
      }

      const priorityScore = calculatePriorityScore(simulatedCount || 0.5, urgWeight, village, category);

      // Simple estimated cost formulas
      let estimatedCost = 15000;
      let title = `Infrastructure Upgrade in ${village.name}`;
      let coreJustification = `Identified development gap in ${category} for ${village.name}.`;
      let formalActionPlan = `Step-by-step administrative rollout for ${category}.`;

      if (category === 'Water Supply') {
        estimatedCost = 18500;
        title = `RO Purification Plant & Borewell Grid Setup`;
        coreJustification = `The citizen feedback aligns with public dataset indicators (WQI: ${village.waterQualityIndex}%). High poverty levels (${Math.round(village.povertyIndex * 100)}%) increase vulnerability to waterborne contamination. This project delivers purified water access to ${village.population} residents.`;
        formalActionPlan = `1. Geotechnical inspection of existing municipal aquifer beds.\n2. Civil works for concrete foundation of RO treatment storage tank.\n3. Installation of a multi-stage sand/carbon filtration and RO system.\n4. Placement of solar pump sets for continuous off-grid supply.`;
      } else if (category === 'Roads & Connectivity') {
        estimatedCost = 38000;
        title = `All-Weather Road Concrete Overlay & Culvert Construction`;
        coreJustification = `Extreme accessibility deficit detected with only ${village.roadConnectivity}% road connectivity, leaving the remote population isolated in heavy rains. This connectivity ensures access to healthcare clinics located ${village.healthAccessKm} km away.`;
        formalActionPlan = `1. Grade and stabilize 2.4 kilometers of the primary access trail.\n2. Lay 150mm reinforced concrete paving overlay.\n3. Install double RCC culverts across water streams.\n4. Mark road safety shoulders and install storm-water drainage.`;
      } else if (category === 'Electricity & Power') {
        estimatedCost = 12000;
        title = `Agriculture Feeder Transformer Installation & Grid Stabilizer`;
        coreJustification = `Agricultural power consistency has dropped to an average of ${village.powerReliability} hours per day. Substation transformers are heavily overloaded, leading to coil burnouts. Restoring stable power directly protects seasonal crop yields for local farmers.`;
        formalActionPlan = `1. Map and isolate agricultural load lines from residential lines.\n2. Install two 250 KVA heavy-duty power transformers.\n3. Implement scheduled farm feeders offering 8 hours of stable, continuous electrical current.\n4. Equip farm pumping sets with safety surge protection meters.`;
      } else if (category === 'Healthcare Access') {
        estimatedCost = 25000;
        title = `Mobile Telehealth Clinic & Maternity Transit Center Setup`;
        coreJustification = `Severe geographical barrier with average health clinic distance of ${village.healthAccessKm} km. Emergency patient portage leads to complications, making a local medical stabilization post a primary life-saving requirement.`;
        formalActionPlan = `1. Acquire and outfit a 4x4 off-road mobile health van with diagnostic tools.\n2. Station a nurse-practitioner permanently at the village panchayat sub-center.\n3. Establish satellite linkups for real-time specialist tele-consultations.\n4. Designate a 24/7 emergency maternity transport vehicle.`;
      } else if (category === 'Sanitation & Waste') {
        estimatedCost = 4500;
        title = `Primary School Buffer Zone Sanitation and Drainage Cleansing`;
        coreJustification = `Uncontrolled refuse piling adjacent to educational premises creates heavy vector-borne contamination hazards. Urgent intervention clears active toxic biological risks for school-aged children.`;
        formalActionPlan = `1. Clean and remove unauthorized municipal refuse deposits using loaders.\n2. Set up high-durability boundary fences around school borders.\n3. Position high-capacity metal dumpsters with fixed daily collection schedules.\n4. Apply bleaching powder and soil neutralizers.`;
      } else if (category === 'Education & Schools') {
        estimatedCost = 9500;
        title = `School Roof Slab Micro-concreting & Leak Waterproofing`;
        coreJustification = `Local school facilities are suffering structural spalling and heavy water infiltration. Structural reinforcement preserves the safety of students and increases the literacy rate (${village.literacyRate}%) by restoring school attendance in wet months.`;
        formalActionPlan = `1. Shore up and structural scaffold leaking classrooms.\n2. Chip off degraded concrete and apply anti-rust primers to exposed reinforcement rebar.\n3. Build up structure with high-strength micro-concrete mortar.\n4. Seal top roof with liquid-applied elastomeric weather membrane.`;
      }

      recommendations.push({
        id: `REC_00${recIdCounter++}`,
        title,
        category,
        targetVillageId: village.id,
        priorityScore,
        estimatedCost,
        citizenDemandVolume: count,
        demographicFactorWeight: Math.round(village.povertyIndex * 10 + (100 - village.literacyRate) / 20),
        coreJustification,
        formalActionPlan,
        status: count > 0 ? 'proposed' : 'approved'
      });
    });
  });

  // Sort by priority score descending
  return recommendations.sort((a, b) => b.priorityScore - a.priorityScore);
}
