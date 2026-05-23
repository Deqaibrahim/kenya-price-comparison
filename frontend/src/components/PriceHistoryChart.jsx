import { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function PriceHistoryChart({ productId, productName }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:5000/api/products/${productId}/history`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          // Group by date and platform
          const grouped = {};
          data.data.forEach(item => {
            const date = new Date(item.scraped_at).toLocaleDateString();
            if (!grouped[date]) grouped[date] = { date };
            grouped[date][item.platform] = item.price;
          });
          setHistory(Object.values(grouped));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [productId]);

  if (loading) return <p>Loading price history...</p>;
  if (history.length === 0) return <p>No price history available yet.</p>;

  return (
    <div style={{
      border: '1px solid #eee',
      borderRadius: 10,
      padding: '1.2rem',
      marginTop: '1rem',
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
    }}>
      <h3 style={{ marginBottom: '1rem' }}>📈 Price History — {productName?.slice(0, 50)}...</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={history}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={(v) => `KSh ${v.toLocaleString()}`} />
          <Tooltip formatter={(value) => `KSh ${Number(value).toLocaleString()}`} />
          <Legend />
          <Line
            type="monotone"
            dataKey="Jumia Kenya"
            stroke="#0070f3"
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="Kilimall"
            stroke="#ff6b35"
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}