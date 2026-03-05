package com.womensos.app.service

import android.app.Service
import android.content.Context
import android.content.Intent
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.IBinder
import kotlin.math.sqrt

/**
 * Background service that detects device shake via accelerometer.
 * When a shake is detected above the threshold, broadcasts an intent
 * that the MainActivity / SosViewModel listens to.
 */
class ShakeDetectorService : Service(), SensorEventListener {

    companion object {
        const val ACTION_SHAKE_DETECTED = "com.womensos.app.SHAKE_DETECTED"
        private const val SHAKE_THRESHOLD_GRAVITY = 2.7f
        private const val SHAKE_SLOP_TIME_MS = 100
        private const val SHAKE_COUNT_RESET_TIME_MS = 3000
    }

    private lateinit var sensorManager: SensorManager
    private var accelerometer: Sensor? = null
    private var shakeTimestamp: Long = 0
    private var shakeCount = 0

    override fun onCreate() {
        super.onCreate()
        sensorManager = getSystemService(Context.SENSOR_SERVICE) as SensorManager
        accelerometer = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
        accelerometer?.let {
            sensorManager.registerListener(this, it, SensorManager.SENSOR_DELAY_UI)
        }
    }

    override fun onSensorChanged(event: SensorEvent) {
        if (event.sensor.type != Sensor.TYPE_ACCELEROMETER) return

        val gX = event.values[0] / SensorManager.GRAVITY_EARTH
        val gY = event.values[1] / SensorManager.GRAVITY_EARTH
        val gZ = event.values[2] / SensorManager.GRAVITY_EARTH
        val gForce = sqrt(gX * gX + gY * gY + gZ * gZ)

        if (gForce > SHAKE_THRESHOLD_GRAVITY) {
            val now = System.currentTimeMillis()
            if (shakeTimestamp + SHAKE_SLOP_TIME_MS > now) return
            if (shakeTimestamp + SHAKE_COUNT_RESET_TIME_MS < now) shakeCount = 0
            shakeTimestamp = now
            shakeCount++

            // Require 3 shakes to trigger (prevent accidental)
            if (shakeCount >= 3) {
                shakeCount = 0
                broadcastShake()
            }
        }
    }

    private fun broadcastShake() {
        val intent = Intent(ACTION_SHAKE_DETECTED)
        intent.setPackage(packageName)
        sendBroadcast(intent)
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}

    override fun onDestroy() {
        super.onDestroy()
        sensorManager.unregisterListener(this)
    }

    override fun onBind(intent: Intent?): IBinder? = null
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int) = START_STICKY
}
