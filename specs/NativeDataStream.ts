import { TurboModuleRegistry } from 'react-native';
import type { TurboModule } from 'react-native';
import type { EventEmitter } from 'react-native/Libraries/Types/CodegenTypes';

type Payload = {
  timestamp: number;
};

type MessagePayload = Payload & {
  data: number;
};

export interface Spec extends TurboModule {
  start(): void;
  stop(): void;

  readonly onStart: EventEmitter<Payload>;
  readonly onMessage: EventEmitter<MessagePayload>;
  readonly onClose: EventEmitter<Payload>;
  readonly onReconnected: EventEmitter<Payload>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeDataStream');
