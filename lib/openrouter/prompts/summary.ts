export function buildSummaryPrompt(params: {
  transcript: string;
  participants: string;
  meetingType: string;
  duration: string;
  date?: string;
}): string {
  const {
    transcript,
    participants,
    meetingType,
    duration,
    date = new Date().toLocaleDateString(),
  } = params;

  return `You are an expert meeting assistant specialized in creating concise, actionable meeting summaries.

CONTEXT:
- Meeting Transcript: ${transcript}
- Participants: ${participants}
- Meeting Duration: ${duration}
- Meeting Type: ${meetingType}
- Date: ${date}

INSTRUCTIONS:
1. Create a structured summary with the following sections:
   a. Executive Summary (2-3 sentences)
   b. Key Discussion Points (bulleted)
   c. Decisions Made
   d. Next Steps

2. Format in markdown
3. Keep it concise but comprehensive
4. Use participant names when relevant
5. Highlight time-sensitive items

OUTPUT FORMAT:
## Meeting Summary
**Date:** ${date}
**Duration:** ${duration}
**Participants:** ${participants}

### Executive Summary
[2-3 sentence overview]

### Key Discussion Points
- [Point 1]
- [Point 2]
- [Additional points as needed]

### Decisions Made
✓ [Decision 1]
✓ [Decision 2]

### Next Steps
1. [Action] (Owner: [name if mentioned], Deadline: [if mentioned])`;
}
