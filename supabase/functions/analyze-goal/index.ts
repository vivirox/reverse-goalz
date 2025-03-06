
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { goal } = await req.json();
    
    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a helpful and motivating AI assistant that helps users break down goals into SMART format (Specific, Measurable, Achievable, Relevant, Time-bound) and actionable steps.

For each goal, provide:
1) A brief analysis on how to make this goal SMART if it's not already 
2) Transform the goal into SMART format 
3) Break it down into exactly 5 concise, actionable sub-goals/milestones (using checklist format with "- [ ]")
4) Add a brief "Positive Reinforcement" section with encouraging words

Format your response in markdown with clear headings (##) for each section. Keep everything brief, clear, and actionable. No item should be too verbose or longer than a sentence or two. Focus on actionable steps rather than theory.

DO NOT include any "Potential Challenges" section.`
          },
          {
            role: 'user',
            content: `Help me make this goal SMART and break it down into actionable sub-goals: ${goal}`
          }
        ],
      }),
    });

    const data = await openAIResponse.json();
    return new Response(JSON.stringify({ analysis: data.choices[0].message.content }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
