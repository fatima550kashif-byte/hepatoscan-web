/** Clinical reference content for the five DenseNet121 output classes. */
import type { ConditionName, Urgency } from "./types";

export interface ConditionInfo {
  name: ConditionName;
  short: string;
  category: string;
  urgency: Urgency;
  summary: string;
  prevalence: string;
  hallmarks: string[];
  significance: string;
  testSupport: number;
}

export const CONDITIONS: ConditionInfo[] = [
  {
    name: "Angiosarcoma",
    short: "AS",
    category: "Malignant vascular tumour",
    urgency: "high",
    summary:
      "A rare, aggressive malignancy arising from the endothelial cells lining hepatic blood vessels, often multifocal at presentation.",
    prevalence:
      "Roughly 2% of primary liver cancers; historically associated with vinyl chloride, Thorotrast and arsenic exposure. Most common in the sixth to seventh decade.",
    hallmarks: [
      "Multiple heterogeneous masses with T2 hyperintensity",
      "Heterogeneous, progressive enhancement without the centripetal fill of hemangioma",
      "Foci of haemorrhage with mixed T1 signal",
    ],
    significance:
      "Rapid progression and rupture risk make early specialist referral critical. Flagged as High Urgency in triage.",
    testSupport: 357,
  },
  {
    name: "Cholangiocarcinoma",
    short: "CC",
    category: "Biliary epithelial malignancy",
    urgency: "high",
    summary:
      "Cancer of the bile duct epithelium, classified as intrahepatic, perihilar (Klatskin) or distal by its position in the biliary tree.",
    prevalence:
      "Second most common primary liver cancer, about 10-15% of cases; risk rises with primary sclerosing cholangitis and liver fluke infection.",
    hallmarks: [
      "Peripheral rim enhancement with delayed central fill from fibrous stroma",
      "Upstream biliary ductal dilatation",
      "Capsular retraction overlying the lesion",
    ],
    significance:
      "Often silent until ductal obstruction; incidental detection on imaging can change surgical eligibility. Flagged as High Urgency.",
    testSupport: 377,
  },
  {
    name: "Healthy",
    short: "HL",
    category: "No focal pathology",
    urgency: "normal",
    summary:
      "Homogeneous hepatic parenchyma with preserved contour, normal vascular architecture and no focal lesion identified.",
    prevalence:
      "Represents the baseline reference class within the training cohort for comparison against pathological patterns.",
    hallmarks: [
      "Uniform T1 and T2 parenchymal signal",
      "Smooth capsular contour and normal lobar proportions",
      "Patent portal and hepatic veins without filling defects",
    ],
    significance:
      "Supports routine review. Low-confidence healthy predictions are still routed to a specialist under the 70% threshold rule.",
    testSupport: 360,
  },
  {
    name: "Hemangioma",
    short: "HM",
    category: "Benign vascular lesion",
    urgency: "normal",
    summary:
      "The most common benign liver tumour, composed of cavernous vascular spaces lined by endothelium, usually asymptomatic.",
    prevalence:
      "Found in up to 5-20% of the population at autopsy, more frequent in women, typically discovered incidentally.",
    hallmarks: [
      "Marked T2 hyperintensity, often described as a light-bulb sign",
      "Peripheral nodular discontinuous enhancement",
      "Progressive centripetal fill-in on delayed phases",
    ],
    significance:
      "Correct identification avoids unnecessary biopsy; atypical or large lesions warrant follow-up. Routed to Normal Review.",
    testSupport: 356,
  },
  {
    name: "Hepatocellular Carcinoma",
    short: "HCC",
    category: "Primary hepatocyte malignancy",
    urgency: "high",
    summary:
      "The most common primary liver cancer, typically arising in a background of cirrhosis, chronic hepatitis B or C, or steatohepatitis.",
    prevalence:
      "Around 75-85% of primary liver cancers worldwide and a leading cause of cancer-related death; strongly linked to chronic liver disease.",
    hallmarks: [
      "Arterial phase hyperenhancement",
      "Portal venous or delayed phase washout",
      "Enhancing capsule appearance (LI-RADS major features)",
    ],
    significance:
      "Early detection widens curative options such as resection, ablation or transplantation. Flagged as High Urgency.",
    testSupport: 349,
  },
];

export function conditionByName(name: string): ConditionInfo | undefined {
  return CONDITIONS.find((c) => c.name === name);
}
