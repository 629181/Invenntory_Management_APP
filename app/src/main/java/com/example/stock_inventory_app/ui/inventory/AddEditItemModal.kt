package com.example.stock_inventory_app.ui.inventory

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.example.stock_inventory_app.data.model.Item
import com.example.stock_inventory_app.data.model.ItemCategory
import com.example.stock_inventory_app.data.model.Supplier
import com.example.stock_inventory_app.ui.theme.TealPrimary

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AddEditItemModal(
    itemToEdit: Item? = null,
    suppliers: List<Supplier>,
    onDismiss: () -> Unit,
    onSaveItem: (
        name: String,
        category: ItemCategory,
        costPrice: Double,
        sellingPrice: Double,
        stock: Int,
        unit: String,
        supplierId: String?,
        threshold: Int
    ) -> Unit
) {
    var name by remember { mutableStateOf(itemToEdit?.name ?: "") }
    var category by remember { mutableStateOf(itemToEdit?.category ?: ItemCategory.IN_HOUSE) }
    var costPriceStr by remember { mutableStateOf(itemToEdit?.costPrice?.toString() ?: "") }
    var sellingPriceStr by remember { mutableStateOf(itemToEdit?.sellingPrice?.toString() ?: "") }
    var stockStr by remember { mutableStateOf(itemToEdit?.currentStock?.toString() ?: "") }
    var unit by remember { mutableStateOf(itemToEdit?.unit ?: "Pcs") }
    var thresholdStr by remember { mutableStateOf(itemToEdit?.minStockThreshold?.toString() ?: "10") }

    var selectedSupplier by remember {
        mutableStateOf(suppliers.find { it.id == itemToEdit?.supplierId })
    }
    var supplierDropdownExpanded by remember { mutableStateOf(false) }

    var errorMessage by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = if (itemToEdit == null) "Add New Stock Item" else "Edit Item Details",
                fontWeight = FontWeight.Bold
            )
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text("Item Name") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                Text(
                    text = "Item Source / Category",
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.SemiBold
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f)
                    ) {
                        RadioButton(
                            selected = category == ItemCategory.IN_HOUSE,
                            onClick = {
                                category = ItemCategory.IN_HOUSE
                                selectedSupplier = null
                            }
                        )
                        Text("In-House")
                    }

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f)
                    ) {
                        RadioButton(
                            selected = category == ItemCategory.THIRD_PARTY,
                            onClick = { category = ItemCategory.THIRD_PARTY }
                        )
                        Text("3rd Party Vendor")
                    }
                }

                if (category == ItemCategory.THIRD_PARTY) {
                    ExposedDropdownMenuBox(
                        expanded = supplierDropdownExpanded,
                        onExpandedChange = { supplierDropdownExpanded = !supplierDropdownExpanded }
                    ) {
                        OutlinedTextField(
                            value = selectedSupplier?.name ?: "Select Supplier (Pepsi/Mother Dairy)",
                            onValueChange = {},
                            readOnly = true,
                            label = { Text("Supplier Company") },
                            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = supplierDropdownExpanded) },
                            modifier = Modifier
                                .fillMaxWidth()
                                .menuAnchor()
                        )

                        ExposedDropdownMenu(
                            expanded = supplierDropdownExpanded,
                            onDismissRequest = { supplierDropdownExpanded = false }
                        ) {
                            suppliers.forEach { supplier ->
                                DropdownMenuItem(
                                    text = { Text(supplier.name) },
                                    onClick = {
                                        selectedSupplier = supplier
                                        supplierDropdownExpanded = false
                                    }
                                )
                            }
                        }
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = costPriceStr,
                        onValueChange = { costPriceStr = it },
                        label = { Text("Cost Price (₹)") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )

                    OutlinedTextField(
                        value = sellingPriceStr,
                        onValueChange = { sellingPriceStr = it },
                        label = { Text("Selling Price (₹)") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = stockStr,
                        onValueChange = { stockStr = it },
                        label = { Text("Current Stock") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )

                    OutlinedTextField(
                        value = unit,
                        onValueChange = { unit = it },
                        label = { Text("Unit (e.g. Pcs/Kg)") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }

                OutlinedTextField(
                    value = thresholdStr,
                    onValueChange = { thresholdStr = it },
                    label = { Text("Low Stock Alert Threshold") },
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
                    val cost = costPriceStr.toDoubleOrNull()
                    val selling = sellingPriceStr.toDoubleOrNull()
                    val stock = stockStr.toIntOrNull()
                    val threshold = thresholdStr.toIntOrNull()

                    if (name.isBlank()) {
                        errorMessage = "Please enter item name"
                        return@Button
                    }
                    if (cost == null || selling == null || !cost.isFinite() || !selling.isFinite()) {
                        errorMessage = "Please enter valid numeric prices"
                        return@Button
                    }
                    if (cost < 0 || selling < 0) {
                        errorMessage = "Prices cannot be negative"
                        return@Button
                    }
                    if (stock == null || stock < 0) {
                        errorMessage = "Please enter a valid non-negative stock quantity"
                        return@Button
                    }
                    if (threshold == null || threshold < 0) {
                        errorMessage = "Please enter a valid non-negative stock threshold"
                        return@Button
                    }

                    onSaveItem(
                        name,
                        category,
                        cost,
                        selling,
                        stock,
                        unit.ifBlank { "Pcs" },
                        if (category == ItemCategory.THIRD_PARTY) selectedSupplier?.id else null,
                        threshold
                    )
                },
                colors = ButtonDefaults.buttonColors(containerColor = TealPrimary)
            ) {
                Text(if (itemToEdit == null) "Add Item" else "Save Changes")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}
