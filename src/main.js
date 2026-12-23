
import { ImmersiveView, isSupported } from '@mapplsworld/immersive';

const apiKey = 'mpk_tFGrGoJZLuihxBsbc5Vh83EzgoccJf5A';
const panel = document.getElementById('panel');

// Gurgaon bounding box
const GURGAON_BBOX = {
  west: 76.97517007436545,
  south: 28.382999437998123,
  east: 77.11896447163679,
  north: 28.517543211016374
};

// Bounding box centre
const GURGAON_CENTER = {
  lng: (GURGAON_BBOX.west + GURGAON_BBOX.east) / 2,
  lat: (GURGAON_BBOX.south + GURGAON_BBOX.north) / 2
};

// Your GeoJSON polygon
const GURGAON_POLYGON = [
  [76.97517007436545, 28.517543211016374],
  [77.11896447163679, 28.517543211016374],
  [77.11896447163679, 28.382999437998123],
  [76.97517007436545, 28.382999437998123],
  [76.97517007436545, 28.517543211016374]
];

// Point-in-polygon validation
function isInsideGurgaon(lng, lat) {
  let inside = false;

  for (
    let i = 0, j = GURGAON_POLYGON.length - 1;
    i < GURGAON_POLYGON.length;
    j = i++
  ) {
    const xi = GURGAON_POLYGON[i][0];
    const yi = GURGAON_POLYGON[i][1];
    const xj = GURGAON_POLYGON[j][0];
    const yj = GURGAON_POLYGON[j][1];

    const intersect =
      ((yi > lat) !== (yj > lat)) &&
      (lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi);

    if (intersect) inside = !inside;
  }

  // Include points on the bounding rectangle edges.
  return (
    lng >= GURGAON_BBOX.west &&
    lng <= GURGAON_BBOX.east &&
    lat >= GURGAON_BBOX.south &&
    lat <= GURGAON_BBOX.north
  );
}

if (!isSupported()) {
  panel.textContent = 'WebGL 2 is required for Gurgaon 3D World.';
} else {

  const view = new ImmersiveView('map', {
    apiKey,
    baseUrl: 'https://api.mappls.world',

    camera: {
      lookAt: GURGAON_CENTER,
      distanceM: 11500,
      heading: 0,
      pitch: -45
    },

    controls: 'orbit',
    time: 'local-time',
    quality: 'auto',
    memoryCapMB: 512
  });

  // Navigation leash
  // The leash is circular, not an exact polygon boundary.
  view.setLeash({
    center: GURGAON_CENTER,
    radiusM: 9500,
    minDistanceM: 100,
    maxDistanceM: 18000
  });

  // Gurgaon locations
  const locations = [
    {
      name: 'Gurgaon City Overview',
      lng: 77.047067,
      lat: 28.450271,
      distance: 11500
    },
    {
      name: 'Cyber Hub',
      lng: 77.0880,
      lat: 28.4950,
      distance: 1000
    },
    {
      name: 'Golf Course Road',
      lng: 77.1010,
      lat: 28.4590,
      distance: 1300
    },
    {
      name: 'Kingdom of Dreams',
      lng: 77.0680,
      lat: 28.4670,
      distance: 900
    },
    {
      name: 'MG Road',
      lng: 77.0800,
      lat: 28.4790,
      distance: 1100
    },
    {
      name: 'Sohna Road',
      lng: 77.0430,
      lat: 28.4140,
      distance: 1500
    }
  ];

  // Navigation buttons
  const navigation = document.createElement('div');
  navigation.className = 'navigation';

  locations.forEach(location => {
    const btn = document.createElement('button');

    btn.textContent = location.name;

    btn.onclick = () => {
      if (!isInsideGurgaon(location.lng, location.lat)) {
        alert('Location is outside the Gurgaon demo boundary.');
        return;
      }

      view.flyTo({
        lookAt: {
          lng: location.lng,
          lat: location.lat
        },
        distanceM: location.distance,
        heading: 25,
        pitch: -38
      }, {
        durationMs: 3000
      });
    };

    navigation.appendChild(btn);
  });

  panel.appendChild(navigation);

  // Solar time slider
  const solar = document.createElement('input');

  solar.type = 'range';
  solar.min = 0;
  solar.max = 24;
  solar.step = 0.25;
  solar.value = 16;

  const solarLabel = document.createElement('p');
  solarLabel.textContent = 'Solar time: 16:00';

  solar.oninput = () => {
    const hour = Number(solar.value);
    view.setSolarHour(hour);

    const h = Math.floor(hour);
    const m = Math.round((hour - h) * 60);

    solarLabel.textContent =
      `Solar time: ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  panel.append(solarLabel, solar);

  // Orbit mode
  const orbitBtn = document.createElement('button');
  orbitBtn.textContent = 'Start City Orbit';

  orbitBtn.onclick = () => {
    if (orbitBtn.dataset.active !== 'true') {
      view.orbit({
        secondsPerTurn: 90,
        target: GURGAON_CENTER,
        distanceM: 9000,
        pitch: -40
      });

      orbitBtn.dataset.active = 'true';
      orbitBtn.textContent = 'Stop City Orbit';
    } else {
      view.stopOrbit();

      orbitBtn.dataset.active = 'false';
      orbitBtn.textContent = 'Start City Orbit';
    }
  };

  panel.appendChild(orbitBtn);

  // Clear feature selection
  const clearBtn = document.createElement('button');
  clearBtn.textContent = 'Clear Selection';

  clearBtn.onclick = () => view.setHighlight(null);

  panel.appendChild(clearBtn);

  // Events
  view.on('load', () => {
    console.log('Gurgaon 3D World loaded');
    console.log('Centre:', GURGAON_CENTER);
    console.log('Quality:', view.getQuality());
  });

  view.on('status', status => {
    console.log('3D layer status:', status);
  });


view.on('click', ({ pick }) => {

  if (!pick) return;

  const lat = pick.coordinate.lat;
  const lng = pick.coordinate.lng;

  if (!isInsideGurgaon(lng, lat)) return;

  featureInfo.innerHTML = `
    <strong>${pick.name || 'Unnamed Feature'}</strong><br>
    Type: ${pick.kind || 'Unknown'}<br>
    Mappls ID: ${pick.mid || 'Not available'}<br>
    Latitude: ${lat.toFixed(6)}<br>
    Longitude: ${lng.toFixed(6)}
  `;

  if (pick.mid) {
    view.setHighlight(pick.mid);
  }
});

  view.on('error', error => {
    console.error('3D World error:', error);
  });

  window.gurgaonWorld = view;
}
