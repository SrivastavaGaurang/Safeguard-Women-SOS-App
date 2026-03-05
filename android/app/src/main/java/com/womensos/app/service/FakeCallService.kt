package com.womensos.app.service

import android.app.*
import android.content.Intent
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.*
import androidx.core.app.NotificationCompat
import com.womensos.app.ui.FakeCallActivity

/**
 * Simulates an incoming call by showing a full-screen notification
 * and playing the device ringtone.
 * Triggered either manually or as a discreet SOS escape mechanism.
 */
class FakeCallService : Service() {

    companion object {
        const val CHANNEL_ID = "fake_call_channel"
        const val NOTIFICATION_ID = 2001
        const val EXTRA_CALLER_NAME = "callerName"
    }

    private var mediaPlayer: MediaPlayer? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val callerName = intent?.getStringExtra(EXTRA_CALLER_NAME) ?: "Mum"
        createNotificationChannel()
        startForeground(NOTIFICATION_ID, buildCallNotification(callerName))
        playRingtone()
        return START_NOT_STICKY
    }

    private fun playRingtone() {
        val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
        mediaPlayer = MediaPlayer.create(this, uri)?.apply {
            isLooping = true
            start()
        }
    }

    private fun buildCallNotification(callerName: String): Notification {
        val fullScreenIntent = PendingIntent.getActivity(
            this, 0,
            Intent(this, FakeCallActivity::class.java).putExtra(EXTRA_CALLER_NAME, callerName),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("📞 Incoming Call")
            .setContentText(callerName)
            .setSmallIcon(android.R.drawable.ic_menu_call)
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setFullScreenIntent(fullScreenIntent, true)
            .setAutoCancel(true)
            .build()
    }

    private fun createNotificationChannel() {
        val channel = NotificationChannel(
            CHANNEL_ID, "Fake Call", NotificationManager.IMPORTANCE_HIGH
        )
        (getSystemService(NOTIFICATION_SERVICE) as NotificationManager)
            .createNotificationChannel(channel)
    }

    override fun onDestroy() {
        super.onDestroy()
        mediaPlayer?.stop()
        mediaPlayer?.release()
        mediaPlayer = null
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
