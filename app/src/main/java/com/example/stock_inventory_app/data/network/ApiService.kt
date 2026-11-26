package com.example.stock_inventory_app.data.network

import com.example.stock_inventory_app.BuildConfig
import com.example.stock_inventory_app.data.model.CompanyTenant
import com.example.stock_inventory_app.data.model.Item
import com.example.stock_inventory_app.data.model.ItemCategory
import com.example.stock_inventory_app.data.model.Outlet
import com.example.stock_inventory_app.data.model.SaleRecord
import com.example.stock_inventory_app.data.model.StockAllotment
import com.example.stock_inventory_app.data.model.Supplier
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

class ApiService private constructor() {

    @Volatile
    private var adminToken: String? = null

    suspend fun postLogin(username: String, pass: String, companyCode: String): Result<CompanyTenant> =
        try {
            val response = request(
                "POST",
                "/auth/login",
                JSONObject()
                    .put("companyCode", companyCode.trim())
                    .put("username", username.trim())
                    .put("password", pass)
            )
            adminToken = response.getString("token")
            Result.success(response.toCompanyTenant())
        } catch (error: Exception) {
            Result.failure(error)
        }

    suspend fun postRegisterAdmin(
        companyName: String,
        businessCategory: String,
        companyCode: String,
        adminUsername: String,
        adminEmail: String,
        password: String
    ): Result<CompanyTenant> = try {
        val response = request(
            "POST",
            "/auth/register-admin",
            JSONObject()
                .put("companyName", companyName.trim())
                .put("businessCategory", businessCategory.trim())
                .put("companyCode", companyCode.trim())
                .put("adminUsername", adminUsername.trim())
                .put("adminEmail", adminEmail.trim())
                .put("password", password)
        )
        adminToken = response.getString("token")
        Result.success(response.toCompanyTenant())
    } catch (error: Exception) {
        Result.failure(error)
    }

    fun logout() {
        adminToken = null
    }

    suspend fun getInventory(@Suppress("UNUSED_PARAMETER") companyId: String): List<Item> =
        requestArray("GET", "/admin/items").map { it.toItem() }

    suspend fun postItem(@Suppress("UNUSED_PARAMETER") companyId: String, item: Item): Item =
        request("POST", "/admin/items", item.toJson()).toItem()

    suspend fun updateItem(@Suppress("UNUSED_PARAMETER") companyId: String, item: Item): Item =
        request("PUT", "/admin/items/${item.id}", item.toJson()).toItem()

    suspend fun adjustStock(
        @Suppress("UNUSED_PARAMETER") companyId: String,
        itemId: String,
        quantity: Int,
        add: Boolean
    ): Item = request(
        "POST",
        "/admin/items/$itemId/stock?action=${if (add) "add" else "remove"}",
        JSONObject().put("quantity", quantity)
    ).toItem()

    suspend fun deleteItem(@Suppress("UNUSED_PARAMETER") companyId: String, itemId: String) {
        request("DELETE", "/admin/items/$itemId")
    }

    suspend fun getOutlets(@Suppress("UNUSED_PARAMETER") companyId: String): List<Outlet> =
        requestArray("GET", "/admin/outlets").map { it.toOutlet() }

    suspend fun postOutlet(
        outlet: Outlet,
        name: String,
        address: String,
        phone: String,
        managerName: String,
        loginUsername: String,
        loginPassword: String
    ): Outlet = request(
        "POST",
        "/admin/outlets",
        JSONObject()
            .put("id", outlet.id)
            .put("name", name)
            .put("address", address)
            .put("phone", phone)
            .put("managerName", managerName)
            .put("loginUsername", loginUsername)
            .put("loginPassword", loginPassword)
    ).toOutlet()

    suspend fun getSuppliers(@Suppress("UNUSED_PARAMETER") companyId: String): List<Supplier> =
        requestArray("GET", "/admin/suppliers").map { it.toSupplier() }

    suspend fun postSupplier(supplier: Supplier): Supplier = request(
        "POST",
        "/admin/suppliers",
        JSONObject()
            .put("id", supplier.id)
            .put("name", supplier.name)
            .put("contactPerson", supplier.contactPerson)
            .put("phone", supplier.phone)
            .put("email", supplier.email)
            .put("suppliedCategories", JSONArray(supplier.suppliedCategories))
    ).toSupplier()

    suspend fun getAllotments(@Suppress("UNUSED_PARAMETER") companyId: String): List<StockAllotment> =
        requestArray("GET", "/admin/allotments").map { it.toAllotment() }

    suspend fun getSales(@Suppress("UNUSED_PARAMETER") companyId: String): List<SaleRecord> =
        requestArray("GET", "/admin/sales").map { it.toSaleRecord() }

    suspend fun postStockAllotment(
        @Suppress("UNUSED_PARAMETER") companyId: String,
        allotment: StockAllotment
    ): StockAllotment = request(
        "POST",
        "/admin/allotments",
        JSONObject()
            .put("itemId", allotment.itemId)
            .put("outletId", allotment.outletId)
            .put("quantity", allotment.quantity)
            .put("notes", allotment.notes)
    ).toAllotment()

    suspend fun postSaleRecord(
        @Suppress("UNUSED_PARAMETER") companyId: String,
        saleRecord: SaleRecord
    ): SaleRecord = request(
        "POST",
        "/admin/sales",
        JSONObject()
            .put("itemId", saleRecord.itemId)
            .put("outletId", saleRecord.outletId)
            .put("quantitySold", saleRecord.quantitySold)
    ).toSaleRecord()

    suspend fun outletLogin(companyCode: String, username: String, password: String): JSONObject =
        request(
            "POST",
            "/auth/login-outlet",
            JSONObject()
                .put("companyCode", companyCode.trim())
                .put("username", username.trim())
                .put("password", password),
            authenticated = false
        )

    suspend fun outletCatalog(token: String): JSONObject =
        request("GET", "/outlet/catalog", token = token)

    private suspend fun requestArray(path: String, token: String? = adminToken): List<JSONObject> =
        withContext(Dispatchers.IO) {
            val connection = openConnection("GET", path, null, token)
            try {
                val response = readResponse(connection)
                val array = JSONArray(response)
                (0 until array.length()).map { array.getJSONObject(it) }
            } finally {
                connection.disconnect()
            }
        }

    private suspend fun request(
        method: String,
        path: String,
        body: JSONObject? = null,
        authenticated: Boolean = true,
        token: String? = if (authenticated) adminToken else null
    ): JSONObject = withContext(Dispatchers.IO) {
        val connection = openConnection(method, path, body, token)
        try {
            val response = readResponse(connection)
            if (response.isBlank()) JSONObject() else JSONObject(response)
        } finally {
            connection.disconnect()
        }
    }

    private fun openConnection(
        method: String,
        path: String,
        body: JSONObject?,
        token: String?
    ): HttpURLConnection {
        val baseUrl = BuildConfig.STOCK_API_BASE_URL.trimEnd('/')
        val connection = URL("$baseUrl$path").openConnection() as HttpURLConnection
        connection.requestMethod = method
        connection.connectTimeout = 12_000
        connection.readTimeout = 12_000
        connection.setRequestProperty("Accept", "application/json")
        if (token != null) connection.setRequestProperty("Authorization", "Bearer $token")
        if (body != null) {
            connection.doOutput = true
            connection.setRequestProperty("Content-Type", "application/json; charset=utf-8")
            connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
        }
        return connection
    }

    private fun readResponse(connection: HttpURLConnection): String {
        val status = connection.responseCode
        val stream = if (status in 200..299) connection.inputStream else connection.errorStream
        val body = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
        if (status !in 200..299) {
            val detail = try {
                JSONObject(body).optString("detail").ifBlank { "Request failed ($status)" }
            } catch (_: Exception) {
                "Request failed ($status)"
            }
            throw IOException(detail)
        }
        return body
    }

    private fun JSONObject.toCompanyTenant() = CompanyTenant(
        companyId = getString("companyId"),
        companyName = getString("companyName"),
        portalCode = getString("portalCode"),
        adminUsername = getString("adminUsername"),
        adminEmail = getString("adminEmail"),
        businessCategory = getString("businessCategory"),
        authToken = getString("token")
    )

    private fun JSONObject.toItem() = Item(
        id = getString("id"),
        name = getString("name"),
        category = ItemCategory.valueOf(getString("category")),
        costPrice = getDouble("costPrice"),
        sellingPrice = getDouble("sellingPrice"),
        currentStock = getInt("currentStock"),
        unit = optString("unit", "Pcs"),
        supplierId = optNullableString("supplierId"),
        supplierName = optNullableString("supplierName"),
        minStockThreshold = optInt("minStockThreshold", 10)
    )

    private fun JSONObject.toOutlet() = Outlet(
        id = getString("id"),
        name = getString("name"),
        address = optString("address"),
        phone = optString("phone"),
        managerName = optString("managerName"),
        itemStockMap = getJSONObject("itemStockMap").toIntMap(),
        totalSalesCount = optInt("totalSalesCount"),
        totalRevenue = optDouble("totalRevenue"),
        totalProfit = optDouble("totalProfit"),
        loginUsername = optNullableString("loginUsername")
    )

    private fun JSONObject.toIntMap(): Map<String, Int> =
        keys().asSequence().associateWith { getInt(it) }

    private fun JSONObject.toSupplier() = Supplier(
        id = getString("id"),
        name = getString("name"),
        contactPerson = optString("contactPerson"),
        phone = optString("phone"),
        email = optString("email"),
        suppliedCategories = getJSONArray("suppliedCategories").let { array ->
            (0 until array.length()).map { array.getString(it) }
        }
    )

    private fun JSONObject.toAllotment() = StockAllotment(
        id = getString("id"),
        itemId = getString("itemId"),
        itemName = getString("itemName"),
        outletId = getString("outletId"),
        outletName = getString("outletName"),
        quantity = getInt("quantity"),
        timestamp = getLong("timestamp"),
        notes = optString("notes")
    )

    private fun JSONObject.toSaleRecord() = SaleRecord(
        id = getString("id"),
        outletId = getString("outletId"),
        outletName = getString("outletName"),
        itemId = getString("itemId"),
        itemName = getString("itemName"),
        quantitySold = getInt("quantitySold"),
        costPricePerUnit = getDouble("costPricePerUnit"),
        sellingPricePerUnit = getDouble("sellingPricePerUnit"),
        timestamp = getLong("timestamp")
    )

    private fun JSONObject.optNullableString(key: String): String? =
        if (isNull(key)) null else optString(key).takeIf { it.isNotBlank() }

    private fun Item.toJson() = JSONObject()
        .put("id", id)
        .put("name", name)
        .put("category", category.name)
        .put("costPrice", costPrice)
        .put("sellingPrice", sellingPrice)
        .put("currentStock", currentStock)
        .put("unit", unit)
        .put("supplierId", supplierId)
        .put("supplierName", supplierName)
        .put("minStockThreshold", minStockThreshold)

    companion object {
        @Volatile
        private var instance: ApiService? = null

        fun getInstance(): ApiService = instance ?: synchronized(this) {
            instance ?: ApiService().also { instance = it }
        }
    }
}
