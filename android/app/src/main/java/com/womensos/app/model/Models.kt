package com.womensos.app.model

import com.google.gson.annotations.SerializedName

data class User(
    @SerializedName("userId") val userId: String = "",
    @SerializedName("name") val name: String = "",
    @SerializedName("email") val email: String = "",
    @SerializedName("phone") val phone: String? = null,
    @SerializedName("role") val role: String = "user",
    @SerializedName("avatar") val avatar: String? = null,
    @SerializedName("fcmToken") val fcmToken: String? = null,
    @SerializedName("emergencyContacts") val emergencyContacts: List<EmergencyContact> = emptyList(),
    @SerializedName("createdAt") val createdAt: String? = null,
    @SerializedName("lastActive") val lastActive: String? = null
)

data class EmergencyContact(
    @SerializedName("contactId") val contactId: String = "",
    @SerializedName("name") val name: String = "",
    @SerializedName("phone") val phone: String = "",
    @SerializedName("email") val email: String? = null,
    @SerializedName("relationship") val relationship: String = "Contact",
    @SerializedName("verified") val verified: Boolean = false
)

data class SosAlert(
    @SerializedName("alertId") val alertId: String = "",
    @SerializedName("userId") val userId: String = "",
    @SerializedName("timestamp") val timestamp: String? = null,
    @SerializedName("status") val status: String = "active",
    @SerializedName("address") val address: String? = null,
    @SerializedName("resolvedAt") val resolvedAt: String? = null
)

data class LiveTracking(
    @SerializedName("latitude") val latitude: Double = 0.0,
    @SerializedName("longitude") val longitude: Double = 0.0,
    @SerializedName("accuracy") val accuracy: Float? = null,
    @SerializedName("speed") val speed: Float? = null,
    @SerializedName("updatedAt") val updatedAt: Long = 0L,
    @SerializedName("isSOSActive") val isSOSActive: Boolean = false
)

// ── API Response wrappers ─────────────────────────────────────────────────────
data class ApiResponse<T>(
    @SerializedName("success") val success: Boolean,
    @SerializedName("message") val message: String? = null,
    @SerializedName("token") val token: String? = null,
    @SerializedName("user") val user: T? = null,
    @SerializedName("alertId") val alertId: String? = null
)

data class LoginRequest(val email: String, val password: String)
data class RegisterRequest(val name: String, val email: String, val password: String, val phone: String)
data class SosTriggerRequest(val latitude: Double, val longitude: Double, val address: String? = null)
data class LocationUpdateRequest(val latitude: Double, val longitude: Double, val accuracy: Float? = null, val speed: Float? = null)
data class AddContactRequest(val name: String, val phone: String, val email: String? = null, val relationship: String = "Contact")
data class FcmTokenRequest(val fcmToken: String)
