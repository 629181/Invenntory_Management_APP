package com.example.stock_inventory_app.data.auth

import com.example.stock_inventory_app.data.model.CompanyTenant
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class UserSession private constructor() {

    private val _currentCompany = MutableStateFlow<CompanyTenant?>(null)
    val currentCompany: StateFlow<CompanyTenant?> = _currentCompany.asStateFlow()

    val isLoggedIn: Boolean
        get() = _currentCompany.value != null

    val currentCompanyId: String?
        get() = _currentCompany.value?.companyId

    fun login(tenant: CompanyTenant) {
        _currentCompany.value = tenant
    }

    fun logout() {
        _currentCompany.value = null
    }

    companion object {
        @Volatile
        private var instance: UserSession? = null

        fun getInstance(): UserSession {
            return instance ?: synchronized(this) {
                instance ?: UserSession().also { instance = it }
            }
        }
    }
}
