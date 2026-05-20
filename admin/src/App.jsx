import { useState } from 'react';
import ProductListPage from './Pages/products/ProductListPage';
import AddProductPage from './Pages/products/AddProductPage';
import EditProductPage from './Pages/products/EditProductPage';
import CategoryListPage from './Pages/categories/CategoryListPage';
import AddCategoryPage from './Pages/categories/AddCategoryPage';
import EditCategoryPage from './Pages/categories/EditCategoryPage';
import './index.css';

function App() {
  const [view, setView] = useState('product-list');
  const [editingProductId, setEditingProductId] = useState(null);
  const [editingCategoryId, setEditingCategoryId] = useState(null);

  const handleEditProduct = (id) => {
    setEditingProductId(id);
    setView('product-edit');
  };

  const handleEditCategory = (id) => {
    setEditingCategoryId(id);
    setView('category-edit');
  };

  const handleNavigate = (target) => {
    if (target === 'product-list') {
      setEditingProductId(null);
      setView('product-list');
    }
    if (target === 'category-management') {
      setEditingCategoryId(null);
      setView('category-list');
    }
  };

  return (
    <div>
      {/* Product views */}
      {view === 'product-list' && (
        <ProductListPage
          onAddProduct={() => setView('product-add')}
          onEditProduct={handleEditProduct}
          onNavigate={handleNavigate}
        />
      )}
      {view === 'product-add' && (
        <AddProductPage
          onCancel={() => setView('product-list')}
          onNavigate={handleNavigate}
        />
      )}
      {view === 'product-edit' && (
        <EditProductPage
          productId={editingProductId}
          onBack={() => setView('product-list')}
          onNavigate={handleNavigate}
        />
      )}

      {/* Category views */}
      {view === 'category-list' && (
        <CategoryListPage
          onAddCategory={() => setView('category-add')}
          onEditCategory={handleEditCategory}
          onNavigate={handleNavigate}
        />
      )}
      {view === 'category-add' && (
        <AddCategoryPage
          onCancel={() => setView('category-list')}
          onNavigate={handleNavigate}
        />
      )}
      {view === 'category-edit' && (
        <EditCategoryPage
          categoryId={editingCategoryId}
          onBack={() => setView('category-list')}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  );
}

export default App;
