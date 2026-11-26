package com.example.stock_inventory_app.data.repository

import com.example.stock_inventory_app.data.auth.UserSession
import com.example.stock_inventory_app.data.local.TenantLocalDatabase
import com.example.stock_inventory_app.data.model.CompanyTenant
import com.example.stock_inventory_app.data.model.Item
import com.example.stock_inventory_app.data.model.ItemCategory
import com.example.stock_inventory_app.data.model.Outlet
import com.example.stock_inventory_app.data.model.SaleRecord
import com.example.stock_inventory_app.data.model.StockAllotment
import com.example.stock_inventory_app.data.model.Supplier
import com.example.stock_inventory_app.data.network.ApiService
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.util.UUID

class InventoryRepository private constructor(
    private val apiService: ApiService = ApiService.getInstance(),
    private val localDb: TenantLocalDatabase = TenantLocalDatabase.getInstance(),
    private val userSession: UserSession = UserSession.getInstance()
) {

    private val _items = MutableStateFlow<List<Item>>(emptyList())
    val items: StateFlow<List<Item>> = _items.asStateFlow()

    private val _outlets = MutableStateFlow<List<Outlet>>(emptyList())
    val outlets: StateFlow<List<Outlet>> = _outlets.asStateFlow()

    private val _suppliers = MutableStateFlow<List<Supplier>>(emptyList())
    val suppliers: StateFlow<List<Supplier>> = _suppliers.asStateFlow()

    private val _allotments = MutableStateFlow<List<StockAllotment>>(emptyList())
    val allotments: StateFlow<List<StockAllotment>> = _allotments.asStateFlow()

    private val _sales = MutableStateFlow<List<SaleRecord>>(emptyList())
    val sales: StateFlow<List<SaleRecord>> = _sales.asStateFlow()

    private val repositoryScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val _syncError = MutableStateFlow<String?>(null)
    val syncError: StateFlow<String?> = _syncError.asStateFlow()
    private var liveSyncJob: Job? = null

    val activeCompany: StateFlow<CompanyTenant?> = userSession.currentCompany

    suspend fun loginAdmin(username: String, pass: String, companyCode: String): Result<CompanyTenant> {
        val result = apiService.postLogin(username, pass, companyCode)
        if (result.isSuccess) {
            val company = result.getOrThrow()
            try {
                loadCompanyData(company.companyId)
                userSession.login(company)
                startLiveSync(company.companyId)
            } catch (error: Exception) {
                apiService.logout()
                return Result.failure(error)
            }
        }
        return result
    }

    suspend fun registerAdmin(
        companyName: String,
        businessCategory: String,
        companyCode: String,
        adminUsername: String,
        adminEmail: String,
        password: String
    ): Result<CompanyTenant> {
        val result = apiService.postRegisterAdmin(
            companyName = companyName,
            businessCategory = businessCategory,
            companyCode = companyCode,
            adminUsername = adminUsername,
            adminEmail = adminEmail,
            password = password
        )
        if (result.isSuccess) {
            val company = result.getOrThrow()
            try {
                loadCompanyData(company.companyId)
                userSession.login(company)
                startLiveSync(company.companyId)
            } catch (error: Exception) {
                apiService.logout()
                return Result.failure(error)
            }
        }
        return result
    }

    fun logoutAdmin() {
        liveSyncJob?.cancel()
        liveSyncJob = null
        apiService.logout()
        userSession.logout()
        _items.value = emptyList()
        _outlets.value = emptyList()
        _suppliers.value = emptyList()
        _allotments.value = emptyList()
        _sales.value = emptyList()
    }

    suspend fun loadCompanyData(companyId: String) {
        val itemsFromApi = apiService.getInventory(companyId)
        val outletsFromApi = apiService.getOutlets(companyId)
        val suppliersFromApi = apiService.getSuppliers(companyId)
        val allotmentsFromApi = apiService.getAllotments(companyId)
        val salesFromApi = apiService.getSales(companyId)
        localDb.saveItems(companyId, itemsFromApi)
        localDb.saveOutlets(companyId, outletsFromApi)
        localDb.saveSuppliers(companyId, suppliersFromApi)
        localDb.saveAllotments(companyId, allotmentsFromApi)
        localDb.saveSales(companyId, salesFromApi)
        _items.value = itemsFromApi
        _outlets.value = outletsFromApi
        _suppliers.value = suppliersFromApi
        _allotments.value = allotmentsFromApi
        _sales.value = salesFromApi
    }

    private fun startLiveSync(companyId: String) {
        liveSyncJob?.cancel()
        liveSyncJob = repositoryScope.launch {
            while (true) {
                delay(3_000)
                try {
                    loadCompanyData(companyId)
                    _syncError.value = null
                } catch (error: Exception) {
                    _syncError.value = "Live sync failed: ${error.message ?: "Check your internet connection"}"
                }
            }
        }
    }

    fun clearSyncError() {
        _syncError.value = null
    }

    private fun syncWrite(companyId: String, operation: suspend () -> Unit) {
        repositoryScope.launch {
            try {
                operation()
                loadCompanyData(companyId)
                _syncError.value = null
            } catch (error: Exception) {
                _syncError.value = "Sync failed: ${error.message ?: "Check your internet connection"}"
            }
        }
    }

    fun addItem(
        name: String,
        category: ItemCategory,
        costPrice: Double,
        sellingPrice: Double,
        currentStock: Int,
        unit: String,
        supplierId: String?,
        minStockThreshold: Int
    ) {
        val companyId = userSession.currentCompanyId ?: return
        val supplier = _suppliers.value.find { it.id == supplierId }
        val newItem = Item(
            id = "itm_" + UUID.randomUUID().toString().take(8),
            name = name,
            category = category,
            costPrice = costPrice,
            sellingPrice = sellingPrice,
            currentStock = currentStock,
            unit = unit,
            supplierId = supplierId,
            supplierName = supplier?.name ?: if (category == ItemCategory.IN_HOUSE) "In-House Bakery" else "External Supplier",
            minStockThreshold = minStockThreshold
        )

        localDb.addItem(companyId, newItem)
        _items.value = localDb.getItems(companyId)

        syncWrite(companyId) { apiService.postItem(companyId, newItem) }
    }

    fun updateItem(updatedItem: Item) {
        val companyId = userSession.currentCompanyId ?: return
        localDb.updateItem(companyId, updatedItem)
        _items.value = localDb.getItems(companyId)
        syncWrite(companyId) { apiService.updateItem(companyId, updatedItem) }
    }

    fun deleteItem(itemId: String) {
        val companyId = userSession.currentCompanyId ?: return
        localDb.deleteItem(companyId, itemId)
        _items.value = localDb.getItems(companyId)
        syncWrite(companyId) { apiService.deleteItem(companyId, itemId) }
    }

    fun addOutlet(
        name: String,
        address: String,
        phone: String,
        managerName: String,
        loginUsername: String,
        loginPassword: String
    ) {
        val companyId = userSession.currentCompanyId ?: return
        val newOutlet = Outlet(
            id = "out_" + UUID.randomUUID().toString().take(8),
            name = name,
            address = address,
            phone = phone,
            managerName = managerName,
            loginUsername = loginUsername
        )
        localDb.updateOutlet(companyId, newOutlet)
        _outlets.value = localDb.getOutlets(companyId)
        syncWrite(companyId) {
            apiService.postOutlet(newOutlet, name, address, phone, managerName, loginUsername, loginPassword)
        }
    }

    fun addSupplier(name: String, contactPerson: String, phone: String, email: String, categories: List<String>) {
        val companyId = userSession.currentCompanyId ?: return
        val newSupplier = Supplier(
            id = "sup_" + UUID.randomUUID().toString().take(8),
            name = name,
            contactPerson = contactPerson,
            phone = phone,
            email = email,
            suppliedCategories = categories
        )
        localDb.addSupplier(companyId, newSupplier)
        _suppliers.value = localDb.getSuppliers(companyId)
        syncWrite(companyId) { apiService.postSupplier(newSupplier) }
    }

    fun allotStockToOutlet(itemId: String, outletId: String, quantity: Int, notes: String) {
        val companyId = userSession.currentCompanyId ?: return
        val item = _items.value.find { it.id == itemId } ?: return
        val outlet = _outlets.value.find { it.id == outletId } ?: return

        if (item.currentStock < quantity) return

        // Deduct stock
        val updatedItem = item.copy(currentStock = item.currentStock - quantity)
        localDb.updateItem(companyId, updatedItem)
        _items.value = localDb.getItems(companyId)

        // Update Outlet stock
        val currentOutletStock = outlet.itemStockMap[itemId] ?: 0
        val updatedStockMap = outlet.itemStockMap.toMutableMap().apply {
            put(itemId, currentOutletStock + quantity)
        }
        val updatedOutlet = outlet.copy(itemStockMap = updatedStockMap)
        localDb.updateOutlet(companyId, updatedOutlet)
        _outlets.value = localDb.getOutlets(companyId)

        // Record Allotment
        val allotment = StockAllotment(
            id = "alt_" + UUID.randomUUID().toString().take(8),
            itemId = item.id,
            itemName = item.name,
            outletId = outlet.id,
            outletName = outlet.name,
            quantity = quantity,
            notes = notes
        )
        localDb.addAllotment(companyId, allotment)
        _allotments.value = localDb.getAllotments(companyId)

        syncWrite(companyId) { apiService.postStockAllotment(companyId, allotment) }
    }

    fun procureSupplierItem(
        supplierId: String,
        itemName: String,
        categoryName: String,
        costPrice: Double,
        sellingPrice: Double,
        quantity: Int,
        unit: String,
        allotToOutletId: String?
    ) {
        val companyId = userSession.currentCompanyId ?: return
        val supplier = _suppliers.value.find { it.id == supplierId }
        val existingItem = _items.value.find { it.name.equals(itemName, ignoreCase = true) }
        val itemToSave = if (existingItem != null) {
            existingItem.copy(
                currentStock = existingItem.currentStock + quantity,
                costPrice = costPrice,
                sellingPrice = sellingPrice
            ).also { localDb.updateItem(companyId, it) }
        } else {
            Item(
                id = "itm_" + UUID.randomUUID().toString().take(8),
                name = itemName,
                category = ItemCategory.THIRD_PARTY,
                costPrice = costPrice,
                sellingPrice = sellingPrice,
                currentStock = quantity,
                unit = unit,
                supplierId = supplierId,
                supplierName = supplier?.name ?: "3rd Party Supplier",
                minStockThreshold = 15
            ).also { localDb.addItem(companyId, it) }
        }
        _items.value = localDb.getItems(companyId)

        val outlet = allotToOutletId?.let { id -> _outlets.value.find { it.id == id } }
        val allotment = if (outlet != null) {
            val currentOutletStock = outlet.itemStockMap[itemToSave.id] ?: 0
            val updatedOutlet = outlet.copy(
                itemStockMap = outlet.itemStockMap + (itemToSave.id to currentOutletStock + quantity)
            )
            localDb.updateOutlet(companyId, updatedOutlet)
            val remainingItem = itemToSave.copy(currentStock = itemToSave.currentStock - quantity)
            localDb.updateItem(companyId, remainingItem)
            StockAllotment(
                id = "alt_" + UUID.randomUUID().toString().take(8),
                itemId = itemToSave.id,
                itemName = itemToSave.name,
                outletId = outlet.id,
                outletName = outlet.name,
                quantity = quantity,
                notes = "Direct Purchase Procurement from ${supplier?.name ?: "Supplier"}"
            ).also { localDb.addAllotment(companyId, it) }
        } else {
            null
        }
        _items.value = localDb.getItems(companyId)
        _outlets.value = localDb.getOutlets(companyId)
        _allotments.value = localDb.getAllotments(companyId)

        syncWrite(companyId) {
            if (existingItem == null) apiService.postItem(companyId, itemToSave)
            else apiService.updateItem(companyId, itemToSave)
            if (allotment != null) apiService.postStockAllotment(companyId, allotment)
        }
    }

    fun recordSale(outletId: String, itemId: String, quantitySold: Int) {
        val companyId = userSession.currentCompanyId ?: return
        val outlet = _outlets.value.find { it.id == outletId } ?: return
        val item = _items.value.find { it.id == itemId } ?: return
        val currentOutletStock = outlet.itemStockMap[itemId] ?: 0

        if (currentOutletStock < quantitySold) return

        val updatedStockMap = outlet.itemStockMap.toMutableMap().apply {
            put(itemId, currentOutletStock - quantitySold)
        }

        val saleRevenue = quantitySold * item.sellingPrice
        val saleProfit = quantitySold * (item.sellingPrice - item.costPrice)

        val updatedOutlet = outlet.copy(
            itemStockMap = updatedStockMap,
            totalSalesCount = outlet.totalSalesCount + quantitySold,
            totalRevenue = outlet.totalRevenue + saleRevenue,
            totalProfit = outlet.totalProfit + saleProfit
        )

        localDb.updateOutlet(companyId, updatedOutlet)
        _outlets.value = localDb.getOutlets(companyId)

        val newSale = SaleRecord(
            id = "sal_" + UUID.randomUUID().toString().take(8),
            outletId = outlet.id,
            outletName = outlet.name,
            itemId = item.id,
            itemName = item.name,
            quantitySold = quantitySold,
            costPricePerUnit = item.costPrice,
            sellingPricePerUnit = item.sellingPrice,
            timestamp = System.currentTimeMillis()
        )

        localDb.addSaleRecord(companyId, newSale)
        _sales.value = localDb.getSales(companyId)

        syncWrite(companyId) { apiService.postSaleRecord(companyId, newSale) }
    }

    companion object {
        @Volatile
        private var instance: InventoryRepository? = null

        fun getInstance(): InventoryRepository {
            return instance ?: synchronized(this) {
                instance ?: InventoryRepository().also { instance = it }
            }
        }
    }
}
