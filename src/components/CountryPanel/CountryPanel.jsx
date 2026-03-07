import { useState, useEffect, memo } from 'react';
import './CountryPanel.css';

// Comprehensive country name to ISO code mapping
const COUNTRY_CODES = {
  // North America
  'United States of America': 'us',
  'United States': 'us',
  'USA': 'us',
  'Canada': 'ca',
  'Mexico': 'mx',
  'Guatemala': 'gt',
  'Belize': 'bz',
  'Honduras': 'hn',
  'El Salvador': 'sv',
  'Nicaragua': 'ni',
  'Costa Rica': 'cr',
  'Panama': 'pa',
  'Cuba': 'cu',
  'Jamaica': 'jm',
  'Haiti': 'ht',
  'Dominican Republic': 'do',
  'Dominican Rep.': 'do',
  'Trinidad and Tobago': 'tt',
  'Bahamas': 'bs',
  'The Bahamas': 'bs',
  'Barbados': 'bb',

  // South America
  'Brazil': 'br',
  'Argentina': 'ar',
  'Colombia': 'co',
  'Chile': 'cl',
  'Peru': 'pe',
  'Venezuela': 've',
  'Ecuador': 'ec',
  'Bolivia': 'bo',
  'Paraguay': 'py',
  'Uruguay': 'uy',
  'Guyana': 'gy',
  'Suriname': 'sr',

  // Europe
  'United Kingdom': 'gb',
  'Germany': 'de',
  'France': 'fr',
  'Italy': 'it',
  'Spain': 'es',
  'Portugal': 'pt',
  'Netherlands': 'nl',
  'Belgium': 'be',
  'Switzerland': 'ch',
  'Austria': 'at',
  'Sweden': 'se',
  'Norway': 'no',
  'Denmark': 'dk',
  'Finland': 'fi',
  'Ireland': 'ie',
  'Poland': 'pl',
  'Czech Republic': 'cz',
  'Czechia': 'cz',
  'Romania': 'ro',
  'Hungary': 'hu',
  'Greece': 'gr',
  'Ukraine': 'ua',
  'Bulgaria': 'bg',
  'Croatia': 'hr',
  'Slovakia': 'sk',
  'Slovenia': 'si',
  'Serbia': 'rs',
  'Republic of Serbia': 'rs',
  'Lithuania': 'lt',
  'Latvia': 'lv',
  'Estonia': 'ee',
  'Iceland': 'is',
  'Luxembourg': 'lu',
  'Malta': 'mt',
  'Cyprus': 'cy',
  'Albania': 'al',
  'North Macedonia': 'mk',
  'Macedonia': 'mk',
  'Montenegro': 'me',
  'Bosnia and Herzegovina': 'ba',
  'Bosnia and Herz.': 'ba',
  'Moldova': 'md',
  'Belarus': 'by',
  'Kosovo': 'xk',

  // Asia
  'Russia': 'ru',
  'China': 'cn',
  'Japan': 'jp',
  'India': 'in',
  'South Korea': 'kr',
  'Republic of Korea': 'kr',
  'North Korea': 'kp',
  'Dem. Rep. Korea': 'kp',
  'Indonesia': 'id',
  'Thailand': 'th',
  'Vietnam': 'vn',
  'Viet Nam': 'vn',
  'Philippines': 'ph',
  'Malaysia': 'my',
  'Singapore': 'sg',
  'Myanmar': 'mm',
  'Cambodia': 'kh',
  'Laos': 'la',
  'Lao PDR': 'la',
  'Bangladesh': 'bd',
  'Sri Lanka': 'lk',
  'Nepal': 'np',
  'Pakistan': 'pk',
  'Afghanistan': 'af',
  'Kazakhstan': 'kz',
  'Uzbekistan': 'uz',
  'Turkmenistan': 'tm',
  'Tajikistan': 'tj',
  'Kyrgyzstan': 'kg',
  'Mongolia': 'mn',
  'Taiwan': 'tw',

  // Middle East
  'Turkey': 'tr',
  'Saudi Arabia': 'sa',
  'United Arab Emirates': 'ae',
  'Israel': 'il',
  'Iran': 'ir',
  'Iraq': 'iq',
  'Syria': 'sy',
  'Jordan': 'jo',
  'Lebanon': 'lb',
  'Yemen': 'ye',
  'Oman': 'om',
  'Kuwait': 'kw',
  'Qatar': 'qa',
  'Bahrain': 'bh',
  'Palestine': 'ps',
  'Georgia': 'ge',
  'Armenia': 'am',
  'Azerbaijan': 'az',

  // Africa
  'South Africa': 'za',
  'Egypt': 'eg',
  'Nigeria': 'ng',
  'Kenya': 'ke',
  'Ethiopia': 'et',
  'Ghana': 'gh',
  'Tanzania': 'tz',
  'United Republic of Tanzania': 'tz',
  'Algeria': 'dz',
  'Morocco': 'ma',
  'Tunisia': 'tn',
  'Libya': 'ly',
  'Sudan': 'sd',
  'South Sudan': 'ss',
  'S. Sudan': 'ss',
  'Uganda': 'ug',
  'Mozambique': 'mz',
  'Madagascar': 'mg',
  'Angola': 'ao',
  'Cameroon': 'cm',
  'Ivory Coast': 'ci',
  "Côte d'Ivoire": 'ci',
  'Senegal': 'sn',
  'Zimbabwe': 'zw',
  'Zambia': 'zm',
  'Mali': 'ml',
  'Burkina Faso': 'bf',
  'Niger': 'ne',
  'Chad': 'td',
  'Somalia': 'so',
  'Democratic Republic of the Congo': 'cd',
  'Dem. Rep. Congo': 'cd',
  'Republic of the Congo': 'cg',
  'Congo': 'cg',
  'Gabon': 'ga',
  'Namibia': 'na',
  'Botswana': 'bw',
  'Rwanda': 'rw',
  'Burundi': 'bi',
  'Benin': 'bj',
  'Togo': 'tg',
  'Sierra Leone': 'sl',
  'Liberia': 'lr',
  'Central African Republic': 'cf',
  'Central African Rep.': 'cf',
  'Eritrea': 'er',
  'Malawi': 'mw',
  'Mauritania': 'mr',
  'Equatorial Guinea': 'gq',
  'Eq. Guinea': 'gq',
  'Djibouti': 'dj',
  'Lesotho': 'ls',
  'Eswatini': 'sz',
  'Swaziland': 'sz',
  'Guinea': 'gn',
  'Guinea-Bissau': 'gw',
  'Gambia': 'gm',
  'The Gambia': 'gm',
  'Cabo Verde': 'cv',
  'Cape Verde': 'cv',
  'Mauritius': 'mu',
  'Comoros': 'km',
  'Seychelles': 'sc',
  'W. Sahara': 'eh',
  'Western Sahara': 'eh',
  'Somaliland': 'so',

  // Oceania
  'Australia': 'au',
  'New Zealand': 'nz',
  'Papua New Guinea': 'pg',
  'Fiji': 'fj',
  'Solomon Islands': 'sb',
  'Solomon Is.': 'sb',
  'Vanuatu': 'vu',
  'New Caledonia': 'nc',
};

function formatDate(dateStr) {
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
}

// Defined at module scope to avoid recreation on every render
const STATUS_MESSAGES = [
  'ESTABLISHING SECURE LINK...',
  'SCANNING INTEL SOURCES...',
  'DECRYPTING DATA STREAM...',
  'COMPILING SIGNAL FEED...',
];

function CountryPanel({ countryName, onClose }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusIdx, setStatusIdx] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setStatusIdx(i => (i + 1) % 4);
    }, 1800);
    return () => clearInterval(interval);
  }, [loading]);

  useEffect(() => {
    if (!countryName) return;

    const controller = new AbortController();

    const extractSource = (title) => {
      const match = title?.match(/ - ([^-]+)$/);
      return match ? match[1].trim() : null;
    };

    const parseRssXml = (xmlText) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(xmlText, 'text/xml');
      const items = doc.querySelectorAll('item');
      const results = [];
      items.forEach((item, idx) => {
        const rawTitle = item.querySelector('title')?.textContent || '';
        results.push({
          id: idx,
          title: rawTitle.replace(/ - [^-]+$/, '') || 'News headline',
          source: item.querySelector('source')?.textContent || extractSource(rawTitle) || 'News',
          link: item.querySelector('link')?.textContent || '',
          pubDate: item.querySelector('pubDate')?.textContent || '',
        });
      });
      return results;
    };

    // Fetch with a hard timeout — free proxies often hang.
    // Uses a dedicated AbortController per request so the underlying fetch
    // is actually cancelled (not just the Promise) when the timeout fires.
    const fetchWithTimeout = (url, outerSignal, timeoutMs = 12000) => {
      const timeoutController = new AbortController();
      const timer = setTimeout(() => timeoutController.abort(), timeoutMs);
      const onOuterAbort = () => timeoutController.abort();
      outerSignal?.addEventListener('abort', onOuterAbort, { once: true });
      return fetch(url, { signal: timeoutController.signal, cache: 'no-store', referrerPolicy: 'no-referrer' })
        .then(r => { clearTimeout(timer); return r; })
        .catch(e => { clearTimeout(timer); throw e; })
        .finally(() => outerSignal?.removeEventListener('abort', onOuterAbort));
    };

    const fetchRssFeed = async (rssUrl) => {
      // Race ALL approaches in parallel — first success wins
      const raceResult = await Promise.any([
        // rss2json — proper JSON API, most reliable for production
        (async () => {
          const resp = await fetchWithTimeout(
            `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}&count=20`,
            controller.signal, 12000
          );
          if (!resp.ok) throw new Error('not ok');
          const data = await resp.json();
          if (data.status !== 'ok' || !data.items || data.items.length === 0) throw new Error('no items');
          return data.items.map((item, idx) => ({
            id: idx,
            title: item.title?.replace(/ - [^-]+$/, '') || 'News headline',
            source: item.author || extractSource(item.title) || 'News',
            link: item.link,
            pubDate: item.pubDate,
          }));
        })(),
        // allorigins JSON wrapper
        (async () => {
          const resp = await fetchWithTimeout(
            `https://api.allorigins.win/get?url=${encodeURIComponent(rssUrl)}`,
            controller.signal, 12000
          );
          if (!resp.ok) throw new Error('not ok');
          const json = await resp.json();
          const text = json.contents || '';
          if (!text.includes('<rss') && !text.includes('<channel')) throw new Error('not rss');
          return parseRssXml(text);
        })(),
        // corsproxy.io
        (async () => {
          const resp = await fetchWithTimeout(
            `https://corsproxy.io/?url=${encodeURIComponent(rssUrl)}`,
            controller.signal, 12000
          );
          if (!resp.ok) throw new Error('not ok');
          const text = await resp.text();
          if (!text.includes('<rss') && !text.includes('<channel')) throw new Error('not rss');
          return parseRssXml(text);
        })(),
        // codetabs
        (async () => {
          const resp = await fetchWithTimeout(
            `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(rssUrl)}`,
            controller.signal, 12000
          );
          if (!resp.ok) throw new Error('not ok');
          const text = await resp.text();
          if (!text.includes('<rss') && !text.includes('<channel')) throw new Error('not rss');
          return parseRssXml(text);
        })(),
      ]).catch(() => null);

      return (raceResult && raceResult.length > 0) ? raceResult : [];
    };

    const fetchNews = async () => {
      setLoading(true);
      setError(null);
      
      // Ensure the loading animation shows for at least 1.5s
      const minLoadTime = new Promise(r => setTimeout(r, 1500));
      
      try {
        const countryCode = COUNTRY_CODES[countryName] || null;
        let newsItems = [];
        
        // Strategy 1: Country-specific Google News RSS (localized)
        if (countryCode) {
          const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(countryName)}&hl=en&gl=${countryCode.toUpperCase()}&ceid=${countryCode.toUpperCase()}:en`;
          try {
            newsItems = await fetchRssFeed(rssUrl);
          } catch (e) {
            if (e.name === 'AbortError') return;
          }
        }
        
        // Strategy 2: General name-based search (works for ALL countries)
        if (newsItems.length < 10) {
          const generalRss = `https://news.google.com/rss/search?q=${encodeURIComponent(countryName + ' news today')}&hl=en`;
          try {
            const additional = await fetchRssFeed(generalRss);
            const existingTitles = new Set(newsItems.map(n => n.title.toLowerCase().trim()));
            const filtered = additional.filter(item => !existingTitles.has(item.title.toLowerCase().trim()));
            newsItems = [...newsItems, ...filtered];
          } catch (e) {
            if (e.name === 'AbortError') return;
          }
        }

        // Deduplicate and cap at 20
        const seen = new Set();
        newsItems = newsItems.filter(item => {
          const key = item.title.toLowerCase().trim();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        }).slice(0, 20).map((item, idx) => ({ ...item, id: idx }));
        
        setNews(newsItems);
        
        if (newsItems.length === 0) {
          setError('No recent news found for this region');
        }
      } catch (e) {
        if (e.name === 'AbortError') return;
        console.error('Failed to fetch news:', e);
        setError('Failed to fetch news data');
      } finally {
        await minLoadTime;
        setLoading(false);
      }
    };

    fetchNews();

    return () => controller.abort();
  }, [countryName]);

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
            {/* Radar sweep */}
            <div className="radar-container">
              <div className="radar-grid"></div>
              <div className="radar-sweep"></div>
              <div className="radar-ring r1"></div>
              <div className="radar-ring r2"></div>
              <div className="radar-ring r3"></div>
              <div className="reticle-h"></div>
              <div className="reticle-v"></div>
              <div className="radar-core"></div>
              <div className="radar-blip b1"></div>
              <div className="radar-blip b2"></div>
              <div className="radar-blip b3"></div>
            </div>

            {/* Data stream lines */}
            <div className="data-stream">
              <div className="stream-line"></div>
              <div className="stream-line d2"></div>
              <div className="stream-line d3"></div>
            </div>

            {/* Status readout */}
            <div className="status-readout">
              <span className="status-label">STATUS //</span>
              <span className="status-msg" key={statusIdx}>{STATUS_MESSAGES[statusIdx]}</span>
            </div>

            {/* Progress bar */}
            <div className="scan-progress">
              <div className="scan-progress-bar"></div>
            </div>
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
                href={/^https?:\/\//.test(item.link) ? item.link : '#'} 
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

export default memo(CountryPanel);
