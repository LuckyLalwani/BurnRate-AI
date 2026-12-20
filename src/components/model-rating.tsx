import type { QualityTier } from '@/lib/cost-engine/tiers';

const tierRatings: Record<QualityTier, number> = { frontier: 3, balanced: 2, economy: 1, unrated: 0 };

export default function ModelRating({ tier }: { tier: QualityTier }) {
  const rank = tierRatings[tier];
  return <span className="model-rating"><span className="rating-stars" aria-hidden="true">{'★'.repeat(rank)}{'☆'.repeat(3 - rank)}</span><span>{tier === 'unrated' ? 'Unrated' : `${tier} · ${rank}/3`}</span></span>;
}
