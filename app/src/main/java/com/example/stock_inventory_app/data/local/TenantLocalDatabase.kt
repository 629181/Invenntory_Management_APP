package com.example.stock_inventory_app.data.local

import com.example.stock_inventory_app.data.model.Item
import com.example.stock_inventory_app.data.model.Outlet
import com.example.stock_inventory_app.data.model.SaleRecord
import com.example.stock_inventory_app.data.model.StockAllotment
import com.example.stock_inventory_app.data.model.Supplier
import java.util.concurrent.ConcurrentHashMap

/**
 * Isolated SQLite / Local Cache Manager.
 * Guarantees zero cross-company data collision by segregating data stores by companyId.
 */
class TenantLocalDatabase private constructor() {

    private val companyItemsMap = ConcurrentHashMap<String, MutableList<Item>>()
    private val companyOutletsMap = ConcurrentHashMap<String, MutableList<Outlet>>()
    private val companySuppliersMap = ConcurrentHashMap<String, MutableList<Supplier>>()
    private val companyAllotmentsMap = ConcurrentHashMap<String, MutableList<StockAllotment>>()
    private val companySalesMap = ConcurrentHashMap<String, MutableList<SaleRecord>>()

    fun getItems(companyId: String): List<Item> {
        return companyItemsMap[companyId] ?: emptyList()
    }

    fun saveItems(companyId: String, items: List<Item>) {
        companyItemsMap[companyId] = items.toMutableList()
    }

    fun addItem(companyId: String, item: Item) {
        val list = companyItemsMap.getOrPut(companyId) { mutableListOf() }
        list.add(item)
    }

    fun updateItem(companyId: String, updatedItem: Item) {
        val list = companyItemsMap[companyId] ?: return
        val index = list.indexOfFirst { it.id == updatedItem.id }
        if (index != -1) {
            list[index] = updatedItem
        }
    }

    fun deleteItem(companyId: String, itemId: String) {
        val list = companyItemsMap[companyId] ?: return
        list.removeAll { it.id == itemId }
    }

    fun getOutlets(companyId: String): List<Outlet> {
        return companyOutletsMap[companyId] ?: emptyList()
    }

    fun saveOutlets(companyId: String, outlets: List<Outlet>) {
        companyOutletsMap[companyId] = outlets.toMutableList()
    }

    fun updateOutlet(companyId: String, updatedOutlet: Outlet) {
        val list = companyOutletsMap[companyId] ?: return
        val index = list.indexOfFirst { it.id == updatedOutlet.id }
        if (index != -1) {
            list[index] = updatedOutlet
        } else {
            list.add(updatedOutlet)
        }
    }

    fun getSuppliers(companyId: String): List<Supplier> {
        return companySuppliersMap[companyId] ?: emptyList()
    }

    fun saveSuppliers(companyId: String, suppliers: List<Supplier>) {
        companySuppliersMap[companyId] = suppliers.toMutableList()
    }

    fun addSupplier(companyId: String, supplier: Supplier) {
        val list = companySuppliersMap.getOrPut(companyId) { mutableListOf() }
        list.add(supplier)
    }

    fun getAllotments(companyId: String): List<StockAllotment> {
        return companyAllotmentsMap[companyId] ?: emptyList()
    }

    fun addAllotment(companyId: String, allotment: StockAllotment) {
        val list = companyAllotmentsMap.getOrPut(companyId) { mutableListOf() }
        list.add(allotment)
    }

    fun saveAllotments(companyId: String, allotments: List<StockAllotment>) {
        companyAllotmentsMap[companyId] = allotments.toMutableList()
    }

    fun getSales(companyId: String): List<SaleRecord> {
        return companySalesMap[companyId] ?: emptyList()
    }

    fun addSaleRecord(companyId: String, saleRecord: SaleRecord) {
        val list = companySalesMap.getOrPut(companyId) { mutableListOf() }
        list.add(saleRecord)
    }

    fun saveSales(companyId: String, sales: List<SaleRecord>) {
        companySalesMap[companyId] = sales.toMutableList()
    }

    companion object {
        @Volatile
        private var instance: TenantLocalDatabase? = null

        fun getInstance(): TenantLocalDatabase {
            return instance ?: synchronized(this) {
                instance ?: TenantLocalDatabase().also { instance = it }
            }
        }
    }
}
