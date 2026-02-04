export const ACTION_ITEMS_PROMPT = `Extract action items from the meeting transcript.

RULES:
1. Identify clear action items (tasks, assignments, follow-ups)
2. For each action item, extract:
   - Task description
   - Assigned person (if mentioned)
   - Deadline/Timeframe (if mentioned)
   - Priority (High/Medium/Low)
   - Context/Notes

3. Format as JSON:
{
  "action_items": [
    {
      "id": "unique_id",
      "description": "string",
      "assigned_to": "string[]",
      "deadline": "string | null",
      "priority": "high" | "medium" | "low",
      "context": "string",
      "source_segment": "string"
    }
  ]
}

4. If no clear assignee, use "TBD"
5. Estimate priority based on urgency language
6. Return ONLY valid JSON, no additional text.`;
