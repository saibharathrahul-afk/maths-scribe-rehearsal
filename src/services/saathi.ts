import help from '../content/saathi.json';
import type { Stage } from '../app/session';
export type Topic = keyof typeof help;
export { help };
export const unsupportedReply = 'I can help with practice steps and audio controls. Try one of the suggestions above.';
export const suggestions = ['Help me get started', 'Explain this step', 'Audio isn’t working', 'How do I clarify?'] as const;
// Only the workflow stage is accepted here. No target, exercise, draft,
// clarification text or recording can enter contextual guidance.
const stepGuidance: Record<Stage, string> = {
  language: 'Choose your language and exercise, then select Continue. If a language review acknowledgement appears, read it before continuing.',
  student: 'It’s the student’s turn. Acknowledge private listening and explore the expression with headphones or a screen reader. Record your description, stop and replay it before choosing Ready for my scribe.',
  handoff: 'Pass the device to your scribe, then select I am the scribe. The private expression stays hidden during the scribe’s turn.',
  scribe: 'It’s the scribe’s turn. Replay the student’s original recording using its Play control, then enter what you understood. Ask for clarification if needed, or review your entry before confirming.',
  clarificationHandoff: 'Pass the device to the student and select I am the student. Your question, original recording and expression draft are kept.',
  clarification: 'It’s the student’s turn to clarify. Read or listen to the scribe’s question, record a separate reply, then send it back. Return without a reply if recording is unavailable; the scribe’s draft is kept.',
  clarificationReturn: 'Pass the device back to the scribe and select I am the scribe. The original recording, clarification reply and expression draft remain available.',
  confirmation: 'Check that the structural readback says what you intended to enter. Choose Edit entry to correct it, or Confirm and compare when ready. I cannot supply the hidden target.',
  comparing: 'The app is comparing the confirmed entry. Wait for the feedback; I cannot change the result.',
  comparisonError: 'The comparison could not finish. Use the on-screen recovery control to return to your entry. I cannot compare or alter the result for you.',
  feedback: 'Read or listen to the app’s feedback. Try the same expression again starts a fresh attempt and clears its recordings and draft. Next exercise moves on; I cannot change the comparison.',
  retry: 'Pass back to the student and acknowledge private exploration to start the fresh attempt. The exercise and language are kept; the previous attempt’s draft and recordings were cleared by Retry.',
};
export function localReply(question: string, stage: Stage): string {
  const topic = topicFor(question);
  if (topic === 'privacy') return help.privacy.reply;
  if (/explain.*step|this step|what.*next|where am i/i.test(question) || topic === 'start') return stepGuidance[stage];
  if (topic === 'audio') return stage === 'scribe' || stage === 'clarificationReturn'
    ? 'Use Play on the student’s original recording or clarification reply to replay it. Check device volume and output, and use Stop audio before another action. App narration needs a matching local voice when this build has no prerecorded clips; structural text remains available.'
    : help.audio.reply;
  if (topic === 'clarification' && stage === 'clarification') return stepGuidance.clarification;
  return topic === 'general' ? unsupportedReply : help[topic].reply;
}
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
