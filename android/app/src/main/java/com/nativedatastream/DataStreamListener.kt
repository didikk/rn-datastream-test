package com.nativedatastream

interface DataStreamListener {
    fun onStart()
    fun onMessage(data: Int)
    fun onClose()
    fun onReconnected()
}