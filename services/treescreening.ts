
 // ============================================================
 // Tree Screening Decision Service
 // Purpose: Screen whether a tree is Alive, Dead, or Uncertain
 // ============================================================

export type TreeCondition =
  | "Alive"
  | "Dead"
  | "Uncertain";

export type Establishment =
  | "proper"
  | "partial"
  | "uprooted";

export type CanopyCondition =
  | "full"
  | "slightly_sparse"
  | "significantly_sparse"
  | "mostly_bare";

export type NewGrowth =
  | "clear"
  | "some"
  | "little"
  | "none";

export type TreeScreeningInput = {
  establishment: Establishment;
  canopy: CanopyCondition;
  newGrowth: NewGrowth;

  wholeTreeUri?: string;
  trunkUri?: string;
  branchUri?: string;

  trunkDiameter?: number;
  branchDiameter?: number;

  // Optional result from an independent inspection.
  // Set only when a qualified person has verified status.
  verifiedCondition?: "Alive" | "Dead";
};

export type TreeScreeningResult = {
  condition: TreeCondition;
  reason: string[];

  measurements?: {
    trunkDiameter?: number;
    branchDiameter?: number;
  };
};

// ============================================================
// TREE VITALITY SCREENING
// ============================================================

export function determineTreeCondition(
  input: TreeScreeningInput
): {
  condition: TreeCondition;
  reason: string[];
} {
  const reasons: string[] = [];

  // ----------------------------------------------------------
  // VERIFIED STATUS
  // ----------------------------------------------------------

  if (input.verifiedCondition === "Alive") {
    return {
      condition: "Alive",
      reason: [
        "The tree was independently verified as alive.",
      ],
    };
  }

  if (input.verifiedCondition === "Dead") {
    return {
      condition: "Dead",
      reason: [
        "The tree was independently verified as dead.",
      ],
    };
  }

  // ----------------------------------------------------------
  // POSITIVE SIGNS OF LIFE
  // ----------------------------------------------------------

  if (
    input.newGrowth === "clear" ||
    input.newGrowth === "some"
  ) {
    reasons.push(
      "Visible new growth was reported."
    );

    reasons.push(
      "New growth is evidence consistent with living tissue."
    );

    return {
      condition: "Alive",
      reason: reasons,
    };
  }

  // ----------------------------------------------------------
  // INSUFFICIENT OR AMBIGUOUS EVIDENCE
  // ----------------------------------------------------------

  if (input.newGrowth === "little") {
    reasons.push(
      "Only limited new growth was reported."
    );
  }

  if (input.newGrowth === "none") {
    reasons.push(
      "No new growth was observed."
    );
  }

  if (input.canopy === "mostly_bare") {
    reasons.push(
      "The canopy is mostly bare."
    );
  } else if (
    input.canopy === "significantly_sparse"
  ) {
    reasons.push(
      "The canopy is significantly sparse."
    );
  }

  if (input.establishment === "uprooted") {
    reasons.push(
      "The tree is reported as uprooted."
    );
  } else if (
    input.establishment === "partial"
  ) {
    reasons.push(
      "The tree is reported as partially displaced."
    );
  }

  reasons.push(
    "The available observations are insufficient to confirm whether the tree is alive or dead."
  );

  reasons.push(
    "Further inspection or independent verification is required."
  );

  return {
    condition: "Uncertain",
    reason: reasons,
  };
}

// ============================================================
// COMPLETE TREE SCREENING
// ============================================================

export function analyzeTreeScreening(
  input: TreeScreeningInput
): TreeScreeningResult {
  const conditionResult =
    determineTreeCondition(input);

  return {
    condition: conditionResult.condition,

    reason: conditionResult.reason,

    measurements: {
      trunkDiameter: input.trunkDiameter,
      branchDiameter: input.branchDiameter,
    },
  };
}