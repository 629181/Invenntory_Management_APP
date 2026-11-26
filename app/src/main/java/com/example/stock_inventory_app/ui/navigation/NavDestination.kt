package com.example.stock_inventory_app.ui.navigation

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.Inventory2
import androidx.compose.material.icons.filled.LocalShipping
import androidx.compose.material.icons.filled.Storefront
import androidx.compose.ui.graphics.vector.ImageVector

sealed class NavDestination(
    val route: String,
    val title: String,
    val icon: ImageVector
) {
    object Dashboard : NavDestination("dashboard", "Dashboard", Icons.Default.Dashboard)
    object Inventory : NavDestination("inventory", "Inventory", Icons.Default.Inventory2)
    object Outlets : NavDestination("outlets", "Outlets", Icons.Default.Storefront)
    object Suppliers : NavDestination("suppliers", "3rd Party", Icons.Default.LocalShipping)

    companion object {
        val bottomNavItems: List<NavDestination> by lazy {
            listOf(Dashboard, Inventory, Outlets, Suppliers)
        }
    }
}
