package com.nativedatastream

import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

class BatchingBuffer {
    private val mutex = Mutex()

    private var counter = 0
    private var lastEmitTime = 0L

    suspend fun accumulate(data: Int): Int? {
        var result: Int? = null

        mutex.withLock {
            if (lastEmitTime == 0L) lastEmitTime = System.currentTimeMillis()

            counter += data
            if (counter >= MAX_COUNT || System.currentTimeMillis() - lastEmitTime >= LIMIT_IN_MS) {
                result = counter
                counter = 0
                lastEmitTime = System.currentTimeMillis()
            }
        }

        return result
    }

    companion object Companion {
        private const val MAX_COUNT = 100
        private const val LIMIT_IN_MS = 5 * 1000
    }
}