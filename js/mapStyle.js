export const  mapStyle={
    "version": 8,
    "name": "Vintage World Map - Brown & Beige",
    "metadata": {
      "mapbox:autocomposite": false
    },
    "sources": {
      "composite": {
        "url": "mapbox://mapbox.mapbox-streets-v8",
        "type": "vector"
      }
    },
    "sprite": "mapbox://sprites/mapbox/streets-v12",
    "glyphs": "mapbox://fonts/mapbox/{fontstack}/{range}.pbf",
    "layers": [
      {
        "id": "background",
        "type": "background",
        "paint": {
          "background-color": "#d9c8b3"
        }
      },
      {
        "id": "water",
        "type": "fill",
        "source": "composite",
        "source-layer": "water",
        "paint": {
          "fill-color": "#8b7355",
          "fill-opacity": 0.9
        }
      },
      {
        "id": "road",
        "type": "line",
        "source": "composite",
        "source-layer": "road",
        "filter": [
          "!=",
          [
            "get",
            "class"
          ],
          "structure"
        ],
        "paint": {
          "line-color": "#e8dcc8",
          "line-width": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            4,
            0.5,
            15,
            3
          ]
        }
      },
      {
        "id": "admin-0-boundary",
        "type": "line",
        "source": "composite",
        "source-layer": "admin",
        "filter": [
          "==",
          [
            "get",
            "admin_level"
          ],
          0
        ],
        "paint": {
          "line-color": "#a68975",
          "line-width": 1.5,
          "line-dasharray": [
            4,
            2
          ]
        }
      },
      {
        "id": "admin-1-boundary",
        "type": "line",
        "source": "composite",
        "source-layer": "admin",
        "filter": [
          "==",
          [
            "get",
            "admin_level"
          ],
          1
        ],
        "paint": {
          "line-color": "#bfa88c",
          "line-width": 0.75,
          "line-dasharray": [
            2,
            2
          ],
          "line-opacity": 0.7
        }
      },
      {
        "id": "place-label",
        "type": "symbol",
        "source": "composite",
        "source-layer": "place_label",
        "layout": {
          "text-field": [
            "get",
            "name"
          ],
          "text-font": [
            "Playfair Display Bold"

          ],
          "text-size": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            2,
            10,
            15,
            24
          ],
          "text-transform": "uppercase",
          "text-letter-spacing": 0.08,
          "text-radial-offset": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            2,
            0.5,
            8,
            0
          ]
        },
        "paint": {
          "text-color": "#5c4033",
          "text-halo-color": "#f5f1ed",
          "text-halo-width": 1.5,
          "text-opacity": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            1,
            0.6,
            3,
            1
          ]
        }
      },
      {
        "id": "settlement-label",
        "type": "symbol",
        "source": "composite",
        "source-layer": "place_label",
        "filter": [
          "match",
          [
            "get",
            "class"
          ],
          "settlement",
          true,
          false
        ],
        "layout": {
          "text-field": [
            "get",
            "name"
          ],
          "text-font": [
            "Playfair Display Regular"
          ],
          "text-size": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            5,
            8,
            15,
            14
          ],
          "text-offset": [
            0,
            1.2
          ]
        },
        "paint": {
          "text-color": "#6b4423",
          "text-halo-color": "#f5f1ed",
          "text-halo-width": 1,
          "text-opacity": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            4,
            0.4,
            8,
            1
          ]
        }
      }
    ]}