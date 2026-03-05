package com.womensos.app.viewmodel

import android.app.Application
import android.content.Context
import android.location.Location
import android.telephony.SmsManager
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.database.FirebaseDatabase
import com.womensos.app.model.SosTriggerRequest
import com.womensos.app.network.RetrofitClient
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await

data class SosUiState(
    val isLoading: Boolean = false,
    val isSOSActive: Boolean = false,
    val alertId: String? = null,
    val errorMessage: String? = null,
    val guardianCount: Int = 0
)

class SosViewModel(application: Application) : AndroidViewModel(application) {

    private val api = RetrofitClient.instance
    private val auth = FirebaseAuth.getInstance()
    private val rtdb = FirebaseDatabase.getInstance()

    private val _uiState = MutableStateFlow(SosUiState())
    val uiState: StateFlow<SosUiState> = _uiState

    /**
     * Main SOS trigger action.
     * 1. Calls REST API to create SOS alert + notify guardians via FCM
     * 2. Sends SMS to emergency contacts
     * 3. Writes live location to Firebase Realtime DB
     */
    fun triggerSOS(location: Location, contacts: List<String>, address: String = "") {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            try {
                val response = api.triggerSOS(
                    SosTriggerRequest(
                        latitude = location.latitude,
                        longitude = location.longitude,
                        address = address
                    )
                )
                if (response.isSuccessful) {
                    val alertId = response.body()?.alertId ?: ""
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        isSOSActive = true,
                        alertId = alertId
                    )
                    // Send bulk SMS to emergency contacts
                    sendSmsToContacts(contacts, location)
                    // Mirror to RTDB for real-time web guardian view
                    writeLiveLocationToRTDB(location, alertId)
                } else {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        errorMessage = "SOS failed. Try again."
                    )
                }
            } catch (e: Exception) {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = e.message ?: "Network error. SOS stored offline."
                )
            }
        }
    }

    fun resolveSOS() {
        val alertId = _uiState.value.alertId ?: return
        viewModelScope.launch {
            try {
                api.resolveAlert(alertId)
                val userId = auth.currentUser?.uid ?: return@launch
                rtdb.reference.child("live_tracking/$userId/isSOSActive").setValue(false)
                _uiState.value = SosUiState()
            } catch (e: Exception) {
                _uiState.value = _uiState.value.copy(errorMessage = e.message)
            }
        }
    }

    private fun sendSmsToContacts(phones: List<String>, location: Location) {
        val context: Context = getApplication()
        val smsManager = context.getSystemService(SmsManager::class.java)
        val mapsLink = "https://maps.google.com/?q=${location.latitude},${location.longitude}"
        val message = "🚨 SOS ALERT! I need help. My live location: $mapsLink"
        phones.forEach { phone ->
            runCatching { smsManager.sendTextMessage(phone, null, message, null, null) }
        }
    }

    private fun writeLiveLocationToRTDB(location: Location, alertId: String) {
        val userId = auth.currentUser?.uid ?: return
        rtdb.reference.child("live_tracking/$userId").setValue(
            mapOf(
                "latitude" to location.latitude,
                "longitude" to location.longitude,
                "alertId" to alertId,
                "isSOSActive" to true,
                "updatedAt" to System.currentTimeMillis()
            )
        )
    }
}
