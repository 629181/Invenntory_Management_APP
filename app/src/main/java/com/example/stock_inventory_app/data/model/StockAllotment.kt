package com.example.stock_inventory_app.data.model

data class StockAllotment(
    val id: String,
    val itemId: String,
    val itemName: String,
    val outletId: String,
    val outletName: String,
    val quantity: Int,
    val timestamp: Long = System.currentTimeMillis(),
    val notes: String = ""
)
