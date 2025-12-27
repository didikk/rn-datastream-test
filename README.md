## How BatchingBuffer Works

1. **Data Reception**: Every data item emitted from MockDataStream is sent to BatchingBuffer's accumulate function.

2. **Accumulation**: When data arrives, it is first added to the internal buffer.

3. **Condition Check**: After accumulation, the function checks if either condition is met:
   - The accumulated value exceeds 100
   - More than 5 seconds have passed since the last emission

4. **Emission**: If either condition is satisfied:
   - The accumulate function returns the accumulated data
   - This data is emitted to React Native
   - All related variables (buffer, timer, etc.) are reset

5. **No Emission**: If neither condition is met, the function returns null, and the data remains in the buffer for future accumulation.

### Thread Safety

A mutex is used to ensure the accumulate function is thread-safe, preventing race conditions when multiple threads access the buffer simultaneously.