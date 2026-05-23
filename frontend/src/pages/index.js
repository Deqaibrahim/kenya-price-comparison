import { useState, useEffect } from 'react';
import axios from 'axios';
import SearchBar from '../components/SearchBar';
import PriceTable from '../components/PriceTable';
import PriceChart from '../components/PriceChart';
import CategoryFilter from '../components/CategoryFilter';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentQuery, setCurrentQuery] = useState('');

  useEffect(() => {
    axios.get('http://localhost:5000/api/products/categories')
      .then(res => setCategories(res.data.data))
      .catch(err => console.error(err));
  }, []);

  const handleSearch = async (query) => {
    setCurrentQuery(query);
    setLoading(true);
    setSearched(true);
    try {
      const res = await axios.get(
        `http://localhost:5000/api/products/search?q=${query}&category=${selectedCategory}`
      );
      setProducts(res.data.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleCategorySelect = async (category) => {
    setSelectedCategory(category);
    setLoading(true);
    setSearched(true);
    try {
      const res = await axios.get(
        `http://localhost:5000/api/products/search?q=${currentQuery}&category=${category}`
      );
      const data = res.data.data;
const jumia = data.filter(p => p.prices?.some(x => x?.platform === 'Jumia Kenya'));
const kilimall = data.filter(p => p.prices?.some(x => x?.platform === 'Kilimall'));
const mixed = [];
const max = Math.max(jumia.length, kilimall.length);
for (let i = 0; i < max; i++) {
  if (jumia[i]) mixed.push(jumia[i]);
  if (kilimall[i]) mixed.push(kilimall[i]);
}
setProducts(mixed);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f4f8' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #0070f3, #00c6ff)',
        padding: '2.5rem 2rem',
        textAlign: 'center',
        color: 'white',
        boxShadow: '0 4px 12px rgba(0,112,243,0.3)'
      }}>
        <h1 style={{ fontSize: '2rem', margin: 0 }}>🛒 Kenya Price Comparison</h1>
        <p style={{ marginTop: '0.5rem', opacity: 0.9, fontSize: '1rem' }}>
          Compare prices across Jumia Kenya and Kilimall in real time
        </p>
      </div>

      {/* Main Content */}
      <main style={{ maxWidth: 960, margin: '0 auto', padding: '2rem' }}>
        <div style={{
          background: 'white',
          borderRadius: 16,
          padding: '1.5rem',
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          marginBottom: '1.5rem'
        }}>
          <SearchBar onSearch={handleSearch} />
          <CategoryFilter
            categories={categories}
            selected={selectedCategory}
            onSelect={handleCategorySelect}
          />
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: '#0070f3', fontSize: '1.1rem' }}>🔍 Searching for best prices...</p>
          </div>
        )}

        {!loading && searched && products.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            background: 'white',
            borderRadius: 16,
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
          }}>
            <p style={{ fontSize: '1.1rem', color: '#666' }}>😕 No products found. Try a different search.</p>
          </div>
        )}

        {!loading && !searched && (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            background: 'white',
            borderRadius: 16,
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
          }}>
            <p style={{ fontSize: '3rem', margin: 0 }}>🔎</p>
            <p style={{ fontSize: '1.1rem', color: '#666', marginTop: '1rem' }}>
              Search for a product or select a category to compare prices
            </p>
          </div>
        )}

        {products.length > 0 && (
          <>
            <p style={{ color: '#666', marginBottom: '1rem' }}>
              Found <strong>{products.length}</strong> products
            </p>
            <PriceTable products={products} />
            <PriceChart products={products} />
          </>
        )}
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '2rem',
        color: '#999',
        fontSize: '0.85rem'
      }}>
        Kenya Price Comparison © 2026 — Prices updated every 6 hours
      </footer>
    </div>
  );
}