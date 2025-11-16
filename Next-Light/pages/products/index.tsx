import { ReactNode } from "react";
import ProductsLayout from "./_layout";
import { TableSupervisionComponent } from "@components";
import { faEdit } from "@fortawesome/free-solid-svg-icons";
import Router from "next/router";

export default function Products() {
  return (
    <>
      <div>
        <TableSupervisionComponent
          title="Products Management"
          fetchControl={{
            path: "products",
          }}
          onCreate={() => Router.push("/products/form")}
          columnControl={[
            {
              selector: "name",
              label: "Nama Produk",
              sortable: true,
              width: "250px",
            },
            {
              selector: "purchase_price",
              label: "Harga Beli",
              sortable: true,
              width: "150px",
              item: (row: any) => {
                return new Intl.NumberFormat("id-ID", {
                  style: "currency",
                  currency: "IDR",
                }).format(row.purchase_price || 0);
              },
            },
            {
              selector: "prices",
              label: "Harga Jual",
              width: "200px",
              item: (row: any) => {
                if (!row.prices || row.prices.length === 0) {
                  return <span className="text-gray-400">-</span>;
                }
                return (
                  <div className="flex flex-col gap-1">
                    {row.prices.map((price: any, idx: number) => (
                      <div key={idx} className="text-sm">
                        <span className="font-semibold">
                          {new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                          }).format(price.selling_price || 0)}
                        </span>
                        {price.price_name && (
                          <span className="text-gray-500 ml-2">
                            ({price.price_name})
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                );
              },
            },
            {
              selector: "photo",
              label: "Foto",
              width: "100px",
              item: (row: any) => {
                if (!row.photo) {
                  return <span className="text-gray-400">-</span>;
                }
                // Get base URL without /api suffix
                const apiHost = process.env.NEXT_PUBLIC_API_HOST || "http://localhost:4000";
                const baseUrl = apiHost.replace(/\/api$/, '');
                const photoUrl = `${baseUrl}/api/storage${row.photo}`;
                return (
                  <img
                    src={photoUrl}
                    alt={row.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                );
              },
            },
            {
              selector: "created_at",
              label: "Tanggal Dibuat",
              sortable: true,
              width: "150px",
              item: (row: any) => {
                if (!row.created_at) return "-";
                return new Date(row.created_at).toLocaleDateString("id-ID");
              },
            },
          ]}
          actionControl={[
            {
              label: "Ubah",
              button: {
                onClick: (row: any) => {
                  if (row.id) {
                    Router.push(`/products/form?id=${row.id}`);
                  }
                },
                icon: faEdit,
                variant: "outline",
                paint: "warning",
                size: "xs",
              },
            },
            "delete",
            {
              label: "Detail",
              button: {
                onClick: (row: any) => Router.push(`/products/${row.id}`),
              },
            },
          ]}
        />
      </div>
    </>
  );
}

Products.getLayout = function getLayout(page: ReactNode) {
  return <ProductsLayout>{page}</ProductsLayout>;
};

