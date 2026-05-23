import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function PriceChart({ products }) {
  const chartData = products.slice(0, 6).map((product) => {
    const entry = { name: product.name.slice(0, 20) + '...' };
    product.prices?.filter(Boolean).forEach((p) => {
      entry[p.platform] = p.price;
    });
    return entry;
  });

  return (
    <div style={{ marginTop: '2rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>Price Comparison Chart</h2>
      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" angle={-20} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={(v) => `KSh ${v.toLocaleString()}`} />
          <Tooltip formatter={(value) => `KSh ${Number(value).toLocaleString()}`} />
          <Legend />
          <Bar dataKey="Jumia Kenya" fill="#ff6b35" />
          <Bar dataKey="Kilimall" fill="#0070f3" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}