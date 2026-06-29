import { useNavigate } from 'react-router-dom'
import type { Candidate } from '../types'
import { useApp } from '../context/AppContext'
import { aggregateTags } from '../lib/scoring'
import { ClosestBadge, LevelBadge, TagChip } from './ui'

export function CandidateCard({ candidate }: { candidate: Candidate }) {
  const navigate = useNavigate()
  const { reviewsFor, scoreFor } = useApp()
  const reviews = reviewsFor(candidate.id)
  const score = scoreFor(candidate.id)
  const topTags = aggregateTags(reviews).slice(0, 3)

  return (
    <button
      onClick={() => navigate(`/candidate/${candidate.id}`)}
      className="card w-full text-right active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-lg font-bold text-slate-800">
            {candidate.firstName} {candidate.familyName}
          </p>
          {candidate.motherName && (
            <p className="text-sm text-slate-500">
              والدتها: {candidate.motherName}
            </p>
          )}
        </div>
        <LevelBadge level={score.overallLevel} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <ClosestBadge closest={score.closest} />
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
          {reviews.length === 0
            ? 'بدون آراء'
            : `${reviews.length} ${reviews.length === 1 ? 'رأي' : 'آراء'}`}
        </span>
      </div>

      {topTags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {topTags.map((t) => (
            <TagChip key={t.tag} tag={t.tag} count={t.count} />
          ))}
        </div>
      )}
    </button>
  )
}
