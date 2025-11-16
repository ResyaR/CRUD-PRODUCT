import type { ControllerContext } from "elysia"
import { db } from '@utils'
import { Product, ProductPrice } from "@models"

export class ProductController {
  // ========================================>
  // ## Display a listing of the resource.
  // ========================================>
  static async index(c: ControllerContext) {
    const products = await Product.query()
      .with('prices')
      .resolve(c);
    
    c.responseData(products.data, products.total)
  }

  // =============================================>
  // ## Show a specific resource.
  // =============================================>
  static async show(c: ControllerContext) {
    const product = await Product.query()
      .with('prices')
      .findOrNotFound(c.params.id);
    
    c.responseSuccess(product.toJSON())
  }

    // =============================================>
  // ## Store a newly created resource.
  // =============================================>
  static async store(c: ControllerContext) {
    const body = c.body as Record<string, any>;
    
    // Parse selling_prices dari JSON string jika perlu
    if (body.selling_prices !== undefined && body.selling_prices !== null) {
      if (typeof body.selling_prices === 'string') {
        try {
          const parsed = JSON.parse(body.selling_prices);
          body.selling_prices = Array.isArray(parsed) ? parsed : [];
        } catch (e) {
          console.error('Failed to parse selling_prices:', e);
          body.selling_prices = [];
        }
      }
    } else {
      body.selling_prices = [];
    }
    
    // Parse purchase_price menjadi number jika string
    if (body.purchase_price !== undefined && body.purchase_price !== null && body.purchase_price !== '') {
      if (typeof body.purchase_price === 'string') {
        const numValue = Number(body.purchase_price);
        if (!isNaN(numValue)) {
          body.purchase_price = numValue;
        }
      } else if (typeof body.purchase_price === 'number') {
        // Sudah number, tidak perlu diubah
      }
    }
    
    // Pastikan name adalah string
    if (body.name !== undefined && body.name !== null) {
      body.name = String(body.name).trim();
    }
    
    c.validation({
        name: "required",
        purchase_price: "required|numeric",
        selling_prices: "required|array",
    })

    // Validasi array selling_prices secara manual
    if (!body.selling_prices || !Array.isArray(body.selling_prices) || body.selling_prices.length === 0) {
      c.responseErrorValidation({
        "selling_prices": ["selling_prices wajib diisi dan harus array dengan minimal 1 item"]
      })
    }

    // Validasi setiap item dalam array
    const priceErrors: Record<string, string[]> = {};
    body.selling_prices.forEach((price: any, index: number) => {
      if (!price.selling_price || price.selling_price === '') {
        priceErrors[`selling_prices.${index}.selling_price`] = ["selling_price wajib diisi"];
      } else if (isNaN(Number(price.selling_price))) {
        priceErrors[`selling_prices.${index}.selling_price`] = ["selling_price harus berupa angka"];
      }
    });

    if (Object.keys(priceErrors).length > 0) {
      c.responseErrorValidation(priceErrors);
    }

    const trx = await db.beginTransaction()
    let record: any = {};

    try {
      // Handle photo upload
      let photoPath = null;
      if (body.photo && body.photo instanceof File) {
        photoPath = await c.uploadFile(body.photo, 'products');
      }

      // Create product
      record = await new Product().pump({
        name: body.name,
        purchase_price: body.purchase_price,
        photo: photoPath
      }, { trx });

      // Create multiple selling prices
      for (const priceData of body.selling_prices) {
        await new ProductPrice().pump({
          product_id: record.id,
          selling_price: priceData.selling_price,
          price_name: priceData.price_name || null
        }, { trx });
      }
    } catch (err) {
      await trx.rollback()
      c.responseError(err as Error, "Create Product")
    }

    await trx.commit()

    // Reload with relations
    const product = await Product.query()
      .with('prices')
      .find(record.id);

    c.responseSaved(product?.toJSON() || record)
  }

  // ===========================================>
  // ## Update the specified resource.
  // ===========================================>
  static async update(c: ControllerContext) {
    let record = await Product.query()
      .with('prices')
      .findOrNotFound(c.params.id);

    const body = c.body as Record<string, any>;
    
    // Parse selling_prices dari JSON string jika perlu
    if (body.selling_prices && typeof body.selling_prices === 'string') {
      try {
        body.selling_prices = JSON.parse(body.selling_prices);
      } catch (e) {
        // Jika parse gagal, tetap gunakan string
      }
    }
    
    // Parse purchase_price menjadi number jika string
    if (body.purchase_price && typeof body.purchase_price === 'string') {
      body.purchase_price = Number(body.purchase_price);
    }
    
    c.validation({
        name: "required",
        purchase_price: "required|numeric",
    })
    
    const trx = await db.beginTransaction()

    try {
      
      // Handle photo upload
      let photoPath = record.photo; // Keep existing photo by default
      const photoFile = body.photo as any;
      const isFile = photoFile instanceof File || 
                     (photoFile && typeof photoFile === 'object' && 'name' in photoFile && 'size' in photoFile);
      
      if (body.photo && isFile) {
        // Delete old photo if exists
        if (record.photo) {
          const oldPhotoPath = `storage/public${record.photo}`;
          c.deleteFile(oldPhotoPath);
        }
        
        photoPath = await c.uploadFile(photoFile, 'products');
      }

      // Update product
      record = await record.pump({
        name: body.name,
        purchase_price: body.purchase_price,
        photo: photoPath
      }, { trx });

      // Update selling prices if provided
      if (body.selling_prices && Array.isArray(body.selling_prices)) {
        // Delete existing prices
        await ProductPrice.query(trx)
          .where('product_id', record.id)
          .delete();

        // Create new prices
        for (const priceData of body.selling_prices) {
          await new ProductPrice().pump({
            product_id: record.id,
            selling_price: priceData.selling_price,
            price_name: priceData.price_name || null
          }, { trx });
        }
      }
    } catch (err) {
        await trx.rollback()
        c.responseError(err as Error, "Update Product")
    }

    await trx.commit()

    // Reload with relations
    const updatedProduct = await Product.query()
      .with('prices')
      .find(record.id);

    const responseData = updatedProduct?.toJSON() || record.toJSON();

    c.responseSaved(responseData)
  }

  // ===============================================>
  // ## Remove the specified resource.
  // ===============================================>
  static async destroy(c: ControllerContext) {
    const model = await Product.query()
      .with('prices')
      .findOrNotFound(c.params.id)
    
    try {
        // Delete photo if exists
        if (model.photo) {
          const photoPath = `storage/public${model.photo}`;
          c.deleteFile(photoPath);
        }

        // Delete product (prices will be deleted automatically due to cascade)
        await model.delete()
    } catch (err) {
        c.responseError(err as Error, "Delete Product")
    }

    c.responseSuccess(model.toJSON())
  }
}