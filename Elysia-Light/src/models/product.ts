import { Model } from '@utils/model.util'
import { ProductPrice } from './ProductPrice'

export class Product extends Model {
    // =====================>
    // ## Table name
    // =====================>
    public table = 'products'

    // =====================>
    // ## Fillable
    // =====================>
    public fillable = [
        "name",
        "purchase_price",
        "photo"
    ]

    // ====================>
    // ## Selectable
    // ====================>
    public selectable = [
        "id",
        "name",
        "purchase_price",
        "photo",
        "created_at",
        "updated_at"
    ]

    // ====================>
    // ## Searchable
    // ====================>
    public searchable = [
        "name"
    ]

    // ====================>
    // ## Relations
    // ====================>
    relationPrices() {
        return this.hasMany(ProductPrice, 'product_id')
    }
}