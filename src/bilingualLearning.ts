export type BilingualStep = { method: string; title: string; purpose: string; prompt: (chapterTitle: string) => string; evidence: string };

export const chapterStepEnglish: Record<string, BilingualStep> = {
  retrieval: { method: "active retrieval", title: "Retrieve prerequisite knowledge", purpose: "Connect prior knowledge to the new concept without consulting the source.", prompt: (t) => `Before studying “${t}”, write three prerequisite concepts from memory and explain why each is needed.`, evidence: "Three accurate prerequisites and an explanation of their relationships." },
  explain: { method: "elaboration", title: "Explain in your own words", purpose: "Build a causal explanation instead of copying definitions.", prompt: (t) => `Explain “${t}” to a peer. Answer both why and how, and make the causal links explicit.`, evidence: "An independent, accurate, causal explanation." },
  visual: { method: "dual coding", title: "Build a concept map", purpose: "Combine verbal and visual representations; color alone must not carry meaning.", prompt: (t) => `Create a concept map for “${t}”. Name each node, label arrows with verbs, then describe the map in a few sentences.`, evidence: "A readable map, labelled relationships, and a text description." },
  mechanism: { method: "mechanism reconstruction", title: "Reconstruct the mechanism from memory", purpose: "Practise sequence, inputs and outputs, regulation, and control points.", prompt: (t) => `Reconstruct the process related to “${t}” step by step without the source. Identify each step’s input, output, actor, location, and regulation.`, evidence: "Correct sequence, inputs/outputs, location, and control point." },
  worked: { method: "worked examples", title: "Solve a worked example, then fade the guidance", purpose: "Move from observing a solution to solving independently.", prompt: (t) => `Solve a problem about “${t}”, explaining each step. Then remove one scaffold and independently solve a similar problem.`, evidence: "An independently solved, comparable problem." },
  interleave: { method: "interleaving", title: "Compare neighbouring concepts", purpose: "Develop diagnostic discrimination and avoid confusing similar concepts.", prompt: (t) => `Compare “${t}” with its closest neighbouring concept using three criteria. Explain when each applies.`, evidence: "A distinction supported by explicit criteria." },
  transfer: { method: "transfer", title: "Transfer learning to a new problem", purpose: "Apply knowledge beyond the textbook example.", prompt: (t) => `Create a new laboratory, clinical, or research scenario in which “${t}” matters. Predict the effect of changing one factor and propose a discriminating test.`, evidence: "A reasoned prediction and a discriminating test." },
  teachback: { method: "metacognition", title: "Teach it back and calibrate confidence", purpose: "Reveal gaps in understanding and detect overconfidence.", prompt: (t) => `Teach “${t}” in 90 seconds. Record your confidence from 1 to 5 and identify three points that remain unclear.`, evidence: "A clear explanation and calibrated confidence." }
};

export const masteryDimensionEnglish: Record<string, { label: string; question: string }> = {
  accuracy: { label: "Scientific accuracy", question: "Are the terminology, facts, and scientific relationships correct?" },
  causal: { label: "Causal reasoning", question: "Can you explain why the process occurs and what causes each outcome?" },
  mechanism: { label: "Mechanism sequence", question: "Can you reconstruct the correct steps, inputs, outputs, and control points?" },
  transfer: { label: "Transfer", question: "Can you apply the principle to a genuinely new problem?" },
  explanation: { label: "Explanation quality", question: "Is your explanation coherent, precise, and understandable to another learner?" }
};

export const recallGradeEnglish = ["Forgot", "Very difficult", "With effort", "Good", "Easy"];
export const masteryStatusEnglish: Record<string, string> = {
  repair: "Needs targeted remediation",
  developing: "Developing",
  provisional: "Promising performance; mastery is not yet confirmed"
};

export const remediationEnglish: Record<string, { label: string; task: string }> = {
  accuracy: { label: "Scientific accuracy", task: "Write a short explanation of the core concept. Match each term with a precise definition and a valid example." },
  causal: { label: "Causal reasoning", task: "Write the chain “factor → change → outcome” and provide a scientific reason for every link." },
  mechanism: { label: "Mechanism reconstruction", task: "Divide the process into numbered steps. Identify the input, output, location, and regulator for each step." },
  transfer: { label: "Transfer to a new problem", task: "Create a new scenario, predict the effect of changing one factor, and propose a test that could falsify the prediction." },
  explanation: { label: "Explanation clarity", task: "Rewrite the concept in three sentences: definition, why it occurs, and one consequence or application." },
  confidence: { label: "Confidence calibration", task: "Before viewing a reference answer, mark the three least certain parts of your response and check each against scientific evidence." }
};
export const masteryPriorityEnglish: Record<string, string> = {
  repair: "Complete targeted remediation before moving to the next chapter.",
  developing: "Complete one additional practice cycle and retrieve the concept again.",
  provisional: "Practise independent transfer; this is not final confirmation of mastery."
};

export const misconceptionEnglish: Record<string,string> = {
  "accuracy-gap":"Scientific accuracy gap",
  "causal-gap":"Causal reasoning gap",
  "sequence-gap":"Mechanism sequence gap",
  "transfer-gap":"Transfer-to-new-problem gap",
  "explanation-gap":"Explanation clarity gap",
  "confidence-overreach":"Confidence exceeds demonstrated performance"
};
