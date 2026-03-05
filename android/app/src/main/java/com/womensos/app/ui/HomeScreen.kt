package com.womensos.app.ui

import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.womensos.app.viewmodel.SosViewModel

// ── Colors ────────────────────────────────────────────────────────────────────
val SosRed = Color(0xFFD32F2F)
val SosRedLight = Color(0xFFFF5252)
val DarkBg = Color(0xFF0D0D0D)
val CardBg = Color(0xFF1A1A1A)

@Composable
fun HomeScreen(
    onContactsClick: () -> Unit,
    onMapClick: () -> Unit,
    onFakeCallClick: () -> Unit,
    onSettingsClick: () -> Unit,
    viewModel: SosViewModel = viewModel()
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()

    // Pulsating animation for SOS button
    val infiniteTransition = rememberInfiniteTransition(label = "sos_pulse")
    val scale by infiniteTransition.animateFloat(
        initialValue = 1f,
        targetValue = if (uiState.isSOSActive) 1.08f else 1.03f,
        animationSpec = infiniteRepeatable(
            tween(900, easing = EaseInOutSine),
            RepeatMode.Reverse
        ),
        label = "scale"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(DarkBg)
    ) {
        Column(
            modifier = Modifier.fillMaxSize().padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // ── Header ───────────────────────────────────────────────────────
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "🛡️ SafeGuard",
                    color = Color.White,
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold
                )
                IconButton(onClick = onSettingsClick) {
                    Icon(Icons.Default.Settings, contentDescription = "Settings", tint = Color.White)
                }
            }

            Spacer(Modifier.height(12.dp))

            // ── Status Card ───────────────────────────────────────────────────
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = CardBg),
                shape = MaterialTheme.shapes.large
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(12.dp)
                            .background(
                                if (uiState.isSOSActive) SosRed else Color(0xFF4CAF50),
                                CircleShape
                            )
                    )
                    Spacer(Modifier.width(10.dp))
                    Text(
                        text = if (uiState.isSOSActive) "SOS ACTIVE — Guardians Notified" else "You are Safe",
                        color = Color.White,
                        fontWeight = FontWeight.Medium
                    )
                }
            }

            Spacer(Modifier.weight(1f))

            // ── Main SOS Button ───────────────────────────────────────────────
            Box(contentAlignment = Alignment.Center) {
                // Glow rings
                repeat(3) { i ->
                    Box(
                        modifier = Modifier
                            .size((200 + i * 40).dp)
                            .background(
                                SosRed.copy(alpha = (0.05f - i * 0.015f).coerceAtLeast(0f)),
                                CircleShape
                            )
                    )
                }
                Button(
                    onClick = {
                        if (uiState.isSOSActive) viewModel.resolveSOS()
                        // else: caller triggers SOS with location from ViewModel
                    },
                    modifier = Modifier
                        .size(180.dp)
                        .scale(scale),
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (uiState.isSOSActive) Color(0xFF7B0000) else SosRed
                    ),
                    elevation = ButtonDefaults.buttonElevation(12.dp)
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = if (uiState.isSOSActive) "STOP" else "SOS",
                            fontSize = 38.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White
                        )
                        Text(
                            text = if (uiState.isSOSActive) "Cancel Alert" else "HELP ME",
                            fontSize = 12.sp,
                            color = Color.White.copy(alpha = 0.85f)
                        )
                    }
                }
            }

            Spacer(Modifier.weight(1f))

            // ── Quick Action Grid ─────────────────────────────────────────────
            Text("Quick Actions", color = Color.Gray, fontSize = 13.sp, modifier = Modifier.align(Alignment.Start))
            Spacer(Modifier.height(10.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                QuickActionCard(icon = Icons.Default.People, label = "Contacts", onClick = onContactsClick, modifier = Modifier.weight(1f))
                QuickActionCard(icon = Icons.Default.Map, label = "Live Map", onClick = onMapClick, modifier = Modifier.weight(1f))
                QuickActionCard(icon = Icons.Default.Phone, label = "Fake Call", onClick = onFakeCallClick, modifier = Modifier.weight(1f))
            }
            Spacer(Modifier.height(24.dp))
        }

        // ── Loading Overlay ───────────────────────────────────────────────────
        if (uiState.isLoading) {
            Box(
                modifier = Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.6f)),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator(color = SosRed, strokeWidth = 4.dp)
            }
        }

        // ── Error snackbar ────────────────────────────────────────────────────
        uiState.errorMessage?.let { err ->
            Snackbar(
                modifier = Modifier.align(Alignment.BottomCenter).padding(16.dp),
                containerColor = Color(0xFF323232)
            ) {
                Text(err, color = Color.White)
            }
        }
    }
}

@Composable
private fun QuickActionCard(icon: androidx.compose.ui.graphics.vector.ImageVector, label: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Card(
        onClick = onClick,
        modifier = modifier.aspectRatio(1f),
        colors = CardDefaults.cardColors(containerColor = CardBg),
        shape = MaterialTheme.shapes.large
    ) {
        Column(
            modifier = Modifier.fillMaxSize().padding(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Icon(icon, contentDescription = label, tint = SosRed, modifier = Modifier.size(26.dp))
            Spacer(Modifier.height(6.dp))
            Text(label, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Medium)
        }
    }
}
