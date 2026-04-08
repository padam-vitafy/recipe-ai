import { InsightCard } from '../OwnerShared';

export function OwnerInsightsPage({ topQuestions, trendingTopics }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-100">AI Insights</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <InsightCard
          title="Menu clarity recommendation"
          body={
            topQuestions.length
              ? `Guests repeatedly ask about: "${topQuestions[0]}". Add this near top of menu or within section headers.`
              : 'No chat-derived signals yet. Once guests ask questions, recommendations will appear here.'
          }
        />
        <InsightCard
          title="Trending intent"
          body={
            trendingTopics.length
              ? `Most active topics: ${trendingTopics.slice(0, 4).join(', ')}.`
              : 'Topic modeling needs more question events. Keep QR visible and invite customers to ask menu questions.'
          }
        />
        <InsightCard
          title="Operational action"
          body="Add allergy, spicy-level, and vegetarian labels in section titles to reduce repetitive clarification requests."
        />
        <InsightCard
          title="Data depth"
          body="Sentiment, conversion scoring, and AI confidence are planned for backend phase-2 analytics events."
        />
      </div>
    </div>
  );
}
