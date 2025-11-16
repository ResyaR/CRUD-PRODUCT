import { Model } from '@utils/model.util'
import { Product } from './product'

export class ProductPrice extends Model {
    public table = 'product_prices'
    
    // =====================>
    // ## Fillable
    // =====================>
    public fillable = [
        "product_id",
        "selling_price",
        "price_name"
    ]

    // ====================>
    // ## Selectable
    // ====================>
    public selectable = [
        "id",
        "product_id",
        "selling_price",
        "price_name",
        "created_at",
        "updated_at"
    ]

    // ====================>
    // ## Relations
    // ====================>
    relationProduct() {
        return this.belongsTo(Product, 'product_id')
    }
}