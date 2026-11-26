package com.example.stock_inventory_app.ui.suppliers

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.rememberScrollState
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
import com.example.stock_inventory_app.data.model.Outlet
import com.example.stock_inventory_app.data.model.Supplier
import com.example.stock_inventory_app.ui.theme.TealPrimary

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProcureSupplierItemModal(
    preSelectedSupplier: Supplier? = null,
    suppliers: List<Supplier>,
    outlets: List<Outlet>,
    onDismiss: () -> Unit,
    onConfirmProcurement: (
        supplierId: String,
        itemName: String,
        categoryName: String,
        costPrice: Double,
        sellingPrice: Double,
        quantity: Int,
        unit: String,
        allotToOutletId: String?
    ) -> Unit
) {
    var selectedSupplier by remember { mutableStateOf(preSelectedSupplier ?: suppliers.firstOrNull()) }
    var itemName by remember { mutableStateOf("") }
    var categoryName by remember { mutableStateOf("Beverages / Dairy") }
    var costPriceStr by remember { mutableStateOf("25") }
    var sellingPriceStr by remember { mutableStateOf("40") }
    var quantityStr by remember { mutableStateOf("50") }
    var unit by remember { mutableStateOf("Bottles") }

    var dispatchOption by remember { mutableStateOf("WAREHOUSE") } // "WAREHOUSE" or "OUTLET"
    var selectedOutlet by remember { mutableStateOf(outlets.firstOrNull()) }

    var supplierDropdownExpanded by remember { mutableStateOf(false) }
    var outletDropdownExpanded by remember { mutableStateOf(false) }

    var errorMessage by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(text = "Procure 3rd Party Vendor Goods", fontWeight = FontWeight.Bold)
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                // Supplier Dropdown
                ExposedDropdownMenuBox(
                    expanded = supplierDropdownExpanded,
                    onExpandedChange = { supplierDropdownExpanded = !supplierDropdownExpanded }
                ) {
                    OutlinedTextField(
                        value = selectedSupplier?.name ?: "Select Vendor (Pepsi/Mother Dairy)",
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Vendor / Supplier Company") },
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

                OutlinedTextField(
                    value = itemName,
                    onValueChange = { itemName = it },
                    label = { Text("Product Name (e.g. Pepsi 500ml / Kulfi Tub)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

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
                        value = quantityStr,
                        onValueChange = { quantityStr = it },
                        label = { Text("Quantity Purchased") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )

                    OutlinedTextField(
                        value = unit,
                        onValueChange = { unit = it },
                        label = { Text("Unit (Bottles/Packs)") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }

                Text(
                    text = "Stock Destination",
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.SemiBold
                )

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f)
                    ) {
                        RadioButton(
                            selected = dispatchOption == "WAREHOUSE",
                            onClick = { dispatchOption = "WAREHOUSE" }
                        )
                        Text("Central Warehouse")
                    }

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f)
                    ) {
                        RadioButton(
                            selected = dispatchOption == "OUTLET",
                            onClick = { dispatchOption = "OUTLET" }
                        )
                        Text("Direct to Outlet")
                    }
                }

                if (dispatchOption == "OUTLET") {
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
                    val supplier = selectedSupplier
                    val cost = costPriceStr.toDoubleOrNull()
                    val selling = sellingPriceStr.toDoubleOrNull()
                    val qty = quantityStr.toIntOrNull()

                    if (supplier == null) {
                        errorMessage = "Please select a supplier"
                        return@Button
                    }
                    if (itemName.isBlank()) {
                        errorMessage = "Please enter item name"
                        return@Button
                    }
                    if (cost == null || selling == null) {
                        errorMessage = "Please enter valid prices"
                        return@Button
                    }
                    if (qty == null || qty <= 0) {
                        errorMessage = "Please enter valid quantity"
                        return@Button
                    }

                    val targetOutletId = if (dispatchOption == "OUTLET") selectedOutlet?.id else null

                    onConfirmProcurement(
                        supplier.id,
                        itemName,
                        categoryName,
                        cost,
                        selling,
                        qty,
                        unit.ifBlank { "Pcs" },
                        targetOutletId
                    )
                },
                colors = ButtonDefaults.buttonColors(containerColor = TealPrimary)
            ) {
                Text("Confirm Purchase")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}
