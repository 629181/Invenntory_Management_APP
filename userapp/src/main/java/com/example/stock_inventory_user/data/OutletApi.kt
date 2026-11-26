package com.example.stock_inventory_user.data

import com.example.stock_inventory_user.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

data class OutletSession(
    val token: String,
    val companyCode: String,
    val outletName: String
)

data class OutletProduct(
    val id: String,
    val name: String,
    val sellingPrice: Double,
    val unit: String,
    val stock: Int
)

object OutletApi {
    suspend fun login(companyCode: String, username: String, password: String): OutletSession {
        val response = request(
            "POST",
            "/auth/login-outlet",
            body = JSONObject()
                .put("companyCode", companyCode.trim())
                .put("username", username.trim())
                .put("password", password),
            requiresAuth = false
        )
        return OutletSession(
            token = response.getString("token"),
            companyCode = response.getString("companyCode"),
            outletName = response.getString("outletName")
        )
    }

    suspend fun catalog(token: String): List<OutletProduct> {
        val response = request("GET", "/outlet/catalog", token = token)
        val items = response.getJSONArray("items")
        return (0 until items.length()).map { index ->
            val item = items.getJSONObject(index)
            OutletProduct(
                id = item.getString("id"),
                name = item.getString("name"),
                sellingPrice = item.getDouble("sellingPrice"),
                unit = item.optString("unit", "Pcs"),
                stock = item.getInt("outletStock")
            )
        }
    }

    suspend fun checkout(token: String, cart: Map<String, Int>): Double {
        val lines = JSONArray()
        cart.filterValues { it > 0 }.forEach { (itemId, quantity) ->
            lines.put(JSONObject().put("itemId", itemId).put("quantity", quantity))
        }
        val response = request(
            "POST",
            "/outlet/checkout",
            body = JSONObject().put("items", lines),
            token = token
        )
        return response.getDouble("total")
    }

    private suspend fun request(
        method: String,
        path: String,
        body: JSONObject? = null,
        token: String? = null,
        requiresAuth: Boolean = true
    ): JSONObject = withContext(Dispatchers.IO) {
        val connection = URL("${BuildConfig.STOCK_API_BASE_URL.trimEnd('/')}$path")
            .openConnection() as HttpURLConnection
        connection.requestMethod = method
        connection.connectTimeout = 12_000
        connection.readTimeout = 12_000
        connection.setRequestProperty("Accept", "application/json")
        if (requiresAuth) {
            if (token.isNullOrBlank()) throw IOException("Outlet session expired. Please sign in again.")
            connection.setRequestProperty("Authorization", "Bearer $token")
        }
        if (body != null) {
            connection.doOutput = true
            connection.setRequestProperty("Content-Type", "application/json; charset=utf-8")
            connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
        }
        try {
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val bodyText = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            if (status !in 200..299) {
                val detail = try {
                    JSONObject(bodyText).optString("detail").ifBlank { "Request failed ($status)" }
                } catch (_: Exception) {
                    "Request failed ($status)"
                }
                throw IOException(detail)
            }
            if (bodyText.isBlank()) JSONObject() else JSONObject(bodyText)
        } finally {
            connection.disconnect()
        }
    }
}
