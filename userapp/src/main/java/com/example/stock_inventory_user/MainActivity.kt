package com.example.stock_inventory_user

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material.icons.filled.Storefront
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import com.example.stock_inventory_user.data.OutletApi
import com.example.stock_inventory_user.data.OutletProduct
import com.example.stock_inventory_user.data.OutletSession
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import androidx.compose.runtime.rememberCoroutineScope
import java.text.NumberFormat
import java.util.Locale

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                Surface(modifier = Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
                    OutletApp()
                }
            }
        }
    }
}

@Composable
private fun OutletApp() {
    var session by remember { mutableStateOf<OutletSession?>(null) }
    var products by remember { mutableStateOf<List<OutletProduct>>(emptyList()) }
    val cart = remember { mutableStateMapOf<String, Int>() }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var loading by remember { mutableStateOf(false) }
    var lastBill by remember { mutableStateOf<Double?>(null) }
    val scope = rememberCoroutineScope()

    LaunchedEffect(session?.token) {
        val activeSession = session ?: return@LaunchedEffect
        while (true) {
            try {
                products = OutletApi.catalog(activeSession.token)
                products.forEach { product ->
                    val inCart = cart[product.id] ?: 0
                    if (inCart > product.stock) {
                        if (product.stock == 0) cart.remove(product.id)
                        else cart[product.id] = product.stock
                    }
                }
                errorMessage = null
            } catch (error: Exception) {
                errorMessage = error.message ?: "Could not refresh outlet inventory"
            }
            delay(3_000)
        }
    }

    val currentSession = session
    if (currentSession == null) {
        OutletLoginScreen(
            loading = loading,
            errorMessage = errorMessage,
            onLogin = { companyCode, username, password ->
                scope.launch {
                    loading = true
                    errorMessage = null
                    try {
                        session = OutletApi.login(companyCode, username, password)
                        products = OutletApi.catalog(session!!.token)
                    } catch (error: Exception) {
                        errorMessage = error.message ?: "Sign in failed"
                    } finally {
                        loading = false
                    }
                }
            }
        )
    } else {
        OutletSalesScreen(
            session = currentSession,
            products = products,
            cart = cart,
            loading = loading,
            errorMessage = errorMessage,
            onQuantityChange = { product, delta ->
                val next = (cart[product.id] ?: 0) + delta
                if (next <= 0) cart.remove(product.id)
                else if (next <= product.stock) cart[product.id] = next
            },
            onCheckout = {
                scope.launch {
                    loading = true
                    errorMessage = null
                    try {
                        lastBill = OutletApi.checkout(currentSession.token, cart.toMap())
                        cart.clear()
                        products = OutletApi.catalog(currentSession.token)
                    } catch (error: Exception) {
                        errorMessage = error.message ?: "Checkout failed"
                    } finally {
                        loading = false
                    }
                }
            },
            onLogout = {
                session = null
                products = emptyList()
                cart.clear()
                errorMessage = null
            }
        )
    }

    lastBill?.let { amount ->
        AlertDialog(
            onDismissRequest = { lastBill = null },
            title = { Text("Purchase complete") },
            text = { Text("Total bill: ${formatCurrency(amount)}") },
            confirmButton = {
                TextButton(onClick = { lastBill = null }) { Text("Done") }
            }
        )
    }
}

@Composable
private fun OutletLoginScreen(
    loading: Boolean,
    errorMessage: String?,
    onLogin: (companyCode: String, username: String, password: String) -> Unit
) {
    var companyCode by remember { mutableStateOf("") }
    var username by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Icon(Icons.Default.Storefront, contentDescription = null, modifier = Modifier.size(56.dp))
        Spacer(Modifier.height(12.dp))
        Text("Outlet Sales", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        Text("Sign in with the Company ID and outlet credentials provided by your administrator.")
        Spacer(Modifier.height(24.dp))
        OutlinedTextField(
            value = companyCode,
            onValueChange = { companyCode = it },
            label = { Text("Company ID") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = username,
            onValueChange = { username = it },
            label = { Text("Outlet Username") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Password") },
            visualTransformation = PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )
        errorMessage?.let {
            Text(it, color = MaterialTheme.colorScheme.error, modifier = Modifier.padding(top = 8.dp))
        }
        Spacer(Modifier.height(16.dp))
        Button(
            onClick = { onLogin(companyCode, username, password) },
            enabled = !loading && companyCode.isNotBlank() && username.isNotBlank() && password.isNotBlank(),
            modifier = Modifier.fillMaxWidth()
        ) {
            if (loading) CircularProgressIndicator(modifier = Modifier.size(22.dp))
            else Text("Sign in")
        }
    }
}

@Composable
private fun OutletSalesScreen(
    session: OutletSession,
    products: List<OutletProduct>,
    cart: Map<String, Int>,
    loading: Boolean,
    errorMessage: String?,
    onQuantityChange: (OutletProduct, Int) -> Unit,
    onCheckout: () -> Unit,
    onLogout: () -> Unit
) {
    val total = products.sumOf { product ->
        product.sellingPrice * (cart[product.id] ?: 0)
    }
    val hasCartItems = cart.values.any { it > 0 }

    Column(modifier = Modifier.fillMaxSize()) {
        Card(
            modifier = Modifier.fillMaxWidth().padding(16.dp),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(session.outletName, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                    Text("Company ID: ${session.companyCode}", style = MaterialTheme.typography.bodySmall)
                }
                TextButton(onClick = onLogout) { Text("Sign out") }
            }
        }

        Text(
            "Products and outlet stock",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(horizontal = 16.dp)
        )
        if (errorMessage != null) {
            Text(
                errorMessage,
                color = MaterialTheme.colorScheme.error,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp)
            )
        }

        if (products.isEmpty()) {
            Column(
                modifier = Modifier.weight(1f).fillMaxWidth(),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("No products have been added to this company yet.")
            }
        } else {
            LazyColumn(
                modifier = Modifier.weight(1f).fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(products, key = { it.id }) { product ->
                    val quantity = cart[product.id] ?: 0
                    ProductCard(product, quantity, onQuantityChange)
                }
            }
        }

        Card(
            modifier = Modifier.fillMaxWidth().padding(16.dp),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text("Bill total", style = MaterialTheme.typography.titleMedium)
                Text(formatCurrency(total), style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Button(
                    onClick = onCheckout,
                    enabled = hasCartItems && !loading,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    if (loading) CircularProgressIndicator(modifier = Modifier.size(22.dp))
                    else Text("Complete purchase")
                }
            }
        }
    }
}

@Composable
private fun ProductCard(
    product: OutletProduct,
    quantity: Int,
    onQuantityChange: (OutletProduct, Int) -> Unit
) {
    Card(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
        shape = RoundedCornerShape(14.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(14.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(product.name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                Text("${formatCurrency(product.sellingPrice)} / ${product.unit}")
                Text("Available: ${product.stock} ${product.unit}")
                if (quantity > 0) Text("After this bill: ${product.stock - quantity} ${product.unit}")
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                OutlinedButton(
                    onClick = { onQuantityChange(product, -1) },
                    enabled = quantity > 0,
                    modifier = Modifier.size(42.dp),
                    contentPadding = androidx.compose.foundation.layout.PaddingValues(0.dp)
                ) {
                    Icon(Icons.Default.Remove, contentDescription = "Remove one")
                }
                Text(
                    quantity.toString(),
                    modifier = Modifier.padding(horizontal = 10.dp),
                    fontWeight = FontWeight.Bold
                )
                Button(
                    onClick = { onQuantityChange(product, 1) },
                    enabled = quantity < product.stock,
                    modifier = Modifier.size(42.dp),
                    contentPadding = androidx.compose.foundation.layout.PaddingValues(0.dp)
                ) {
                    Icon(Icons.Default.Add, contentDescription = "Add one")
                }
            }
        }
    }
}

private fun formatCurrency(amount: Double): String =
    NumberFormat.getCurrencyInstance(Locale.forLanguageTag("en-IN")).format(amount)
