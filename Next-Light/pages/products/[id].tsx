import { ReactNode } from "react";
import ProductsLayout from "./_layout";
import { CardComponent } from "@components";
import { useGetApi } from "@/utils";
import { useRouter } from "next/router";
import Router from "next/router";

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;

  const { loading, data } = useGetApi(
    {
      path: id ? `products/${id}` : undefined,
    },
    !id // sleep parameter
  );

  const product = data?.data;

  if (loading) {
    return (
      <CardComponent>
        <div className="text-center py-8">Loading...</div>
      </CardComponent>
    );
  }

  if (!product) {
    return (
      <CardComponent>
        <div className="text-center py-8">
          <p className="text-gray-500">Produk tidak ditemukan</p>
          <button
            onClick={() => Router.push("/products")}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Kembali ke List
          </button>
        </div>
      </CardComponent>
    );
  }

  return (
    <>
      <CardComponent>
        <div className="mb-4">
          <button
            onClick={() => Router.push("/products")}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
          >
            ← Kembali
          </button>
          <button
            onClick={() => Router.push(`/products/form?id=${id}`)}
            className="ml-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
          >
            Edit Produk
          </button>
        </div>

        <h1 className="text-2xl font-bold mb-6">{product.name}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Product Info */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Informasi Produk</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Nama Produk
                </label>
                <p className="text-lg">{product.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Harga Beli
                </label>
                <p className="text-lg font-semibold text-green-600">
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                  }).format(product.purchase_price || 0)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Tanggal Dibuat
                </label>
                <p className="text-lg">
                  {new Date(product.created_at).toLocaleString("id-ID")}
                </p>
              </div>
            </div>
          </div>

          {/* Product Photo */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Foto Produk</h2>
            {product.photo ? (
              <img
                src={(() => {
                  const apiHost = process.env.NEXT_PUBLIC_API_HOST || "http://localhost:4000";
                  const baseUrl = apiHost.replace(/\/api$/, '');
                  return `${baseUrl}/api/storage${product.photo}`;
                })()}
                alt={product.name}
                className="w-full h-64 object-cover rounded-lg border"
              />
            ) : (
              <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">Tidak ada foto</p>
              </div>
            )}
          </div>
        </div>

        {/* Selling Prices */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-4">Harga Jual</h2>
          {product.prices && product.prices.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {product.prices.map((price: any, index: number) => (
                <div
                  key={index}
                  className="p-4 bg-gray-50 rounded-lg border"
                >
                  <div className="text-2xl font-bold text-blue-600 mb-2">
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                    }).format(price.selling_price || 0)}
                  </div>
                  {price.price_name && (
                    <div className="text-sm text-gray-500">
                      {price.price_name}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">Belum ada harga jual</p>
          )}
        </div>
      </CardComponent>
    </>
  );
}

ProductDetail.getLayout = function getLayout(page: ReactNode) {
  return <ProductsLayout>{page}</ProductsLayout>;
};

