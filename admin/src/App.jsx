import React, { useState } from 'react';
import ProductListPage from './Pages/products/ProductListPage';
import AddProductPage from './Pages/products/AddProductPage';
import EditProductPage from './Pages/products/EditProductPage';
import './index.css';

function App() {
  const [view, setView] = useState('list');
  const [editingProductId, setEditingProductId] = useState(null);

  const handleEditProduct = (id) => {
    setEditingProductId(id);
    setView('edit');
  };

  const handleNavigate = (target) => {
    if (target === 'product-list') {
      setEditingProductId(null);
      setView('list');
    }
  };

  return (
    <div>
      {view === 'list' && (
        <ProductListPage
          onAddProduct={() => setView('add')}
          onEditProduct={handleEditProduct}
          onNavigate={handleNavigate}
        />
      )}
      {view === 'add' && (
        <AddProductPage
          onCancel={() => setView('list')}
          onNavigate={handleNavigate}
        />
      )}
      {view === 'edit' && (
        <EditProductPage
          productId={editingProductId}
          onBack={() => setView('list')}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  );
}

export default App;
