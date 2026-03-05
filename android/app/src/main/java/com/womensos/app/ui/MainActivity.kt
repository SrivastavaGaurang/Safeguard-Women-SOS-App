package com.womensos.app.ui

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.google.firebase.auth.FirebaseAuth
import com.womensos.app.ui.theme.WomenSOSTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            WomenSOSTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    SosNavGraph()
                }
            }
        }
    }
}

@Composable
fun SosNavGraph() {
    val navController = rememberNavController()
    val isLoggedIn = FirebaseAuth.getInstance().currentUser != null
    val startDest = if (isLoggedIn) "home" else "login"

    NavHost(navController = navController, startDestination = startDest) {
        composable("login") {
            LoginScreen(
                onLoginSuccess = { navController.navigate("home") { popUpTo(0) } },
                onRegisterClick = { navController.navigate("register") }
            )
        }
        composable("register") {
            RegisterScreen(
                onRegistered = { navController.navigate("home") { popUpTo(0) } },
                onBackClick = { navController.popBackStack() }
            )
        }
        composable("home") {
            HomeScreen(
                onContactsClick = { navController.navigate("contacts") },
                onMapClick = { navController.navigate("map") },
                onFakeCallClick = { navController.navigate("fakecall") },
                onSettingsClick = { navController.navigate("settings") }
            )
        }
        composable("contacts") { ContactsScreen(onBack = { navController.popBackStack() }) }
        composable("map") { MapScreen(onBack = { navController.popBackStack() }) }
        composable("fakecall") { FakeCallScreen(onBack = { navController.popBackStack() }) }
    }
}
