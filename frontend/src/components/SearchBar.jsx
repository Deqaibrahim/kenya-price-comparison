import { useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="🔍 Search e.g. Samsung TV, iPhone, Laptop..."
        style={{
          flex: 1,
          padding: '14px 18px',
          fontSize: '1rem',
          borderRadius: 12,
          border: '2px solid #e0e0e0',
          outline: 'none',
          transition: 'border 0.2s',
        }}
        onFocus={e => e.target.style.border = '2px solid #0070f3'}
        onBlur={e => e.target.style.border = '2px solid #e0e0e0'}
      />
      <button
        type="submit"
        style={{
          padding: '14px 28px',
          background: 'linear-gradient(135deg, #0070f3, #00c6ff)',
          color: '#fff',
          border: 'none',
          borderRadius: 12,
          fontSize: '1rem',
          fontWeight: 'bold',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,112,243,0.3)'
        }}
      >
        Search
      </button>
    </form>
  );
}