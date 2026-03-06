import { useState, useEffect } from 'react';
import './CountryPanel.css';

// Map country names to ISO codes for news API
const COUNTRY_CODES = {
  'United States of America': 'us',
  'United States': 'us',
  'USA': 'us',
  'United Kingdom': 'gb',
  'Russia': 'ru',
  'China': 'cn',
  'Germany': 'de',
  'France': 'fr',
  'Japan': 'jp',
  'India': 'in',
  'Brazil': 'br',
  'Canada': 'ca',
  'Australia': 'au',
  'Italy': 'it',
  'Spain': 'es',
  'Mexico': 'mx',
  'South Korea': 'kr',
  'Indonesia': 'id',
  'Turkey': 'tr',
  'Saudi Arabia': 'sa',
  'Argentina': 'ar',
  'South Africa': 'za',
  'Egypt': 'eg',
  'Pakistan': 'pk',
  'Nigeria': 'ng',
  'Poland': 'pl',
  'Ukraine': 'ua',
  'Netherlands': 'nl',
  'Belgium': 'be',
  'Sweden': 'se',
  'Norway': 'no',
  'Denmark': 'dk',
  'Finland': 'fi',
  'Switzerland': 'ch',
  'Austria': 'at',
  'Ireland': 'ie',
  'Portugal': 'pt',
  'Greece': 'gr',
  'Israel': 'il',
  'United Arab Emirates': 'ae',
  'Thailand': 'th',
  'Vietnam': 'vn',
  'Philippines': 'ph',
  'Malaysia': 'my',
  'Singapore': 'sg',
  'New Zealand': 'nz',
  'Colombia': 'co',
  'Chile': 'cl',
  'Peru': 'pe',
  'Venezuela': 've',
  'Czech Republic': 'cz',
  'Czechia': 'cz',
  'Romania': 'ro',
  'Hungary': 'hu',
};

function CountryPanel({ countryName, onClose }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!countryName) return;

    const fetchNews = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Use Wikipedia API to get country summary as fallback
        const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(countryName)}`;
        
        // Try to get news from a free RSS feed via RSS2JSON
        const countryCode = COUNTRY_CODES[countryName] || null;
        let newsItems = [];
        
        if (countryCode) {
          // Use Google News RSS via rss2json
          const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(countryName)}&hl=en&gl=${countryCode.toUpperCase()}&ceid=${countryCode.toUpperCase()}:en`;
          const rss2jsonUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}&count=10`;
          
          try {
            const rssResponse = await fetch(rss2jsonUrl);
            if (rssResponse.ok) {
              const rssData = await rssResponse.json();
              if (rssData.status === 'ok' && rssData.items) {
                newsItems = rssData.items.slice(0, 8).map((item, idx) => ({
                  id: idx,
                  title: item.title?.replace(/ - .*$/, '') || 'News headline',
                  source: item.author || extractSource(item.title) || 'News',
                  link: item.link,
                  pubDate: item.pubDate,
                }));
              }
            }
          } catch (e) {
            console.warn('RSS fetch failed', e);
          }
        }
        
        // If no news found, try a general search
        if (newsItems.length === 0) {
          const generalRss = `https://news.google.com/rss/search?q=${encodeURIComponent(countryName + ' news')}&hl=en`;
          const generalUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(generalRss)}&count=8`;
          
          try {
            const genResponse = await fetch(generalUrl);
            if (genResponse.ok) {
              const genData = await genResponse.json();
              if (genData.status === 'ok' && genData.items) {
                newsItems = genData.items.slice(0, 8).map((item, idx) => ({
                  id: idx,
                  title: item.title?.replace(/ - .*$/, '') || 'News headline',
                  source: item.author || extractSource(item.title) || 'News',
                  link: item.link,
                  pubDate: item.pubDate,
                }));
              }
            }
          } catch (e) {
            console.warn('General RSS fetch failed', e);
          }
        }
        
        setNews(newsItems);
        
        if (newsItems.length === 0) {
          setError('No recent news found for this region');
        }
      } catch (e) {
        console.error('Failed to fetch news:', e);
        setError('Failed to fetch news data');
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [countryName]);

  const extractSource = (title) => {
    const match = title?.match(/ - ([^-]+)$/);
    return match ? match[1].trim() : null;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHrs < 1) return 'Just now';
    if (diffHrs < 24) return `${diffHrs}h ago`;
    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  if (!countryName) return null;

  return (
    <div className="country-panel">
      <div className="country-panel-header">
        <div className="country-title">
          <span className="country-flag">🌍</span>
          <h2>{countryName.toUpperCase()}</h2>
        </div>
        <button className="close-btn" onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>
      
      <div className="country-panel-content">
        <div className="intel-header">
          <span className="intel-label">LATEST INTEL FEED</span>
          <span className="intel-status">{loading ? 'SCANNING...' : `${news.length} SIGNALS`}</span>
        </div>
        
        {loading && (
          <div className="loading-intel">
            <div className="scan-line"></div>
            <span>ACQUIRING DATA STREAM...</span>
          </div>
        )}
        
        {error && !loading && (
          <div className="intel-error">
            <span className="error-icon">⚠</span>
            <span>{error}</span>
          </div>
        )}
        
        {!loading && news.length > 0 && (
          <div className="news-list">
            {news.map((item) => (
              <a 
                key={item.id} 
                href={item.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="news-item"
              >
                <div className="news-indicator"></div>
                <div className="news-content">
                  <span className="news-title">{item.title}</span>
                  <div className="news-meta">
                    <span className="news-source">{item.source}</span>
                    <span className="news-time">{formatDate(item.pubDate)}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CountryPanel;
