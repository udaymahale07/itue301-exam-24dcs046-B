const parcelEvents = require('../events/parcelEvents');

/**
 * Simulates an asynchronous 2-second SMS notification when a parcel is booked.
 * All errors are caught and logged so background work never crashes the server.
 */
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start | ${new Date().toISOString()} | trackingId=${trackingId} destination=${destinationCity} email=${email || 'N/A'}`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[NOTIFY] done  | ${new Date().toISOString()} | SMS sent for ${trackingId} to ${email || 'customer'}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error | ${new Date().toISOString()} | ${err.message}`);
  }
});
