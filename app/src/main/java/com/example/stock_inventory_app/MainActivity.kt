package com.example.stock_inventory_app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.example.stock_inventory_app.ui.navigation.MainNavigationScreen
import com.example.stock_inventory_app.ui.theme.Stock_Inventory_AppTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            Stock_Inventory_AppTheme {
                MainNavigationScreen()
            }
        }
    }
}
