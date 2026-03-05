package com.womensos.app.network

import com.womensos.app.model.*
import retrofit2.Response
import retrofit2.http.*

interface ApiService {

    // ── Auth ──────────────────────────────────────────────────────────────────
    @POST("auth/register")
    suspend fun register(@Body request: RegisterRequest): Response<ApiResponse<User>>

    @POST("auth/login")
    suspend fun login(@Body request: LoginRequest): Response<ApiResponse<User>>

    @POST("auth/google")
    suspend fun googleSignIn(@Body body: Map<String, String>): Response<ApiResponse<User>>

    @PUT("auth/fcm-token")
    suspend fun updateFcmToken(@Body request: FcmTokenRequest): Response<ApiResponse<Void>>

    @GET("auth/me")
    suspend fun getMe(): Response<ApiResponse<User>>

    // ── SOS ───────────────────────────────────────────────────────────────────
    @POST("sos/trigger")
    suspend fun triggerSOS(@Body request: SosTriggerRequest): Response<ApiResponse<Void>>

    @PUT("sos/resolve/{alertId}")
    suspend fun resolveAlert(@Path("alertId") alertId: String): Response<ApiResponse<Void>>

    @GET("sos/history")
    suspend fun getSosHistory(): Response<Map<String, Any>>

    // ── Tracking ──────────────────────────────────────────────────────────────
    @POST("tracking/update")
    suspend fun updateLocation(@Body request: LocationUpdateRequest): Response<ApiResponse<Void>>

    @GET("tracking/live/{userId}")
    suspend fun getLiveLocation(@Path("userId") userId: String): Response<ApiResponse<LiveTracking>>

    @GET("tracking/history")
    suspend fun getRouteHistory(): Response<Map<String, Any>>

    // ── Contacts ──────────────────────────────────────────────────────────────
    @GET("contacts")
    suspend fun getContacts(): Response<Map<String, Any>>

    @POST("contacts")
    suspend fun addContact(@Body request: AddContactRequest): Response<Map<String, Any>>

    @DELETE("contacts/{contactId}")
    suspend fun removeContact(@Path("contactId") contactId: String): Response<ApiResponse<Void>>

    // ── Users ─────────────────────────────────────────────────────────────────
    @GET("users/profile")
    suspend fun getProfile(): Response<ApiResponse<User>>

    @PUT("users/profile")
    suspend fun updateProfile(@Body body: Map<String, String>): Response<ApiResponse<Void>>
}
