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
fun StockAllotmentModal(
    preSelectedItem: Item? = null,
    items: List<Item>,
    outlets: List<Outlet>,
    onDismiss: () -> Unit,
    onConfirmAllotment: (itemId: String, outletId: String, quantity: Int, notes: String) -> Unit
) {
    var selectedItem by remember { mutableStateOf(preSelectedItem ?: items.firstOrNull()) }
    var selectedOutlet by remember { mutableStateOf(outlets.firstOrNull()) }
    var quantityStr by remember { mutableStateOf("10") }
    var notes by remember { mutableStateOf("Regular Stock Allotment") }

    var itemDropdownExpanded by remember { mutableStateOf(false) }
    var outletDropdownExpanded by remember { mutableStateOf(false) }

    var errorMessage by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = "Allot Stock to Outlet",
                fontWeight = FontWeight.Bold
            )
        },
        text = {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                // Item Dropdown
                ExposedDropdownMenuBox(
                    expanded = itemDropdownExpanded,
                    onExpandedChange = { itemDropdownExpanded = !itemDropdownExpanded }
                ) {
                    OutlinedTextField(
                        value = selectedItem?.name ?: "Select Item",
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Stock Item") },
                        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = itemDropdownExpanded) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .menuAnchor()
                    )

                    ExposedDropdownMenu(
                        expanded = itemDropdownExpanded,
                        onDismissRequest = { itemDropdownExpanded = false }
                    ) {
                        items.forEach { item ->
                            DropdownMenuItem(
                                text = { Text("${item.name} (${item.currentStock} ${item.unit} in warehouse)") },
                                onClick = {
                                    selectedItem = item
                                    itemDropdownExpanded = false
                                }
                            )
                        }
                    }
                }

                // Outlet Dropdown
                ExposedDropdownMenuBox(
                    expanded = outletDropdownExpanded,
                    onExpandedChange = { outletDropdownExpanded = !outletDropdownExpanded }
                ) {
                    OutlinedTextField(
                        value = selectedOutlet?.name ?: "Select Destination Outlet",
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Destination Outlet") },
                        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = outletDropdownExpanded) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .menuAnchor()
                    )

                    ExposedDropdownMenu(
                        expanded = outletDropdownExpanded,
                        onDismissRequest = { outletDropdownExpanded = false }
                    ) {
                        outlets.forEach { outlet ->
                            DropdownMenuItem(
                                text = { Text(outlet.name) },
                                onClick = {
                                    selectedOutlet = outlet
                                    outletDropdownExpanded = false
                                }
                            )
                        }
                    }
                }

                OutlinedTextField(
                    value = quantityStr,
                    onValueChange = { quantityStr = it },
                    label = { Text("Quantity to Allot") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                OutlinedTextField(
                    value = notes,
                    onValueChange = { notes = it },
                    label = { Text("Dispatch Notes / Memo") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                selectedItem?.let { item ->
                    Text(
                        text = "Warehouse Stock Available: ${item.currentStock} ${item.unit}",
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
        },
        confirmButton = {
            Button(
                onClick = {
                    val item = selectedItem
                    val outlet = selectedOutlet
                    val qty = quantityStr.toIntOrNull()

                    if (item == null) {
                        errorMessage = "Please select an item"
                        return@Button
                    }
                    if (outlet == null) {
                        errorMessage = "Please select an outlet"
                        return@Button
                    }
                    if (qty == null || qty <= 0) {
                        errorMessage = "Please enter a valid quantity"
                        return@Button
                    }
                    if (qty > item.currentStock) {
                        errorMessage = "Quantity exceeds available warehouse stock (${item.currentStock})"
                        return@Button
                    }

                    onConfirmAllotment(item.id, outlet.id, qty, notes)
                },
                colors = ButtonDefaults.buttonColors(containerColor = TealPrimary)
            ) {
                Text("Confirm Allotment")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}
