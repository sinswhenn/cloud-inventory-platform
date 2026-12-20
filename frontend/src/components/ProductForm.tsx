import { useState, useEffect } from 'react';
import { Plus, Save } from 'lucide-react';
import { Product, ProductFormData } from '../types/product';

interface ProductFormProps {
  onSubmit: (data: ProductFormData) => Promise<void>;
  editingProduct: Product | null;
  onCancelEdit: () => void;
  isAuthenticated: boolean;
}

export const ProductForm = ({
  onSubmit,
  editingProduct,
  onCancelEdit,
  isAuthenticated,
}: ProductFormProps) => {
  const [formData, setFormData] = useState<ProductFormData>({
    nama: '',
    stok: 0,
    harga: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        nama: editingProduct.nama,
        stok: editingProduct.stok,
        harga: editingProduct.harga,
      });
    } else {
      setFormData({
        nama: '',
        stok: 0,
        harga: 0,
      });
    }
  }, [editingProduct]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      alert('Silakan login terlebih dahulu');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      setFormData({ nama: '', stok: 0, harga: 0 });
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Gagal menyimpan produk. Pastikan Anda sudah login dan backend API berjalan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'nama' ? value : Number(value),
    }));
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-900">
          {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
        </h2>
        {!isAuthenticated && (
          <p className="text-sm text-amber-600 mt-2">
            Silakan login terlebih dahulu untuk menambah atau mengubah produk
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="nama" className="block text-sm font-medium text-gray-700 mb-1">
            Nama Produk <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="nama"
            name="nama"
            value={formData.nama}
            onChange={handleChange}
            required
            disabled={!isAuthenticated}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
            placeholder="Masukkan nama produk"
          />
        </div>

        <div>
          <label htmlFor="stok" className="block text-sm font-medium text-gray-700 mb-1">
            Stok <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            id="stok"
            name="stok"
            value={formData.stok}
            onChange={handleChange}
            required
            min="0"
            disabled={!isAuthenticated}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
            placeholder="0"
          />
        </div>

        <div>
          <label htmlFor="harga" className="block text-sm font-medium text-gray-700 mb-1">
            Harga (Rp) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            id="harga"
            name="harga"
            value={formData.harga}
            onChange={handleChange}
            required
            min="0"
            disabled={!isAuthenticated}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
            placeholder="0"
          />
        </div>

        <div className="flex space-x-3 pt-2">
          <button
            type="submit"
            disabled={!isAuthenticated || isSubmitting}
            className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {editingProduct ? (
              <>
                <Save className="w-5 h-5" />
                <span>{isSubmitting ? 'Menyimpan...' : 'Update'}</span>
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                <span>{isSubmitting ? 'Menyimpan...' : 'Simpan'}</span>
              </>
            )}
          </button>

          {editingProduct && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
