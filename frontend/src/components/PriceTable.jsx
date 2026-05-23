import { useEffect, useState } from 'react';
import PriceHistoryChart from './PriceHistoryChart';

function PredictionBadge({ productId, platform, price }) {
  const [prediction, setPrediction] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:5001/predict?product_id=${productId}&platform=${platform}&current_price=${price}`)
      .then(res => res.json())
      .then(data => setPrediction(data))
      .catch(() => {});
  }, [productId, platform, price]);

  if (!prediction) return null;

  const color = prediction.signal === 'drop' ? '#16a34a' : prediction.signal === 'rise' ? '#dc2626' : '#d97706';
  const icon = prediction.signal === 'drop' ? '📉' : prediction.signal === 'rise' ? '📈' : '➡️';

  return (
    <span style={{
      marginLeft: 8,
      padding: '3px 10px',
      borderRadius: 12,
      fontSize: '0.75rem',
      background: color,
      color: 'white',
      fontWeight: 'bold'
    }}>
      {icon} {prediction.message}
    </span>
  );
}

export default function PriceTable({ products }) {
  const [expandedId, setExpandedId] = useState(null);

  const getBestPrice = (prices) => {
    if (!prices) return null;
    const valid = prices.filter(p => p && p.price);
    if (valid.length === 0) return null;
    return Math.min(...valid.map(p => p.price));
  };

  return (
    <div style={{ marginBottom: '2rem' }}>
      <h2 style={{ marginBottom: '1rem', color: '#333' }}>Search Results</h2>
      {products.map((product) => {
        const bestPrice = getBestPrice(product.prices);
        const isExpanded = expandedId === product.id;
        return (
          <div key={product.id} style={{
            background: 'white',
            border: '1px solid #eee',
            borderRadius: 12,
            padding: '1.2rem',
            marginBottom: '1rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            transition: 'box-shadow 0.2s'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h3 style={{ margin: 0, fontSize: '0.95rem', color: '#222', flex: 1 }}>{product.name}</h3>
              {bestPrice && (
                <span style={{
                  background: '#f0fff4',
                  color: '#16a34a',
                  padding: '4px 12px',
                  borderRadius: 20,
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                  whiteSpace: 'nowrap'
                }}>
                  Best: KSh {Number(bestPrice).toLocaleString()}
                </span>
              )}
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  <th style={{ textAlign: 'left', padding: '10px 8px', color: '#555', fontWeight: '600', fontSize: '0.85rem' }}>Platform</th>
                  <th style={{ textAlign: 'left', padding: '10px 8px', color: '#555', fontWeight: '600', fontSize: '0.85rem' }}>Price (KSh)</th>
                  <th style={{ textAlign: 'left', padding: '10px 8px', color: '#555', fontWeight: '600', fontSize: '0.85rem' }}>Last Updated</th>
                  <th style={{ textAlign: 'left', padding: '10px 8px', color: '#555', fontWeight: '600', fontSize: '0.85rem' }}>Link</th>
                </tr>
              </thead>
              <tbody>
                {product.prices?.filter(Boolean).map((p, i) => (
                  <tr key={i} style={{
                    borderTop: '1px solid #f0f0f0',
                    background: p.price === bestPrice ? '#f0fff4' : 'white'
                  }}>
                    <td style={{ padding: '10px 8px', fontWeight: '500' }}>
                      {p.platform === 'Jumia Kenya' ? '🟠' : '🔵'} {p.platform}
                    </td>
                    <td style={{ padding: '10px 8px', fontWeight: 'bold', color: '#0070f3' }}>
                      KSh {Number(p.price).toLocaleString()}
                      <PredictionBadge
                        productId={product.id}
                        platform={p.platform}
                        price={p.price}
                      />
                    </td>
                    <td style={{ padding: '10px 8px', color: '#888', fontSize: '0.85rem' }}>
                      {new Date(p.scraped_at).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <a href={p.url} target="_blank" rel="noreferrer" style={{
                        color: '#0070f3',
                        textDecoration: 'none',
                        fontWeight: '500',
                        padding: '4px 10px',
                        border: '1px solid #0070f3',
                        borderRadius: 6,
                        fontSize: '0.85rem'
                      }}>
                        View →
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button
              onClick={() => setExpandedId(isExpanded ? null : product.id)}
              style={{
                marginTop: '0.8rem',
                padding: '6px 16px',
                background: 'transparent',
                border: '1px solid #0070f3',
                borderRadius: 8,
                color: '#0070f3',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: '500'
              }}
            >
              {isExpanded ? '▲ Hide Price History' : '▼ Show Price History'}
            </button>

            {isExpanded && (
              <PriceHistoryChart productId={product.id} productName={product.name} />
            )}
          </div>
        );
      })}
    </div>
  );
}