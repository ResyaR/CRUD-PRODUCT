import {
  SidebarComponent,
  SidebarContentComponent,
} from "@components";
import React, { ReactNode } from "react";

export default function ProductsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="flex">
        <SidebarComponent
          basePath="/products"
          head={
            <div className="px-4">
              <a href="/products" className="text-2xl font-extrabold italic">
                Product Management
              </a>
              <p className="text-sm -mt-1 font-semibold text-slate-400">
                CRUD Products
              </p>
            </div>
          }
          items={[
            {
              label: "Products",
              items: [
                {
                  label: "List Products",
                  path: "/",
                },
                {
                  label: "Create Product",
                  path: "/form",
                },
              ],
            },
          ]}
        />
        <SidebarContentComponent>
          <div className="p-2 lg:p-4">{children}</div>
        </SidebarContentComponent>
      </div>
    </>
  );
}

