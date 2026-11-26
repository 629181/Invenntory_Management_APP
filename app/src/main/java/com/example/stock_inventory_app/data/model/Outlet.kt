package com.example.stock_inventory_app.data.model

data class Outlet(
    val id: String,
    val name: String,
    val address: String,
    val phone: String,
    val managerName: String,
    val itemStockMap: Map<String, Int> = emptyMap(), // itemId -> quantity at outlet
    val totalSalesCount: Int = 0,
    val totalRevenue: Double = 0.0,
    val totalProfit: Double = 0.0,
    val loginUsername: String? = null
)
