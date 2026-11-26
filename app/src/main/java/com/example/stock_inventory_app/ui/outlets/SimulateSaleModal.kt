package com.example.stock_inventory_app.ui.outlets

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.example.stock_inventory_app.data.model.Item
import com.example.stock_inventory_app.data.model.Outlet
import com.example.stock_inventory_app.ui.theme.TealPrimary

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SimulateSaleModal(
    outlet: Outlet,
    allItems: List<Item>,
    onDismiss: () -> Unit,
    onRecordSale: (itemId: String, quantitySold: Int) -> Unit
) {
    val outletItems = outlet.itemStockMap.keys.mapNotNull { id -> allItems.find { it.id == id } }
    var selectedItem by remember { mutableStateOf(outletItems.firstOrNull()) }
    var quantityStr by remember { mutableStateOf("1") }
    var itemDropdownExpanded by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(text = "Simulate User App Sale (${outlet.name})", fontWeight = FontWeight.Bold)
        },
        text = {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                if (outletItems.isEmpty()) {
                    Text(
                        text = "No stock currently available at this outlet. Allot items first before recording sales.",
                        color = MaterialTheme.colorScheme.error,
                        style = MaterialTheme.typography.bodyMedium
                    )
                } else {
                    ExposedDropdownMenuBox(
                        expanded = itemDropdownExpanded,
                        onExpandedChange = { itemDropdownExpanded = !itemDropdownExpanded }
                    ) {
                        OutlinedTextField(
                            value = selectedItem?.name ?: "Select Item Sold",
                            onValueChange = {},
                            readOnly = true,
                            label = { Text("Item Sold") },
                            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = itemDropdownExpanded) },
                            modifier = Modifier
                                .fillMaxWidth()
                                .menuAnchor()
                        )

                        ExposedDropdownMenu(
                            expanded = itemDropdownExpanded,
                            onDismissRequest = { itemDropdownExpanded = false }
                        ) {
                            outletItems.forEach { item ->
                                val availableQty = outlet.itemStockMap[item.id] ?: 0
                                DropdownMenuItem(
                                    text = { Text("${item.name} ($availableQty ${item.unit} in outlet stock)") },
                                    onClick = {
                                        selectedItem = item
                                        itemDropdownExpanded = false
                                    }
                                )
                            }
                        }
                    }

                    OutlinedTextField(
                        value = quantityStr,
                        onValueChange = { quantityStr = it },
                        label = { Text("Quantity Sold") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )

                    selectedItem?.let { item ->
                        val currentOutletStock = outlet.itemStockMap[item.id] ?: 0
                        Text(
                            text = "Unit Price: ₹${item.sellingPrice} | Available in Outlet: $currentOutletStock ${item.unit}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }

                    if (errorMessage != null) {
                        Text(
                            text = errorMessage!!,
                            color = MaterialTheme.colorScheme.error,
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                }
            }
        },
        confirmButton = {
            if (outletItems.isNotEmpty()) {
                Button(
                    onClick = {
                        val item = selectedItem
                        val qty = quantityStr.toIntOrNull()
                        val currentOutletStock = item?.let { outlet.itemStockMap[it.id] } ?: 0

                        if (item == null) {
                            errorMessage = "Please select an item"
                            return@Button
                        }
                        if (qty == null || qty <= 0) {
                            errorMessage = "Please enter a valid quantity"
                            return@Button
                        }
                        if (qty > currentOutletStock) {
                            errorMessage = "Sold quantity exceeds available outlet stock ($currentOutletStock)"
                            return@Button
                        }

                        onRecordSale(item.id, qty)
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = TealPrimary)
                ) {
                    Text("Submit Sale")
                }
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}
