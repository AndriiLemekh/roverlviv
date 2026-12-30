const PERMISSION_DENIED = 1;
const TIMEOUT_MS = 10 * 1000;

// Wraps the callback-based browser Geolocation API in a Promise.
export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    function fail(geolocationError) {
      const isDenied = geolocationError?.code === PERMISSION_DENIED;
      const error = new Error('The location is unknown');
      error.code = isDenied ? 'LOCATION_DENIED' : 'LOCATION_UNAVAILABLE';
      reject(error);
    }

    if (!navigator.geolocation) {
      fail();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      fail,
      { enableHighAccuracy: true, timeout: TIMEOUT_MS },
    );
  });
}
