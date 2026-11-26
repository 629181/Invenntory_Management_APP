package com.example.stock_inventory_app.data.model

data class Item(
    val id: String,
    val name: String,
    val category: ItemCategory,
    val costPrice: Double,
    val sellingPrice: Double,
    val currentStock: Int,
    val unit: String = "Pcs",
    val supplierId: String? = null,
    val supplierName: String? = null,
    val minStockThreshold: Int = 10
) {
    val profitPerUnit: Double
        get() = sellingPrice - costPrice

    val profitMarginPercent: Double
        get() = if (sellingPrice > 0) ((sellingPrice - costPrice) / sellingPrice) * 100.0 else 0.0

    val isLowStock: Boolean
        get() = currentStock <= minStockThreshold
}
