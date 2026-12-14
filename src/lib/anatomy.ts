/** Anatomical reference content for the interactive liver walkthrough. */

export type RegionId =
  | "right-lobe"
  | "left-lobe"
  | "caudate-lobe"
  | "quadrate-lobe"
  | "portal-vein"
  | "hepatic-artery"
  | "biliary";

export interface AnatomyRegion {
  id: RegionId;
  name: string;
  kind: "Lobe" | "Vessel" | "Biliary system";
  segments: string;
  function: string;
  relevance: string;
  /** Focal point in SVG coordinates used when zooming in on the region. */
  focus: { x: number; y: number };
}

export const ANATOMY: AnatomyRegion[] = [
  {
    id: "right-lobe",
    name: "Right Lobe",
    kind: "Lobe",
    segments: "Couinaud segments V, VI, VII, VIII",
    function:
      "The largest hepatic lobe, around 60% of liver volume. It carries the bulk of metabolic, detoxifying, protein-synthesis and bile-producing work.",
    relevance:
      "The most frequent site of hepatocellular carcinoma and hemangioma on cross-sectional MRI. Its volume also governs resection planning.",
    focus: { x: 200, y: 240 },
  },
  {
    id: "left-lobe",
    name: "Left Lobe",
    kind: "Lobe",
    segments: "Couinaud segments II, III (with IVa / IVb functionally)",
    function:
      "Separated from the right lobe by the falciform ligament. It shares glycogen storage, plasma protein synthesis and bile production.",
    relevance:
      "Lesions here sit close to the stomach and can be hidden by gastric artefact. A thin left-lobe tip can be clipped out of 2D slices.",
    focus: { x: 610, y: 165 },
  },
  {
    id: "caudate-lobe",
    name: "Caudate Lobe",
    kind: "Lobe",
    segments: "Couinaud segment I",
    function:
      "A posterior lobe wrapped around the inferior vena cava. It has its own venous drainage straight into the IVC, independent of the main hepatic veins.",
    relevance:
      "Its independent drainage spares it in Budd-Chiari syndrome, so caudate enlargement is a classic imaging clue. It also shows up in cirrhosis.",
    focus: { x: 418, y: 150 },
  },
  {
    id: "quadrate-lobe",
    name: "Quadrate Lobe",
    kind: "Lobe",
    segments: "Couinaud segment IVb",
    function:
      "Lies between the gallbladder fossa and the ligamentum teres on the visceral surface, and is supplied by the left portal pedicle.",
    relevance:
      "Its contact with the gallbladder and hilum makes it a common site for spread of perihilar cholangiocarcinoma and gallbladder carcinoma.",
    focus: { x: 422, y: 295 },
  },
  {
    id: "portal-vein",
    name: "Hepatic Portal Vein",
    kind: "Vessel",
    segments: "Right and left branches define the segmental planes",
    function:
      "Brings nutrient-rich blood from the gut and spleen, roughly 75% of hepatic inflow. It splits at the porta hepatis into right and left branches.",
    relevance:
      "Tumour thrombus in the portal vein upstages HCC. Portal-phase washout is a key LI-RADS feature the model learns to weight.",
    focus: { x: 430, y: 240 },
  },
  {
    id: "hepatic-artery",
    name: "Hepatic Artery",
    kind: "Vessel",
    segments: "Proper hepatic artery branching to right and left",
    function:
      "Supplies about 25% of hepatic blood flow but roughly half of the liver's oxygen. It runs alongside the portal vein and bile duct in the portal triad.",
    relevance:
      "Malignant lesions recruit arterial supply, producing arterial-phase hyperenhancement. This is a dominant activation pattern in HCC Grad-CAM maps.",
    focus: { x: 405, y: 245 },
  },
  {
    id: "biliary",
    name: "Bile Ducts and Gallbladder",
    kind: "Biliary system",
    segments: "Intrahepatic ducts follow segmental anatomy",
    function:
      "Hepatocytes secrete bile into ducts that join to form the common hepatic duct. The gallbladder stores and concentrates bile for fat digestion.",
    relevance:
      "Cholangiocarcinoma arises from the duct epithelium. Upstream ductal dilatation and capsular retraction are the imaging features to screen for.",
    focus: { x: 360, y: 320 },
  },
];

export function regionById(id: RegionId): AnatomyRegion {
  return ANATOMY.find((r) => r.id === id) ?? ANATOMY[0];
}
