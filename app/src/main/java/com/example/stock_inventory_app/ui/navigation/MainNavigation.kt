package com.example.stock_inventory_app.ui.navigation

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Business
import androidx.compose.material.icons.filled.Logout
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.stock_inventory_app.data.model.Item
import com.example.stock_inventory_app.ui.auth.LoginScreen
import com.example.stock_inventory_app.ui.dashboard.DashboardScreen
import com.example.stock_inventory_app.ui.inventory.InventoryScreen
import com.example.stock_inventory_app.ui.outlets.OutletsScreen
import com.example.stock_inventory_app.ui.suppliers.SuppliersScreen
import com.example.stock_inventory_app.ui.theme.TealPrimary
import com.example.stock_inventory_app.ui.theme.TealPrimaryContainer
import com.example.stock_inventory_app.ui.viewmodel.InventoryViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainNavigationScreen(
    viewModel: InventoryViewModel = viewModel()
) {
    val activeCompany by viewModel.activeCompany.collectAsState()
    val syncError by viewModel.syncError.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(syncError) {
        syncError?.let {
            snackbarHostState.showSnackbar(it)
            viewModel.clearSyncError()
        }
    }

    var currentDestination by remember { mutableStateOf<NavDestination>(NavDestination.Dashboard) }
    var itemToAllotFromDashboard by remember { mutableStateOf<Item?>(null) }

    if (activeCompany == null) {
        LoginScreen(
            viewModel = viewModel,
            onLoginSuccess = { currentDestination = NavDestination.Dashboard }
        )
    } else {
        Scaffold(
            snackbarHost = { SnackbarHost(snackbarHostState) },
            topBar = {
                TopAppBar(
                    title = {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                modifier = Modifier
                                    .size(36.dp)
                                    .clip(CircleShape)
                                    .background(TealPrimaryContainer),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Business,
                                    contentDescription = "Company Portal",
                                    tint = TealPrimary,
                                    modifier = Modifier.size(20.dp)
                                )
                            }

                            Spacer(modifier = Modifier.width(10.dp))

                            Column {
                                Text(
                                    text = activeCompany!!.companyName,
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = "Company ID: ${activeCompany!!.portalCode}",
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    },
                    actions = {
                        IconButton(onClick = { viewModel.logoutAdmin() }) {
                            Icon(
                                imageVector = Icons.Default.Logout,
                                contentDescription = "Log Out",
                                tint = MaterialTheme.colorScheme.error
                            )
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.surface)
                )
            },
            bottomBar = {
                NavigationBar(
                    containerColor = MaterialTheme.colorScheme.surface,
                    tonalElevation = 8.dp
                ) {
                    NavDestination.bottomNavItems.forEach { destination ->
                        val isSelected = currentDestination.route == destination.route
                        NavigationBarItem(
                            selected = isSelected,
                            onClick = {
                                currentDestination = destination
                                itemToAllotFromDashboard = null
                            },
                            icon = {
                                Icon(
                                    imageVector = destination.icon,
                                    contentDescription = destination.title
                                )
                            },
                            label = {
                                Text(
                                    text = destination.title,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                                )
                            },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = TealPrimary,
                                selectedTextColor = TealPrimary,
                                indicatorColor = TealPrimaryContainer
                            )
                        )
                    }
                }
            }
        ) { innerPadding ->
            when (currentDestination) {
                NavDestination.Dashboard -> {
                    DashboardScreen(
                        viewModel = viewModel,
                        onNavigateToInventory = { currentDestination = NavDestination.Inventory },
                        onNavigateToOutlets = { currentDestination = NavDestination.Outlets },
                        onNavigateToSuppliers = { currentDestination = NavDestination.Suppliers },
                        onOpenAllotDialog = { item ->
                            itemToAllotFromDashboard = item
                            currentDestination = NavDestination.Outlets
                        },
                        modifier = Modifier.padding(innerPadding)
                    )
                }

                NavDestination.Inventory -> {
                    InventoryScreen(
                        viewModel = viewModel,
                        onOpenAllotModal = { item ->
                            itemToAllotFromDashboard = item
                            currentDestination = NavDestination.Outlets
                        },
                        modifier = Modifier.padding(innerPadding)
                    )
                }

                NavDestination.Outlets -> {
                    OutletsScreen(
                        viewModel = viewModel,
                        preSelectedItemForAllotment = itemToAllotFromDashboard,
                        modifier = Modifier.padding(innerPadding)
                    )
                }

                NavDestination.Suppliers -> {
                    SuppliersScreen(
                        viewModel = viewModel,
                        modifier = Modifier.padding(innerPadding)
                    )
                }
            }
        }
    }
}
