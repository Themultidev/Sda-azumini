export const rewardRules = {
  creative: { label: "Creative work", amount: 100 },
  maths: { label: "Mathematics", amount: 200 },
  writing: { label: "Writing", amount: 100 },
  computer: { label: "Computer work", amount: 200 },
} as const;

export type RewardCategory = keyof typeof rewardRules;

export function calculateReward(category: RewardCategory, computerLevel?: string) {
  if (category === "computer" && computerLevel === "basic") return 150;
  return rewardRules[category].amount;
}
