package com.nativedatastream

import android.util.Log
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.cancel
import com.nativedatastream.NativeDataStreamSpec
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.Arguments

class NativeDataStreamModule(reactContext: ReactApplicationContext) :
    NativeDataStreamSpec(reactContext) {

    private val batchingBuffer = BatchingBuffer()
    private val moduleScope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private val dataStream = MockDataStream(moduleScope, object : DataStreamListener {
        override fun onStart() {
            val payload = Arguments.createMap().apply {
                putDouble("timestamp", System.currentTimeMillis().toDouble())
            }
            emitOnStart(payload)
        }

        override fun onMessage(data: Int) {
            moduleScope.launch {
                val accumulatedData = batchingBuffer.accumulate(data)
                accumulatedData?.let {
                    Log.d("NativeDataStreamModule", "Accumulated data: $it")
                    val payload = Arguments.createMap().apply {
                        putDouble("timestamp", System.currentTimeMillis().toDouble())
                        putInt("data", it)
                    }
                    emitOnMessage(payload)
                }
            }
        }

        override fun onClose() {
            val payload = Arguments.createMap().apply {
                putDouble("timestamp", System.currentTimeMillis().toDouble())
            }
            emitOnClose(payload)
        }

        override fun onReconnected() {
            val payload = Arguments.createMap().apply {
                putDouble("timestamp", System.currentTimeMillis().toDouble())
            }
            emitOnReconnected(payload)
        }
    })

    override fun getName() = NAME

    override fun start() {
        dataStream.start()
    }

    override fun stop() {
        dataStream.stop()
    }

    override fun invalidate() {
        super.invalidate()
        moduleScope.cancel()
    }

    companion object {
        const val NAME = "NativeDataStream"
    }
}