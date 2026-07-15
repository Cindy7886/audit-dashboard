export const FRAMEWORKS = [
  "PBE Tier 2",
  "PBE Tier 3",
  "PBE Tier 4",
  "Special Purpose",
  "NZIFRS",
] as const;

export const ENGAGEMENT_TYPES = ["Audit", "Review"] as const;

export const AA_FILE_STATUSES = ["NOT_STARTED", "WIP", "DONE"] as const;
export type AaFileStatus = (typeof AA_FILE_STATUSES)[number];

export const AA_FILE_STATUS_LABELS: Record<AaFileStatus, string> = {
  NOT_STARTED: "Not started",
  WIP: "WIP",
  DONE: "Done",
};

export const STAGES = ["planning", "commencement", "completion", "done"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS: Record<Stage, string> = {
  planning: "Planning",
  commencement: "Commencement",
  completion: "Completion",
  done: "Done",
};
