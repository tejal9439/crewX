import api from './api';

function formatHistoryDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime())
    ? String(dateStr)
    : d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function mapRatingFromApi(r) {
  const created = r.created_at ? new Date(r.created_at) : null;
  return {
    id: r.id,
    rater: r.rater,
    author: r.rater_name || 'Teammate',
    authorRole: r.team_name || 'Squad Peer',
    ratee: r.ratee,
    rateeName: r.ratee_name,
    team: r.team,
    event: r.team_name || 'Team Sprint',
    stars: Math.round(r.average_trait || 5),
    date: created ? created.toLocaleDateString() : 'Recent',
    comment: r.comment || 'Verified teammate contribution.',
    tags: [r.team_name || 'Verified Peer'],
    scores: {
      communication: r.communication,
      technical_skill: r.technical_skill,
      teamwork: r.teamwork,
      leadership: r.leadership,
      punctuality: r.punctuality,
    },
  };
}

export const reputationService = {
  async getUserReputation(userId) {
    const response = await api.get(`/users/${userId}/reputation/`);
    const score = response.data?.score || {};
    const ratings = Array.isArray(response.data?.recent_ratings)
      ? response.data.recent_ratings.map(mapRatingFromApi)
      : [];

    const overallScore = Math.round(score.overall_score ?? 90);
    const deliveryReliability = Math.round(score.delivery_reliability ?? 95);

    return {
      overallScore,
      deliveryReliability,
      ratingsCount: score.ratings_count ?? ratings.length,
      rawScore: score,
      traits: [
        {
          key: 'technical',
          name: 'Technical Depth & Architecture',
          score: Math.round((score.avg_technical_skill ?? 4.5) * 20),
          accent: '#eab308',
        },
        {
          key: 'delivery',
          name: 'Delivery Reliability & Speed',
          score: deliveryReliability,
          accent: '#10b981',
        },
        {
          key: 'collaboration',
          name: 'Team Collaboration & Teamwork',
          score: Math.round((score.avg_teamwork ?? 4.5) * 20),
          accent: '#9333ea',
        },
        {
          key: 'communication',
          name: 'Communication & Leadership',
          score: Math.round(
            (((score.avg_communication ?? 4.5) + (score.avg_leadership ?? 4.3)) / 2) * 20
          ),
          accent: '#06b6d4',
        },
      ],
      recentRatings: ratings,
    };
  },

  async getRatableMembers(teamId) {
    const response = await api.get(`/teams/${teamId}/ratable-members/`);
    return response.data?.members || [];
  },

  async submitRating(payload) {
    const apiPayload = {
      ratee: Number(payload.ratee ?? payload.rateeId),
      team: Number(payload.team ?? payload.teamId),
      communication: Number(payload.communication ?? payload.collaborationRating ?? 5),
      technical_skill: Number(payload.technical_skill ?? payload.technicalRating ?? 5),
      teamwork: Number(payload.teamwork ?? payload.collaborationRating ?? 5),
      leadership: Number(payload.leadership ?? payload.collaborationRating ?? 5),
      punctuality: Number(payload.punctuality ?? payload.deliveryRating ?? 5),
      comment: payload.comment || '',
    };
    const response = await api.post('/ratings/', apiPayload);
    return mapRatingFromApi(response.data);
  },

  async getMyHistory() {
    const response = await api.get('/users/me/history/');
    const stats = response.data?.stats || {};
    const entries = Array.isArray(response.data?.entries)
      ? response.data.entries.map((entry, idx) => {
          const year = entry.date ? String(entry.date).slice(0, 4) : '2026';
          const isWinner =
            String(entry.result).toLowerCase().includes('finalist') ||
            String(entry.result).toLowerCase().includes('submitted');
          return {
            id: entry.id || `hist_${idx}`,
            competitionSlug: entry.competition_slug,
            title: entry.competition_title,
            shortName: entry.competition_title,
            year,
            date: entry.date ? formatHistoryDate(entry.date) : '',
            rawDate: entry.date,
            location: entry.mode ? `${entry.mode.toUpperCase()} Track` : 'Nationwide',
            role: entry.role || 'Member',
            squadName: entry.team_name,
            squadSize: `${entry.members_count || 1} Members`,
            placement: entry.result || 'Active',
            podium: isWinner,
            placementColor: isWinner ? '#eab308' : '#0d9488',
            badgeLabel: (entry.result || 'ACTIVE').toUpperCase(),
            summary: `${entry.organizer} — ${entry.category}`,
            achievements: [
              `Competed as ${entry.role} with ${entry.team_name}`,
              `Squad Status: ${entry.team_status}`,
            ],
            techStack: [entry.category, entry.mode].filter(Boolean),
            liveUrl: `/competitions/${entry.competition_slug}`,
            verifiedScore: Math.round(stats.average_score ?? 90),
          };
        })
      : [];

    return {
      stats: {
        totalEvents: stats.competitions_count ?? 0,
        teamsCount: stats.teams_count ?? 0,
        podiums: stats.wins_or_submissions ?? 0,
        wins: stats.wins_or_submissions ?? 0,
        tasksCompleted: stats.tasks_completed ?? 0,
        ratingsReceived: stats.ratings_received ?? 0,
        averageScore: Math.round(stats.average_score ?? 90),
        reliabilityRate: `${Math.round(stats.delivery_reliability ?? 95)}%`,
      },
      entries,
    };
  },

  async downloadPortfolioPdf() {
    const response = await api.get('/users/me/portfolio.pdf', {
      responseType: 'blob',
    });
    return response.data;
  },

  async savePortfolioPdf(filename = 'crewx-portfolio.pdf') {
    const blob = await this.downloadPortfolioPdf();
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    }
    return blob;
  },
};
