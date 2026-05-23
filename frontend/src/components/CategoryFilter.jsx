export default function CategoryFilter({ categories, selected, onSelect }) {
  const getIcon = (cat) => {
    if (cat === 'Laptops') return '💻';
    if (cat === 'Phones') return '📱';
    if (cat === 'TVs') return '📺';
    if (cat === 'Fridges') return '🧊';
    if (cat === 'Microwaves') return '📦';
    return '🏷️';
  };

  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      <button
        onClick={() => onSelect('')}
        style={{
          padding: '8px 18px',
          borderRadius: 20,
          border: '2px solid #0070f3',
          background: selected === '' ? '#0070f3' : 'white',
          color: selected === '' ? 'white' : '#0070f3',
          cursor: 'pointer',
          fontWeight: 'bold',
          fontSize: '0.9rem',
          transition: 'all 0.2s'
        }}
      >
        🏠 All
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          style={{
            padding: '8px 18px',
            borderRadius: 20,
            border: '2px solid #0070f3',
            background: selected === cat ? '#0070f3' : 'white',
            color: selected === cat ? 'white' : '#0070f3',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '0.9rem',
            transition: 'all 0.2s'
          }}
        >
          {getIcon(cat)} {cat}
        </button>
      ))}
    </div>
  );
}