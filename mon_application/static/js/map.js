
const data = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "Nom": "Amphi"
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          -16.9615479,
          14.7906416
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "Nom": "Bloc pedagogique"
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          -16.9616901,
          14.7907889
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "Nom": "Bloc administrative"
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          -16.9611363,
          14.7909671
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "Nom": "Restaurant"
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          -16.9609392,
          14.7911134
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "Nom": "Boc administrative"
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          -16.9610375,
          14.7913299
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "Nom": "Rectorat"
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          -16.9601661,
          14.7911506
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {},
      "geometry": {
        "type": "Point",
        "coordinates": [
          -16.960531,
          14.7920243
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "Nom": "UFR SES"
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          -16.9621511,
          14.7916292
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "Nom": "Bloc administrative UIT"
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          -16.9627483,
          14.7906183
        ]
      }
    }
  ]
}
const legend = L.control({ position: 'bottomright' });

legend.onAdd = function () {
    const div = L.DomUtil.create('div', 'info legend');
    const couleurs = {
        "Hôpital": "#e92525",
        "Centre de santé": "#247bcc",
        "Poste de santé": "#1cdd46",
        "Centre médico social": "#9E9E9E"
    };

    div.innerHTML = "<h4>Établissements sanitaires</h4>";
    for (const categorie in couleurs) {
        div.innerHTML += `
            <div style="background:white;">
                <span style="
                    display:inline-block;
                    width:12px;
                    height:12px;
                    border-radius:50%;
                    background:${couleurs[categorie]};
                    margin-right:8px;
                "></span>
                ${categorie}
            </div>
        `;
    }
    return div;
};

const getColorByType = (type) => {
    const colors = {
        'Hôpital privé': '#e92525',
        'Hôpital public': '#e92525',
        'Centre de santé': '#247bcc',
        'Poste de santé': '#1cdd46',
        'Centre médico social': '#9E9E9E'
    };
    return colors[type] || '#2b4d63';
};

const styleFunction = (feature) => {
    return {
        fillColor: getColorByType(feature.properties && feature.properties.categorie_nom),
        weight: 2,
        opacity: 1,
        color: 'black',
        dashArray: '3',
        fillOpacity: 0.9
    };
};

window.addEventListener('map:init', function (e) {
    const map = e.detail.map;

    // 1. UIDT
    const uidtLayer = L.geoJSON(data, {
        onEachFeature: (feature, layer) => {
            const nom = (feature.properties && feature.properties.Nom) || 'Sans nom';
            layer.bindPopup(`<b>${nom}</b>`);
        }
    }).addTo(map);

    // 2. Communes
    const communesLayer = L.geoJSON(null, {
        style: {
            color: '#333333',
            weight: 2,
            fillColor: '#f4a261',
            fillOpacity: 0.2
        },
        onEachFeature: (feature, layer) => {
            const nom = (feature.properties && feature.properties.nom) || 'Commune';
            layer.bindPopup(`<b>${nom}</b>`);
        }
    }).addTo(map);

    // 3. Établissements
    const etablissementsLayer = L.geoJSON(null, {
        pointToLayer(feature, latlng) {
            return L.circleMarker(latlng, styleFunction(feature));
        },
        onEachFeature(feature, layer) {
            const nom = (feature.properties && feature.properties.nom) || 'Sans nom';
            layer.bindPopup(`<b>${nom}</b>`);
        }
    }).addTo(map);

    // Panneau unique de couches cochables / décochables
    const overlays = {
        'UIDT': uidtLayer,
        'Communes': communesLayer,
        'Établissements': etablissementsLayer
    };

    const existingControl = map.layercontrol || map.layerscontrol;
    if (existingControl && typeof existingControl.addOverlay === 'function') {
        Object.entries(overlays).forEach(([label, layer]) => {
            existingControl.addOverlay(layer, label);
        });
    } else {
        L.control.layers(null, overlays, { collapsed: false }).addTo(map);
    }

    // Chargement Communes
    fetch('/mon_application/communes_data/')
        .then(r => {
            if (!r.ok) throw new Error('Erreur HTTP communes');
            return r.json();
        })
        .then(geojson => communesLayer.addData(geojson))
        .catch(err => console.error('Erreur communes :', err));

    // Chargement Établissements
    fetch('/mon_application/geojson_data/')
        .then(r => {
            if (!r.ok) throw new Error('Erreur HTTP établissements');
            return r.json();
        })
        .then(geojson => {
            etablissementsLayer.addData(geojson);
            if (etablissementsLayer.getLayers().length > 0) {
                map.fitBounds(etablissementsLayer.getBounds());
            }
        })
        .catch(err => console.error('Erreur établissements :', err));

    legend.addTo(map);
});