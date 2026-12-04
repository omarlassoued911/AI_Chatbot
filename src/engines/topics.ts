export const topicOrder = [
  "artificial-intelligence",
  "turing",
  "eliza",
  "robot",
  "computer",
  "internet",
] as const;

export type TopicId = (typeof topicOrder)[number];

export const topicLabels: Record<TopicId, string> = {
  "artificial-intelligence": "artificial intelligence",
  turing: "Turing",
  eliza: "ELIZA",
  robot: "robots",
  computer: "computers",
  internet: "the internet",
};
