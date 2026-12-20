import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ProductTable } from './components/ProductTable';
import { ProductForm } from './components/ProductForm';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Product, ProductFormData } from './types/product';
import { productApi } from './services/api';
import { AlertCircle, RefreshCw } from 'lucide-react';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productApi.getAll();
      setProducts(data);
    } catch (err) {
      setError('Gagal memuat data produk. Pastikan backend API berjalan di http://<IP_PUBLIK_VM>:5000');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (formData: ProductFormData) => {
    try {
      if (editingProduct) {
        await productApi.update(editingProduct.id, formData);
        setEditingProduct(null);
      } else {
        await productApi.create(formData);
      }
      await fetchProducts();
    } catch (err) {
      throw err;
    }
  };

  const handleEdit = (product: Product) => {
    if (!isAuthenticated) {
      alert('Silakan login terlebih dahulu');
      return;
    }
    setEditingProduct(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    if (!isAuthenticated) {
      alert('Silakan login terlebih dahulu');
      return;
    }

    if (!confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
      return;
    }

    try {
      await productApi.delete(id);
      await fetchProducts();
    } catch (err) {
      alert('Gagal menghapus produk. Pastikan Anda sudah login dan backend API berjalan.');
      console.error('Delete error:', err);
    }
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <ProductForm
              onSubmit={handleSubmit}
              editingProduct={editingProduct}
              onCancelEdit={handleCancelEdit}
              isAuthenticated={isAuthenticated}
            />
          </div>

          <div className="lg:col-span-2">
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-red-800">Error</h3>
                    <p className="text-sm text-red-700 mt-1">{error}</p>
                    <button
                      onClick={fetchProducts}
                      className="mt-3 inline-flex items-center space-x-2 text-sm text-red-800 hover:text-red-900 font-medium"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Coba Lagi</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {loading ? (
              <div className="bg-white rounded-lg shadow-md p-8 flex items-center justify-center">
                <div className="text-center">
                  <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
                  <p className="text-gray-600">Memuat data produk...</p>
                </div>
              </div>
            ) : (
              <ProductTable
                products={products}
                onEdit={handleEdit}
                onDelete={handleDelete}
                isAuthenticated={isAuthenticated}
              />
            )}
          </div>
        </div>

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">Catatan Backend API:</h3>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>Pastikan backend Flask API berjalan di: <code className="bg-blue-100 px-2 py-0.5 rounded">http://&lt;IP_PUBLIK_VM&gt;:5000</code></li>
            <li>Backend harus dikonfigurasi dengan Flask-CORS untuk mengatasi masalah CORS</li>
            <li>Endpoint GET <code className="bg-blue-100 px-2 py-0.5 rounded">/api/v1/produk</code> bersifat publik (tidak perlu token)</li>
            <li>Endpoint POST, PUT, DELETE memerlukan Header Authorization dengan Bearer token</li>
            <li>Token JWT akan otomatis disertakan setelah Anda melakukan login</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
