package com.example.stock_inventory_app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.stock_inventory_app.data.model.Item
import com.example.stock_inventory_app.data.model.ItemCategory
import com.example.stock_inventory_app.data.model.Outlet
import com.example.stock_inventory_app.data.model.SaleRecord
import com.example.stock_inventory_app.data.model.StockAllotment
import com.example.stock_inventory_app.data.model.Supplier
import com.example.stock_inventory_app.data.repository.InventoryRepository
import com.example.stock_inventory_app.ui.dashboard.TimeRangeFilter
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn

data class DashboardSummary(
    val totalStockItemsCount: Int,
    val totalStockValue: Double,
    val totalRevenue: Double,
    val totalCost: Double,
    val netProfit: Double,
    val netLoss: Double,
    val lowStockItems: List<Item>,
    val filteredSales: List<SaleRecord>
)

class InventoryViewModel(
    private val repository: InventoryRepository
) : ViewModel() {

    constructor() : this(InventoryRepository.getInstance())

    val activeCompany: StateFlow<com.example.stock_inventory_app.data.model.CompanyTenant?> = repository.activeCompany
    val syncError: StateFlow<String?> = repository.syncError

    fun clearSyncError() {
        repository.clearSyncError()
    }

    suspend fun loginAdmin(username: String, pass: String, portalCode: String): Result<com.example.stock_inventory_app.data.model.CompanyTenant> {
        return repository.loginAdmin(username, pass, portalCode)
    }

    suspend fun registerAdmin(
        companyName: String,
        businessCategory: String,
        companyCode: String,
        adminUsername: String,
        adminEmail: String,
        password: String
    ): Result<com.example.stock_inventory_app.data.model.CompanyTenant> {
        return repository.registerAdmin(
            companyName = companyName,
            businessCategory = businessCategory,
            companyCode = companyCode,
            adminUsername = adminUsername,
            adminEmail = adminEmail,
            password = password
        )
    }

    fun logoutAdmin() {
        repository.logoutAdmin()
    }

    val items: StateFlow<List<Item>> = repository.items
    val outlets: StateFlow<List<Outlet>> = repository.outlets
    val suppliers: StateFlow<List<Supplier>> = repository.suppliers
    val allotments: StateFlow<List<StockAllotment>> = repository.allotments
    val sales: StateFlow<List<SaleRecord>> = repository.sales

    private val _selectedTimeFilter = MutableStateFlow(TimeRangeFilter.WEEKLY)
    val selectedTimeFilter: StateFlow<TimeRangeFilter> = _selectedTimeFilter

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery

    private val _selectedCategoryFilter = MutableStateFlow<ItemCategory?>(null)
    val selectedCategoryFilter: StateFlow<ItemCategory?> = _selectedCategoryFilter

    val dashboardSummary: StateFlow<DashboardSummary> = combine(
        items,
        outlets,
        sales,
        _selectedTimeFilter
    ) { itemList, outletList, saleList, filter ->
        val now = System.currentTimeMillis()
        val dayMs = 24 * 60 * 60 * 1000L

        val cutoffTime = when (filter) {
            TimeRangeFilter.DAILY -> now - dayMs
            TimeRangeFilter.WEEKLY -> now - (7 * dayMs)
            TimeRangeFilter.MONTHLY -> now - (30 * dayMs)
            TimeRangeFilter.ALL_TIME -> 0L
        }

        val filteredSalesList = saleList.filter { it.timestamp >= cutoffTime }

        val totalRevenue = filteredSalesList.sumOf { it.totalRevenue }
        val totalCost = filteredSalesList.sumOf { it.totalCost }
        val grossMargin = totalRevenue - totalCost

        val netProfit = if (grossMargin > 0) grossMargin else 0.0
        val netLoss = if (grossMargin < 0) -grossMargin else 0.0

        val totalStockVal = itemList.sumOf { it.currentStock * it.costPrice }
        val lowStockList = itemList.filter { it.isLowStock }

        DashboardSummary(
            totalStockItemsCount = itemList.sumOf { it.currentStock },
            totalStockValue = totalStockVal,
            totalRevenue = totalRevenue,
            totalCost = totalCost,
            netProfit = netProfit,
            netLoss = netLoss,
            lowStockItems = lowStockList,
            filteredSales = filteredSalesList
        )
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = DashboardSummary(0, 0.0, 0.0, 0.0, 0.0, 0.0, emptyList(), emptyList())
    )

    fun setTimeFilter(filter: TimeRangeFilter) {
        _selectedTimeFilter.value = filter
    }

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun setCategoryFilter(category: ItemCategory?) {
        _selectedCategoryFilter.value = category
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
        repository.addItem(
            name = name,
            category = category,
            costPrice = costPrice,
            sellingPrice = sellingPrice,
            currentStock = currentStock,
            unit = unit,
            supplierId = supplierId,
            minStockThreshold = minStockThreshold
        )
    }

    fun updateItem(item: Item) {
        repository.updateItem(item)
    }

    fun deleteItem(itemId: String) {
        repository.deleteItem(itemId)
    }

    fun addOutlet(
        name: String,
        address: String,
        phone: String,
        managerName: String,
        loginUsername: String,
        loginPassword: String
    ) {
        repository.addOutlet(name, address, phone, managerName, loginUsername, loginPassword)
    }

    fun addSupplier(name: String, contactPerson: String, phone: String, email: String, categories: List<String>) {
        repository.addSupplier(name, contactPerson, phone, email, categories)
    }

    fun allotStockToOutlet(itemId: String, outletId: String, quantity: Int, notes: String) {
        repository.allotStockToOutlet(itemId, outletId, quantity, notes)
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
        repository.procureSupplierItem(
            supplierId = supplierId,
            itemName = itemName,
            categoryName = categoryName,
            costPrice = costPrice,
            sellingPrice = sellingPrice,
            quantity = quantity,
            unit = unit,
            allotToOutletId = allotToOutletId
        )
    }

    fun recordSale(outletId: String, itemId: String, quantitySold: Int) {
        repository.recordSale(outletId, itemId, quantitySold)
    }
}
