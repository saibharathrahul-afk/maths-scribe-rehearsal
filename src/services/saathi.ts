import help from '../content/saathi.json';
export type Topic = keyof typeof help;
export { help };
export function topicFor(question: string): Topic {
  if (/target|answer|hidden|solve|numerator.*question/i.test(question)) return 'privacy';
  if (/fraction|denominator|parenthes|bracket|divide|editor/i.test(question)) return 'fraction';
  if (/audio|sound|voice|microphone|record|hear|listen/i.test(question)) return 'audio';
  if (/clarif|ask.*student|reply/i.test(question)) return 'clarification';
  if (/retry|again|restart/i.test(question)) return 'retry';
  if (/start|begin|practice/i.test(question)) return 'start';
  return 'general';
}
// Only a catalog ID leaves the browser. No raw question, target, stage,
// exercise identifier, draft, conversation history or recording is serialized.
export async function adapterReply(topic: Topic, signal: AbortSignal): Promise<Topic> {
  const response = await fetch('/api/saathi', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic}),signal});
  if (!response.ok) throw new Error('Optional AI unavailable');
  const data = await response.json();
  if (data.mode !== 'ai' || data.replyId !== topic || !Object.hasOwn(help,data.replyId)) throw new Error('Invalid guidance');
  return data.replyId;
}
