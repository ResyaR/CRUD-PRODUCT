import { ReactNode, useEffect, useState, useCallback } from "react";
import ProductsLayout from "./_layout";
import { CardComponent, FormSupervisionComponent } from "@components";
import Router from "next/router";
import { useRouter } from "next/router";
import { useGetApi } from "@/utils";

export default function ProductForm() {
  const router = useRouter();
  const [sellingPrices, setSellingPrices] = useState<
    Array<{ id: string; selling_price: string; price_name: string }>
  >([{ id: `price-${Date.now()}-${Math.random()}`, selling_price: "", price_name: "" }]);
  const [productId, setProductId] = useState<string | null>(null);

  // Get product ID from query
  useEffect(() => {
    if (router.isReady) {
      const id = router.query.id as string;
      if (id && id !== "undefined") {
        setProductId(id);
      }
    }
  }, [router.isReady, router.query.id]);

  // Fetch product data if editing
  const { data: productData } = useGetApi(
    {
      path: productId ? `products/${productId}` : undefined,
    },
    !productId // sleep parameter
  );

  // Load product data when editing
  useEffect(() => {
    if (productData?.data && productId) {
      // Load selling prices
      if (productData.data.prices && productData.data.prices.length > 0) {
        setSellingPrices(
          productData.data.prices.map((p: any) => ({
            id: `price-${Date.now()}-${Math.random()}-${p.id || Math.random()}`,
            selling_price: String(p.selling_price || ""),
            price_name: p.price_name || "",
          }))
        );
      } else {
        // If no prices, set default empty price
        setSellingPrices([{ id: `price-${Date.now()}-${Math.random()}`, selling_price: "", price_name: "" }]);
      }
    } else if (!productId) {
      // Reset to default when creating new product
      setSellingPrices([{ id: `price-${Date.now()}-${Math.random()}`, selling_price: "", price_name: "" }]);
    }
  }, [productData, productId]);

  const addSellingPrice = () => {
    setSellingPrices([
      ...sellingPrices,
      { id: `price-${Date.now()}-${Math.random()}`, selling_price: "", price_name: "" },
    ]);
  };

  const removeSellingPrice = (index: number) => {
    if (sellingPrices.length > 1) {
      setSellingPrices(sellingPrices.filter((_, i) => i !== index));
    }
  };

  const updateSellingPrice = useCallback((
    index: number,
    field: "selling_price" | "price_name",
    value: string
  ) => {
    setSellingPrices((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  }, []);

  return (
    <>
      <CardComponent>
        <FormSupervisionComponent
          title={productId ? "Edit Produk" : "Tambah Produk Baru"}
          defaultValue={
            productData?.data
              ? {
                  name: productData.data.name || "",
                  purchase_price: productData.data.purchase_price || "",
                }
              : null
          }
          forms={[
            {
              col: "12",
              construction: {
                label: "Nama Produk",
                placeholder: "Masukkan nama produk...",
                name: "name",
                type: "text",
              },
            },
            {
              col: "12 lg:6",
              construction: {
                label: "Harga Beli",
                placeholder: "Masukkan harga beli...",
                name: "purchase_price",
                type: "number",
              },
            },
            {
              col: "12 lg:6",
              construction: {
                label: "Foto Produk",
                placeholder: "Pilih foto produk...",
                name: "photo",
                type: "file",
                accept: "image/*",
              },
            },
          ]}
          submitControl={{
            path: productId ? `products/${productId}` : "products",
            method: productId ? "PUT" : "POST",
          }}
          payload={(formValues: Record<string, any>) => {
            const formData = new FormData();

            // Add basic fields from form
            Object.keys(formValues).forEach((key) => {
              if (key !== "selling_prices") {
                const value = formValues[key];
                if (value instanceof File) {
                  // Only append file if it's actually a File object
                  formData.append(key, value);
                } else if (key !== "photo" && value !== undefined && value !== null) {
                  // For non-file fields, convert to string
                  // Skip photo field if it's not a File (don't send empty string for photo)
                  formData.append(key, String(value));
                }
                // If photo is not a File, don't append it (backend will keep existing photo)
              }
            });

            // Add selling prices as JSON array
            const pricesArray = sellingPrices
              .filter((p) => p.selling_price && p.selling_price.trim() !== "")
              .map((p) => ({
                selling_price: parseFloat(p.selling_price) || 0,
                price_name: p.price_name || null,
              }));

            formData.append("selling_prices", JSON.stringify(pricesArray));

            return formData;
          }}
          confirmation
          onSuccess={() => {
            Router.push("/products");
          }}
        />

        {/* Selling Prices Section */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg" onKeyDown={(e) => {
          if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "BUTTON") {
            e.preventDefault();
            e.stopPropagation();
          }
        }}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Harga Jual</h3>
            <button
              type="button"
              onClick={addSellingPrice}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
            >
              + Tambah Harga
            </button>
          </div>

          <div className="space-y-4">
            {sellingPrices.map((price, index) => (
              <div
                key={price.id}
                className="flex gap-4 items-end p-4 bg-white rounded border"
              >
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">
                    Harga Jual {index + 1}
                  </label>
                  <input
                    type="number"
                    value={price.selling_price}
                    onChange={(e) => {
                      e.stopPropagation();
                      updateSellingPrice(index, "selling_price", e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.stopPropagation();
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                    onFocus={(e) => e.stopPropagation()}
                    autoFocus={false}
                    placeholder="Masukkan harga jual..."
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">
                    Nama Harga (Opsional)
                  </label>
                  <input
                    type="text"
                    value={price.price_name}
                    onChange={(e) => {
                      e.stopPropagation();
                      updateSellingPrice(index, "price_name", e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.stopPropagation();
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                    onFocus={(e) => e.stopPropagation()}
                    autoFocus={false}
                    placeholder="Contoh: Retail, Grosir, Member..."
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {sellingPrices.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSellingPrice(index)}
                    className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                  >
                    Hapus
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </CardComponent>
    </>
  );
}

ProductForm.getLayout = function getLayout(page: ReactNode) {
  return <ProductsLayout>{page}</ProductsLayout>;
};

