import { Migration } from 'sutando';

export default class Product extends Migration 
{
  // =========================>
  // ## Run the migration
  // =========================>
  async up(schema: any) {
    // Drop tables if they exist (untuk safety)
    await schema.dropTableIfExists('product_prices');
    await schema.dropTableIfExists('products');

    await schema.createTable('products', (table: any) => {
      table.increments('id').primary()
      table.string('name').notNullable()
      table.decimal('purchase_price', 15, 2).notNullable() 
      table.string('photo').nullable() 
      
      table.timestamps(true, true)
    });

    // Tabel untuk multiple harga jual
    await schema.createTable('product_prices', (table: any) => {
      table.increments('id').primary()
      table.integer('product_id').unsigned().notNullable()
      table.decimal('selling_price', 15, 2).notNullable() 
      table.string('price_name').nullable() // nama harga (opsional, misal: "Retail", "Grosir", dll)
      
      table.foreign('product_id').references('id').on('products').onDelete('cascade')
      table.timestamps(true, true)
    });
  }

  // =========================>
  // ## Reverse the migrations.
  // =========================>
  async down(schema: any) {
    await schema.dropTableIfExists('product_prices');
    await schema.dropTableIfExists('products');
  }
}