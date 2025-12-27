package com.nativedatastream

import android.util.Log
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

class MockDataStream(private val scope: CoroutineScope, private val listener: DataStreamListener) {
    private var job: Job? = null
    private var disconnectTimeInSecond = 0
    private var lastDisconnectTime = 0L
    private var isStarted = false

    fun start() {
        if (isStarted) return

        isStarted = true

        job = scope.launch {
            Log.d("MockDataStream", "Stream started")
            listener.onStart()

            while (isActive) {
                connectedPhase()
                disconnectedPhase()
            }
        }
    }

    fun stop() {
        job?.cancel()
        isStarted = false
    }

    private suspend fun connectedPhase() {
        disconnectTimeInSecond =
            (MIN_DISCONNECT_TIME_IN_SECONDS..MAX_DISCONNECT_TIME_IN_SECONDS).random()
        lastDisconnectTime = System.currentTimeMillis()
        Log.d("MockDataStream", "Disconnect time: $disconnectTimeInSecond seconds")

        while (currentCoroutineContext().isActive) {
            val currentTime = System.currentTimeMillis()
            if (currentTime - lastDisconnectTime >= disconnectTimeInSecond * 1000) {
                Log.d("MockDataStream", "Stream disconnected")
                return
            }

            val number = (1..10).random()
            listener.onMessage(number)

            val delayInMs = (MIN_DELAY_IN_MS..MAX_DELAY_IN_MS).random()
            delay(delayInMs.toLong())
        }
    }

    private suspend fun disconnectedPhase() {
        if (!currentCoroutineContext().isActive) return

        listener.onClose()
        Log.d("MockDataStream", "Stream reconnecting")
        delay(RECONNECT_DELAY_IN_MS)

        Log.d("MockDataStream", "Stream reconnected")
        listener.onReconnected()
    }

    companion object {
        private const val RECONNECT_DELAY_IN_MS = 3000L
        private const val MIN_DISCONNECT_TIME_IN_SECONDS = 30
        private const val MAX_DISCONNECT_TIME_IN_SECONDS = 60
        private const val MIN_DELAY_IN_MS = 100
        private const val MAX_DELAY_IN_MS = 500
    }
}