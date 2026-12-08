const EventEmitter = require('events');

/**
 * Custom domain event emitter for SwiftParcel asynchronous workflows.
 */
class ParcelEventEmitter extends EventEmitter {}

module.exports = new ParcelEventEmitter();
