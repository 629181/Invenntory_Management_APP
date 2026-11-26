package com.example.stock_inventory_app.data.model

data class Supplier(
    val id: String,
    val name: String,
    val contactPerson: String,
    val phone: String,
    val email: String,
    val suppliedCategories: List<String> = emptyList()
)
