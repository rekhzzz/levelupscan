import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { timeAgo } from '../utils/timeAgo.js';

const SeriesCard = ({ series, hideChapters = false, layoutMode = 'grid' }) => {
  const chapters = series.chapters || [];
  // Sort chapters descending (highest number first) and get the latest 2 or 3 depending on mode
  const limit = layoutMode === 'list' ? 3 : 2;
  const latestChapters = [...chapters].sort((a, b) => b.number - a.number).slice(0, limit);

  return (
    <div className={`manga-card ${layoutMode === 'list' ? 'list-mode' : ''}`}>
      <Link to={`/series/${series.slug || series._id || series.id}`}>
        <div className="manga-card-cover">
          <img src={series.cover} alt={series.title} loading="lazy" />
          <span className="manga-card-badge">{series.type}</span>
          <span className="manga-card-rating">
            <Star size={10} fill="#fbbf24" stroke="#fbbf24" />
            {series.rating}
          </span>
        </div>
      </Link>
      <div className="manga-card-body">
        <Link to={`/series/${series.slug || series._id || series.id}`}>
          <div className="manga-card-title-wrapper">
            <div className="manga-card-title">
              {!hideChapters && latestChapters.length > 0 && latestChapters[0].createdAt && (new Date() - new Date(latestChapters[0].createdAt)) / (1000 * 60 * 60 * 24) < 1 && (
                <span style={{ display: 'inline-block', background: '#e11d48', color: '#fff', fontSize: '9px', fontWeight: 900, padding: '2px 5px', borderRadius: '4px', verticalAlign: 'middle', marginRight: '6px', transform: 'translateY(-1px)' }}>UP</span>
              )}
              {series.title}
            </div>
          </div>
        </Link>
        {!hideChapters && (
          <div className="manga-card-chapters">
            {latestChapters.length > 0 ? latestChapters.map((ch) => (
              <Link
                key={ch._id || ch.id}
                to={`/reader/${series.slug || series._id || series.id}/${ch.slug || ch._id || ch.id}`}
                className="manga-card-chapter"
              >
                <span className="manga-card-chapter-num">Chapter {ch.number}</span>
                <span className="manga-card-chapter-date">
                  {ch.createdAt ? timeAgo(ch.createdAt) : 'Baru'}
                </span>
              </Link>
            )) : (
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic' }}>Segera hadir</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SeriesCard;
