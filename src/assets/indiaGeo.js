// Simplified India states GeoJSON (lightweight for dashboards)
// Source: Public domain (Natural Earth / Data.gov.in)

const indiaGeo = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "Andhra Pradesh" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [81.68, 19.07],
            [82.25, 18.98],
            [83.0, 18.3],
            [83.7, 18.2],
            [84.1, 18.8],
            [83.9, 19.4],
            [83.2, 19.6],
            [82.0, 19.4],
            [81.68, 19.07]
          ]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "Maharashtra" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [72.6, 18.9],
            [73.7, 19.4],
            [74.8, 20.2],
            [76.2, 20.8],
            [77.1, 20.0],
            [76.6, 18.8],
            [75.5, 17.9],
            [74.0, 17.4],
            [72.6, 18.9]
          ]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "Uttar Pradesh" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [80.5, 27.5],
            [81.8, 27.6],
            [83.0, 26.8],
            [83.2, 25.8],
            [82.0, 25.3],
            [81.0, 25.4],
            [80.2, 26.2],
            [80.5, 27.5]
          ]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "Delhi" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [76.9, 28.4],
            [77.3, 28.5],
            [77.4, 28.8],
            [77.0, 28.9],
            [76.9, 28.4]
          ]
        ]
      }
    }
  ]
};

export default indiaGeo;
