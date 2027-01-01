window.PT_PROFILES = [
  {
    "id": "campus",
    "name": "Campus demonstration",
    "type": "Environmental & facilities",
    "summary": "Synthetic campus imagery with seven aerial screening findings.",
    "image": true,
    "columns": [
      [
        "title",
        "Finding"
      ],
      [
        "category",
        "Inspection layer"
      ],
      [
        "priority",
        "Priority"
      ],
      [
        "status",
        "Evidence"
      ],
      [
        "assignedRole",
        "Responsible team"
      ],
      [
        "extent",
        "Extent"
      ],
      [
        "nextAction",
        "Next action"
      ]
    ],
    "defaults": [
      "title",
      "category",
      "priority",
      "status",
      "assignedRole"
    ],
    "records": [
      {
        "id": "M1",
        "title": "Retention basin",
        "category": "Environmental",
        "priority": "High",
        "status": "Screening",
        "extent": "0.38 ac (example)",
        "image": "assets/M1.jpg",
        "observation": "Visible standing water and vegetation suggest a potential mosquito habitat and a drainage maintenance opportunity.",
        "nextAction": "Verify water persistence and sample larvae; assess source reduction and authorized treatment if needed.",
        "assignedRole": "Pest technician / facilities",
        "verification": "Repeat larval sampling and document water extent."
      },
      {
        "id": "M2",
        "title": "Low-lying field",
        "category": "Drainage",
        "priority": "High",
        "status": "Screening",
        "extent": "0.11 ac (example)",
        "image": "assets/M2.jpg",
        "observation": "Possible water accumulation after rainfall.",
        "nextAction": "Check grading, water persistence and drainage; refer for remediation if appropriate.",
        "assignedRole": "Facilities / drainage specialist",
        "verification": "Revisit after comparable rainfall."
      },
      {
        "id": "T1",
        "title": "Wooded perimeter",
        "category": "Pest / landscape",
        "priority": "Medium",
        "status": "Screening",
        "extent": "860 ft (example)",
        "image": "assets/T1.jpg",
        "observation": "Dense brush next to managed outdoor space may increase tick exposure.",
        "nextAction": "Sample ticks; assess brush management and authorized treatment.",
        "assignedRole": "Grounds / pest technician",
        "verification": "Repeat sampling and inspect managed edge."
      },
      {
        "id": "V1",
        "title": "Tree canopy cluster",
        "category": "Landscape",
        "priority": "Medium",
        "status": "Screening",
        "extent": "0.62 ac (example)",
        "image": "assets/V1.jpg",
        "observation": "Candidate host vegetation requires species confirmation.",
        "nextAction": "Identify trees and inspect for insects; refer to an arborist as needed.",
        "assignedRole": "Arborist / pest technician",
        "verification": "Track confirmed trees and condition."
      },
      {
        "id": "D1",
        "title": "Stormwater inlet",
        "category": "Infrastructure",
        "priority": "Medium",
        "status": "Screening",
        "extent": "1 asset (example)",
        "image": "assets/D1.jpg",
        "observation": "Possible ponding or debris near an inlet.",
        "nextAction": "Inspect inlet and refer drainage maintenance where justified.",
        "assignedRole": "Facilities",
        "verification": "Document clearance and follow-up drainage."
      },
      {
        "id": "TH1",
        "title": "Temperature anomaly",
        "category": "Thermal",
        "priority": "Medium",
        "status": "Screening",
        "extent": "Not measured",
        "image": "assets/thermal.jpg",
        "observation": "Simulated relative surface-temperature contrast; shade, material and moisture may contribute.",
        "nextAction": "Inspect surface and drainage conditions; obtain qualified thermographic assessment if appropriate.",
        "assignedRole": "Facilities / qualified specialist",
        "verification": "Compare under similar environmental conditions."
      },
      {
        "id": "MS1",
        "title": "Vegetation anomaly",
        "category": "Multispectral",
        "priority": "Medium",
        "status": "Screening",
        "extent": "Not measured",
        "image": "assets/multispectral.jpg",
        "observation": "Simulated lower vegetation response, not calculated NDVI or an insect diagnosis.",
        "nextAction": "Ground-sample turf and check soil, irrigation, disease and pests.",
        "assignedRole": "Grounds / turf specialist",
        "verification": "Compare calibrated imagery and field results."
      }
    ]
  },
  {
    "id": "hoa",
    "name": "Harbor View Community",
    "type": "HOA / multifamily",
    "summary": "Fictional community workspace focused on shared amenities, drainage and resident concerns.",
    "columns": [
      [
        "title",
        "Asset / area"
      ],
      [
        "category",
        "Inspection layer"
      ],
      [
        "priority",
        "Priority"
      ],
      [
        "status",
        "Work status"
      ],
      [
        "complaints",
        "Resident complaints"
      ],
      [
        "budget",
        "Planning allowance ($)"
      ],
      [
        "assignedRole",
        "Responsible team"
      ],
      [
        "nextAction",
        "Next action"
      ]
    ],
    "defaults": [
      "title",
      "category",
      "priority",
      "status",
      "complaints",
      "assignedRole"
    ],
    "records": [
      {
        "id": "H01",
        "title": "Pool perimeter",
        "category": "Pest management",
        "priority": "High",
        "status": "Field check required",
        "complaints": 8,
        "budget": 600,
        "assignedRole": "Pest technician",
        "nextAction": "Review complaint locations and sample potential nearby habitats."
      },
      {
        "id": "H02",
        "title": "Retention basin B",
        "category": "Drainage",
        "priority": "High",
        "status": "Referral pending",
        "complaints": 3,
        "budget": 1800,
        "assignedRole": "Drainage specialist",
        "nextAction": "Inspect inlet and evaluate cause of recurring ponding."
      },
      {
        "id": "H03",
        "title": "West walking path",
        "category": "Landscape",
        "priority": "Medium",
        "status": "Scheduled",
        "complaints": 2,
        "budget": 450,
        "assignedRole": "Grounds crew",
        "nextAction": "Review brush encroachment and pedestrian clearance."
      },
      {
        "id": "H04",
        "title": "North playground edge",
        "category": "Pest management",
        "priority": "Medium",
        "status": "Field check required",
        "complaints": 4,
        "budget": 300,
        "assignedRole": "Pest technician",
        "nextAction": "Assess habitat and sample as appropriate before choosing interventions."
      },
      {
        "id": "H05",
        "title": "Clubhouse entrance",
        "category": "Pavement",
        "priority": "Low",
        "status": "Monitor",
        "complaints": 1,
        "budget": 250,
        "assignedRole": "Facilities",
        "nextAction": "Inspect visible surface deterioration."
      }
    ]
  },
  {
    "id": "club",
    "name": "Oak Ridge Country Club",
    "type": "Golf & grounds",
    "summary": "Fictional grounds workspace with agronomic attributes rather than residential complaint metrics.",
    "columns": [
      [
        "title",
        "Management zone"
      ],
      [
        "category",
        "Inspection layer"
      ],
      [
        "priority",
        "Priority"
      ],
      [
        "status",
        "Evidence"
      ],
      [
        "area",
        "Area (acres)"
      ],
      [
        "irrigation",
        "Irrigation zone"
      ],
      [
        "assignedRole",
        "Responsible team"
      ],
      [
        "nextAction",
        "Next action"
      ]
    ],
    "defaults": [
      "title",
      "category",
      "priority",
      "status",
      "area",
      "irrigation"
    ],
    "records": [
      {
        "id": "G01",
        "title": "Fairway 6",
        "category": "Turf health",
        "priority": "High",
        "status": "Sampling required",
        "area": 0.24,
        "irrigation": "F6-W",
        "assignedRole": "Superintendent",
        "nextAction": "Inspect turf for insects, irrigation, soil and disease factors."
      },
      {
        "id": "G02",
        "title": "Practice green",
        "category": "Irrigation",
        "priority": "Medium",
        "status": "Investigation",
        "area": 0.08,
        "irrigation": "PG-2",
        "assignedRole": "Irrigation team",
        "nextAction": "Compare moisture readings and irrigation operation."
      },
      {
        "id": "G03",
        "title": "East pond margin",
        "category": "Water habitats",
        "priority": "High",
        "status": "Sampling required",
        "area": 0.38,
        "irrigation": "None",
        "assignedRole": "Pest technician",
        "nextAction": "Evaluate larval activity and permitted management options."
      },
      {
        "id": "G04",
        "title": "Woodland boundary",
        "category": "Tree health",
        "priority": "Medium",
        "status": "Referral pending",
        "area": 1.2,
        "irrigation": "None",
        "assignedRole": "Arborist",
        "nextAction": "Confirm species and inspect canopy conditions."
      }
    ]
  },
  {
    "id": "industrial",
    "name": "Northfield Commerce Park",
    "type": "Commercial & industrial",
    "summary": "Fictional facilities workspace emphasizing exterior asset records, maintenance ownership and budget planning.",
    "columns": [
      [
        "title",
        "Asset"
      ],
      [
        "category",
        "Inspection layer"
      ],
      [
        "priority",
        "Priority"
      ],
      [
        "status",
        "Work status"
      ],
      [
        "assetRef",
        "Asset reference"
      ],
      [
        "budget",
        "Planning allowance ($)"
      ],
      [
        "assignedRole",
        "Responsible team"
      ],
      [
        "nextAction",
        "Next action"
      ]
    ],
    "defaults": [
      "title",
      "assetRef",
      "category",
      "priority",
      "status",
      "budget"
    ],
    "records": [
      {
        "id": "I01",
        "title": "Building A flat roof",
        "category": "Roof screening",
        "priority": "High",
        "status": "Specialist review",
        "assetRef": "BLD-A/RF-01",
        "budget": 2500,
        "assignedRole": "Qualified roofing specialist",
        "nextAction": "Investigate visible roof surface anomalies; no defect diagnosis from imagery."
      },
      {
        "id": "I02",
        "title": "Loading dock apron",
        "category": "Pavement",
        "priority": "Medium",
        "status": "Scheduled",
        "assetRef": "DOCK-04",
        "budget": 1200,
        "assignedRole": "Pavement contractor",
        "nextAction": "Ground-check cracking and evaluate repair options."
      },
      {
        "id": "I03",
        "title": "South stormwater inlet",
        "category": "Stormwater",
        "priority": "High",
        "status": "Referral pending",
        "assetRef": "SW-12",
        "budget": 900,
        "assignedRole": "Facilities",
        "nextAction": "Inspect inlet for obstruction and verify drainage."
      },
      {
        "id": "I04",
        "title": "Building C exterior",
        "category": "Thermal screening",
        "priority": "Medium",
        "status": "Specialist review",
        "assetRef": "BLD-C/EXT",
        "budget": 750,
        "assignedRole": "Qualified specialist",
        "nextAction": "Investigate potential surface-temperature contrast under suitable conditions."
      },
      {
        "id": "I05",
        "title": "Visitor parking",
        "category": "Pavement",
        "priority": "Low",
        "status": "Monitor",
        "assetRef": "PARK-V",
        "budget": 300,
        "assignedRole": "Facilities",
        "nextAction": "Document surface conditions on next scheduled inspection."
      }
    ]
  }
];
