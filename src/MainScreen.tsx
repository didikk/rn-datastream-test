import { useEffect, useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NativeDataStream from '../specs/NativeDataStream';

enum ConnectionStatus {
  NotStarted = 'Not Started',
  Connected = 'Connected',
  Disconnected = 'Disconnected - Retrying',
  Reconnected = 'Reconnected',
}

const StatusColor = {
  [ConnectionStatus.NotStarted]: '#64748b',
  [ConnectionStatus.Connected]: '#10b981',
  [ConnectionStatus.Disconnected]: '#FBBF24',
  [ConnectionStatus.Reconnected]: '#137fec',
};

const MainScreen = () => {
  const [data, setData] = useState({
    counter: 0,
    timestamp: 0,
    connectionStatus: ConnectionStatus.NotStarted,
  });
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    const subOnMessage = NativeDataStream.onMessage(event => {
      console.log('onMessage', event.data, formatTimestamp(event.timestamp));
      setData(prev => ({
        ...prev,
        counter: event.data,
        timestamp: event.timestamp,
      }));
    });

    const subOnStart = NativeDataStream.onStart(event => {
      console.log('onStart', formatTimestamp(event.timestamp));
      setData(prev => ({
        ...prev,
        connectionStatus: ConnectionStatus.Connected,
        timestamp: event.timestamp,
      }));
    });

    const subOnClose = NativeDataStream.onClose(event => {
      console.log('onClose', formatTimestamp(event.timestamp));
      setData(prev => ({
        ...prev,
        connectionStatus: ConnectionStatus.Disconnected,
        timestamp: event.timestamp,
      }));
    });

    const subOnReconnected = NativeDataStream.onReconnected(event => {
      console.log('onReconnected', formatTimestamp(event.timestamp));
      setData(prev => ({
        ...prev,
        connectionStatus: ConnectionStatus.Reconnected,
        timestamp: event.timestamp,
      }));

      setTimeout(() => {
        setData(prev => ({
          ...prev,
          connectionStatus: ConnectionStatus.Connected,
        }));
      }, 3000);
    });

    NativeDataStream.start();

    return () => {
      subOnMessage.remove();
      subOnStart.remove();
      subOnClose.remove();
      subOnReconnected.remove();
      NativeDataStream.stop();
    };
  }, []);

  function handleCrash() {
    setShowError(true);
  }

  if (showError) {
    throw new Error('Intentional crash for testing Error Boundary');
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
      <Text style={styles.header}>Data Stream</Text>
      <View style={styles.spacer} />

      <Text style={styles.currentData}>Current Data</Text>
      <Text style={styles.counter}>{data.counter}</Text>

      <View style={styles.statusContainer}>
        <View
          style={StyleSheet.flatten([
            styles.statusDot,
            {
              backgroundColor: StatusColor[data.connectionStatus],
            },
          ])}
        />
        <Text style={styles.statusText}>{data.connectionStatus}</Text>
      </View>
      <Text style={styles.timestamp}>
        Last updated: {formatTimestamp(data.timestamp)}
      </Text>

      <View style={styles.spacer} />
      <TouchableOpacity
        style={styles.crashButton}
        onPress={handleCrash}
        activeOpacity={0.8}
      >
        <Text style={styles.crashButtonText}>Crash</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

function formatTimestamp(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101922',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  currentData: {
    color: '#64748b',
    fontWeight: 'medium',
    textTransform: 'uppercase',
  },
  counter: {
    fontSize: 80,
    fontWeight: '800',
    color: '#137fec',
    lineHeight: 80,
    marginTop: 8,
  },
  spacer: {
    flex: 1,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusContainer: {
    marginTop: 40,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1C2630',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.5)',
    borderRadius: 48,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  statusText: {
    fontWeight: 'bold',
    color: 'white',
  },
  timestamp: {
    fontSize: 12,
    fontWeight: 'medium',
    color: '#94a3b8',
  },
  crashButton: {
    width: '100%',
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
    borderRadius: 12,
  },
  crashButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f87171',
  },
});

export default MainScreen;
