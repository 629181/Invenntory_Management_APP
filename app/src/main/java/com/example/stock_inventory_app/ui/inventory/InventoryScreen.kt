package com.example.stock_inventory_app.ui.inventory

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Send
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.stock_inventory_app.data.model.Item
import com.example.stock_inventory_app.data.model.ItemCategory
import com.example.stock_inventory_app.ui.theme.ProfitGreen
import com.example.stock_inventory_app.ui.theme.TealPrimary
import com.example.stock_inventory_app.ui.theme.TealPrimaryContainer
import com.example.stock_inventory_app.ui.theme.WarningAmber
import com.example.stock_inventory_app.ui.theme.WarningAmberContainer
import com.example.stock_inventory_app.ui.viewmodel.InventoryViewModel
import java.text.NumberFormat
import java.util.Locale

@Composable
fun InventoryScreen(
    viewModel: InventoryViewModel,
    onOpenAllotModal: (Item) -> Unit,
    modifier: Modifier = Modifier
) {
    val itemsList by viewModel.items.collectAsState()
    val suppliersList by viewModel.suppliers.collectAsState()
    val searchQuery by viewModel.searchQuery.collectAsState()
    val selectedCategoryFilter by viewModel.selectedCategoryFilter.collectAsState()

    var showAddDialog by remember { mutableStateOf(false) }
    var itemToEdit by remember { mutableStateOf<Item?>(null) }
    var itemToDelete by remember { mutableStateOf<Item?>(null) }
    var itemToAdjustStock by remember { mutableStateOf<Item?>(null) }

    val filteredItems = itemsList.filter { item ->
        val matchesSearch = item.name.contains(searchQuery, ignoreCase = true) ||
                (item.supplierName?.contains(searchQuery, ignoreCase = true) == true)
        val matchesCategory = selectedCategoryFilter == null || item.category == selectedCategoryFilter
        matchesSearch && matchesCategory
    }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(
                onClick = { showAddDialog = true },
                containerColor = TealPrimary,
                contentColor = Color.White
            ) {
                Icon(imageVector = Icons.Default.Add, contentDescription = "Add Item")
            }
        }
    ) { innerPadding ->
        Column(
            modifier = modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(MaterialTheme.colorScheme.background)
        ) {
            // Header & Action Row
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = "Inventory & Stock Management",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = "Add, remove, restock and allot central inventory items",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                Spacer(modifier = Modifier.height(12.dp))

                // Prominent Top Action Buttons
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { showAddDialog = true },
                        colors = ButtonDefaults.buttonColors(containerColor = TealPrimary),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(imageVector = Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("+ Add New Item", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }

                    Button(
                        onClick = {
                            if (filteredItems.isNotEmpty()) {
                                onOpenAllotModal(filteredItems.first())
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.secondary),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(imageVector = Icons.Default.Send, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Allot to Outlet", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { viewModel.setSearchQuery(it) },
                    placeholder = { Text("Search items or suppliers...") },
                    leadingIcon = { Icon(imageVector = Icons.Default.Search, contentDescription = "Search") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )
            }

            // Category Filter Tabs
            val selectedTabIndex = when (selectedCategoryFilter) {
                null -> 0
                ItemCategory.IN_HOUSE -> 1
                ItemCategory.THIRD_PARTY -> 2
            }

            TabRow(selectedTabIndex = selectedTabIndex) {
                Tab(
                    selected = selectedTabIndex == 0,
                    onClick = { viewModel.setCategoryFilter(null) },
                    text = { Text("All (${itemsList.size})") }
                )
                Tab(
                    selected = selectedTabIndex == 1,
                    onClick = { viewModel.setCategoryFilter(ItemCategory.IN_HOUSE) },
                    text = { Text("In-House") }
                )
                Tab(
                    selected = selectedTabIndex == 2,
                    onClick = { viewModel.setCategoryFilter(ItemCategory.THIRD_PARTY) },
                    text = { Text("3rd Party") }
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            // Items List
            if (filteredItems.isEmpty()) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(32.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "No stock items found in inventory.",
                        style = MaterialTheme.typography.bodyLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            } else {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = 16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    item { Spacer(modifier = Modifier.height(4.dp)) }

                    items(filteredItems) { item ->
                        ItemCard(
                            item = item,
                            onAllot = { onOpenAllotModal(item) },
                            onAdjustStock = { itemToAdjustStock = item },
                            onEdit = { itemToEdit = item },
                            onDelete = { itemToDelete = item }
                        )
                    }

                    item { Spacer(modifier = Modifier.height(80.dp)) }
                }
            }
        }
    }

    // Add New Item Modal
    if (showAddDialog) {
        AddEditItemModal(
            itemToEdit = null,
            suppliers = suppliersList,
            onDismiss = { showAddDialog = false },
            onSaveItem = { name, category, costPrice, sellingPrice, stock, unit, supplierId, threshold ->
                viewModel.addItem(
                    name = name,
                    category = category,
                    costPrice = costPrice,
                    sellingPrice = sellingPrice,
                    currentStock = stock,
                    unit = unit,
                    supplierId = supplierId,
                    minStockThreshold = threshold
                )
                showAddDialog = false
            }
        )
    }

    // Edit Item Modal
    if (itemToEdit != null) {
        AddEditItemModal(
            itemToEdit = itemToEdit,
            suppliers = suppliersList,
            onDismiss = { itemToEdit = null },
            onSaveItem = { name, category, costPrice, sellingPrice, stock, unit, supplierId, threshold ->
                viewModel.updateItem(
                    itemToEdit!!.copy(
                        name = name,
                        category = category,
                        costPrice = costPrice,
                        sellingPrice = sellingPrice,
                        currentStock = stock,
                        unit = unit,
                        supplierId = supplierId,
                        minStockThreshold = threshold
                    )
                )
                itemToEdit = null
            }
        )
    }

    // Delete Confirmation Modal
    if (itemToDelete != null) {
        AlertDialog(
            onDismissRequest = { itemToDelete = null },
            title = { Text("Remove Item from Inventory", fontWeight = FontWeight.Bold) },
            text = {
                Text("Are you sure you want to permanently delete '${itemToDelete!!.name}' from central stock inventory?")
            },
            confirmButton = {
                Button(
                    onClick = {
                        viewModel.deleteItem(itemToDelete!!.id)
                        itemToDelete = null
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)
                ) {
                    Text("Confirm Remove")
                }
            },
            dismissButton = {
                TextButton(onClick = { itemToDelete = null }) {
                    Text("Cancel")
                }
            }
        )
    }

    // Quick Add/Remove Stock Modal
    if (itemToAdjustStock != null) {
        AdjustStockModal(
            item = itemToAdjustStock!!,
            onDismiss = { itemToAdjustStock = null },
            onConfirmAdjust = { newStockCount ->
                viewModel.updateItem(itemToAdjustStock!!.copy(currentStock = newStockCount))
                itemToAdjustStock = null
            }
        )
    }
}

@Composable
fun ItemCard(
    item: Item,
    onAllot: () -> Unit,
    onAdjustStock: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit
) {
    val currencyFormat = NumberFormat.getCurrencyInstance(Locale("en", "IN"))

    ElevatedCard(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.elevatedCardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            // Header Row: Item Name & Source Tag
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = item.name,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = "Supplier: ${item.supplierName ?: "In-House Bakery"}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                Text(
                    text = if (item.category == ItemCategory.IN_HOUSE) "In-House" else "3rd Party",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = TealPrimary,
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .background(TealPrimaryContainer)
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            // Pricing & Profit Metrics
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(10.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f))
                    .padding(10.dp),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(text = "Cost Price", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(text = currencyFormat.format(item.costPrice), fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                }

                Column {
                    Text(text = "Selling Price", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(text = currencyFormat.format(item.sellingPrice), fontSize = 13.sp, fontWeight = FontWeight.Bold)
                }

                Column(horizontalAlignment = Alignment.End) {
                    Text(text = "Profit Margin", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(
                        text = "+${currencyFormat.format(item.profitPerUnit)} (${String.format("%.1f", item.profitMarginPercent)}%)",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = ProfitGreen
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            // Stock Level & Quick Adjust + Actions
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "Central Stock: ",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "${item.currentStock} ${item.unit}",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (item.isLowStock) WarningAmber else MaterialTheme.colorScheme.onSurface
                        )

                        if (item.isLowStock) {
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "LOW",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = WarningAmber,
                                modifier = Modifier
                                    .clip(RoundedCornerShape(4.dp))
                                    .background(WarningAmberContainer)
                                    .padding(horizontal = 4.dp, vertical = 2.dp)
                            )
                        }
                    }

                    OutlinedButton(
                        onClick = onAdjustStock,
                        shape = RoundedCornerShape(6.dp),
                        modifier = Modifier
                            .height(28.dp)
                            .padding(top = 2.dp)
                    ) {
                        Text("Add / Remove Stock", fontSize = 10.sp, fontWeight = FontWeight.Bold)
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Button(
                        onClick = onAllot,
                        shape = RoundedCornerShape(8.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = TealPrimary),
                        modifier = Modifier.height(34.dp)
                    ) {
                        Icon(imageVector = Icons.Default.Send, contentDescription = "Allot", modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Allot", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }

                    IconButton(onClick = onEdit, modifier = Modifier.size(34.dp)) {
                        Icon(imageVector = Icons.Default.Edit, contentDescription = "Edit", tint = TealPrimary)
                    }

                    IconButton(onClick = onDelete, modifier = Modifier.size(34.dp)) {
                        Icon(imageVector = Icons.Default.Delete, contentDescription = "Remove", tint = MaterialTheme.colorScheme.error)
                    }
                }
            }
        }
    }
}

@Composable
fun AdjustStockModal(
    item: Item,
    onDismiss: () -> Unit,
    onConfirmAdjust: (newStock: Int) -> Unit
) {
    var stockChangeStr by remember { mutableStateOf("10") }
    var isAdd by remember { mutableStateOf(true) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(text = "Adjust Stock Count: ${item.name}", fontWeight = FontWeight.Bold)
        },
        text = {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    text = "Current Stock: ${item.currentStock} ${item.unit}",
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.SemiBold
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Button(
                        onClick = { isAdd = true },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (isAdd) TealPrimary else MaterialTheme.colorScheme.surfaceVariant
                        ),
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(imageVector = Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Add Stock (+)")
                    }

                    Button(
                        onClick = { isAdd = false },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (!isAdd) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.surfaceVariant
                        ),
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(imageVector = Icons.Default.Remove, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Remove (-)")
                    }
                }

                OutlinedTextField(
                    value = stockChangeStr,
                    onValueChange = { stockChangeStr = it },
                    label = { Text("Quantity to ${if (isAdd) "Add" else "Deduct"}") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                if (errorMessage != null) {
                    Text(
                        text = errorMessage!!,
                        color = MaterialTheme.colorScheme.error,
                        style = MaterialTheme.typography.bodySmall
                    )
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val change = stockChangeStr.toIntOrNull()
                    if (change == null || change <= 0) {
                        errorMessage = "Please enter a valid positive quantity"
                        return@Button
                    }
                    if (!isAdd && change > item.currentStock) {
                        errorMessage = "Cannot remove more than the available stock (${item.currentStock} ${item.unit})"
                        return@Button
                    }

                    val newStock = if (isAdd) {
                        val adjustedStock = item.currentStock.toLong() + change
                        if (adjustedStock > Int.MAX_VALUE) {
                            errorMessage = "Stock quantity is too large"
                            return@Button
                        }
                        adjustedStock.toInt()
                    } else {
                        item.currentStock - change
                    }

                    onConfirmAdjust(newStock)
                },
                colors = ButtonDefaults.buttonColors(containerColor = TealPrimary)
            ) {
                Text("Confirm Stock Adjustment")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}
