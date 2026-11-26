package com.example.stock_inventory_app.data.model

data class SaleRecord(
    val id: String,
    val outletId: String,
    val outletName: String,
    val itemId: String,
    val itemName: String,
    val quantitySold: Int,
    val costPricePerUnit: Double,
    val sellingPricePerUnit: Double,
    val timestamp: Long = System.currentTimeMillis()
) {
    val totalRevenue: Double
        get() = quantitySold * sellingPricePerUnit

    val totalCost: Double
        get() = quantitySold * costPricePerUnit

    val netProfit: Double
        get() = totalRevenue - totalCost
}
