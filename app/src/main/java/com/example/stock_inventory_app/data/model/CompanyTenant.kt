package com.example.stock_inventory_app.data.model

data class CompanyTenant(
    val companyId: String,
    val companyName: String,
    val portalCode: String,
    val adminUsername: String,
    val adminEmail: String,
    val businessCategory: String,
    val authToken: String = "token_${companyId}_auth"
)
