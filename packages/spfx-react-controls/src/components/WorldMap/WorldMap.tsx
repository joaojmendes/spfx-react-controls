import { FC, useMemo } from "react";

import { IWorldMapProps } from "./IWorldMapProps";
import MaplibreWorldMap from "./WorldMapControl";
import { data } from "./data";
import { useLogging } from "../../hooks/useLogging";

const WorldMap: FC<IWorldMapProps> = (_props) => {
  const { verbose } = useLogging();

  const countries: data[] = useMemo(
    () => [
      {
        id: "sirilanka",
        name: "Siri Lanka",
        imageUrl: "https://flagcdn.com/lk.svg",
        link: "https://en.wikipedia.org/wiki/Sri_Lanka",
        coordinates: [80.7718, 7.8731],
      },
      {
        id: "maldives",
        name: "Maldives",
        imageUrl: "https://flagcdn.com/mv.svg",
        link: "https://en.wikipedia.org/wiki/Maldives",
        coordinates: [73.2207, 3.2028],
      },
      {
        id: "belgium",
        name: "Belgium",
        imageUrl: "https://flagcdn.com/be.svg",
        link: "https://en.wikipedia.org/wiki/Belgium",
        coordinates: [4.4699, 50.5039],
      },
      {
        id: "netherlands",
        name: "Netherlands",
        imageUrl: "https://flagcdn.com/nl.svg",
        link: "https://en.wikipedia.org/wiki/Netherlands",
        coordinates: [5.2913, 52.1326],
      },
      {
        id: "luxembourg",
        name: "Luxembourg",
        imageUrl: "https://flagcdn.com/lu.svg",
        link: "https://en.wikipedia.org/wiki/Luxembourg",
        coordinates: [6.1296, 49.8153],
      },
      {
        id: "uae",
        name: "United Arab Emirates",
        imageUrl: "https://flagcdn.com/ae.svg",
        link: "https://en.wikipedia.org/wiki/United_Arab_Emirates",
        coordinates: [53.8478, 23.4241],
      },
      {
        id: "northAmerica",
        name: "North America",
        imageUrl: "https://flagcdn.com/na.svg",
        link: "https://en.wikipedia.org/wiki/North_America",
        coordinates: [-100.0, 54.5260], // Central point
      },
      {
        id: "oman",
        name: "Oman",
        imageUrl: "https://flagcdn.com/om.svg",
        link: "https://en.wikipedia.org/wiki/Oman",
        coordinates: [58.5453, 21.5126],
      },
      {
        id: "china",
        name: "China",
        imageUrl: "https://flagcdn.com/cn.svg",
        link: "https://en.wikipedia.org/wiki/China",
        coordinates: [104.1954, 35.8617],
      },
      {
        id: "africa",
        name: "Africa",
        imageUrl: "https://flagcdn.com/af.svg",
        link: "https://en.wikipedia.org/wiki/Africa",
        coordinates: [21.0936, 7.1881], // Central Africa
      },
      {
        id: "algeria",
        name: "Algeria",
        imageUrl: "https://flagcdn.com/dz.svg",
        link: "https://en.wikipedia.org/wiki/Algeria",
        coordinates: [1.6596, 28.0339],
      },
      {
        id: "chile",
        name: "Chile",
        imageUrl: "https://flagcdn.com/cl.svg",
        link: "https://en.wikipedia.org/wiki/Chile",
        coordinates: [-71.5429, -35.6751],
      },
      {
        id: "argentina",
        name: "Argentina",
        imageUrl: "https://flagcdn.com/ar.svg",
        link: "https://en.wikipedia.org/wiki/Argentina",
        coordinates: [-63.6167, -38.4161],
      },
      {
        id: "australia",
        name: "Australia",
        imageUrl: "https://flagcdn.com/au.svg",
        link: "https://en.wikipedia.org/wiki/Australia",
        coordinates: [133.7751, -25.2744],
      },
      {
        id: "austria",
        name: "Austria",
        imageUrl: "https://flagcdn.com/at.svg",
        link: "https://en.wikipedia.org/wiki/Austria",
        coordinates: [14.5501, 47.5162],
      },
       
      {
        id: "bolivia",
        name: "Bolivia",
        imageUrl: "https://flagcdn.com/bo.svg",
        link: "https://en.wikipedia.org/wiki/Bolivia",
        coordinates: [-63.5887, -16.2902],
      },
      {
        id: "brazil",
        name: "Brazil",
        imageUrl: "https://flagcdn.com/br.svg",
        link: "https://en.wikipedia.org/wiki/Brazil",
        coordinates: [-51.9253, -14.2350],
      },
      {
        id: "canada",
        name: "Canada",
        imageUrl: "https://flagcdn.com/ca.svg",
        link: "https://en.wikipedia.org/wiki/Canada",
        coordinates: [-106.3468, 56.1304],
      },
      
     
      {
        id: "caribbean",
        name: "Caribbean",
        imageUrl: "https://flagcdn.com/bq.svg",
        link: "https://en.wikipedia.org/wiki/Caribbean",
        coordinates: [-63.0, 16.0], // Central Caribbean
      },
      {
        id: "colombia",
        name: "Colombia",
        imageUrl: "https://flagcdn.com/co.svg",
        link: "https://en.wikipedia.org/wiki/Colombia",
        coordinates: [-74.2973, 4.5709],
      },
      {
        id: "czechRepublic",
        name: "Czech Republic",
        imageUrl: "https://flagcdn.com/cz.svg",
        link: "https://en.wikipedia.org/wiki/Czech_Republic",
        coordinates: [15.4729, 49.8175],
      },
      {
        id: "denmark",
        name: "Denmark",
        imageUrl: "https://flagcdn.com/dk.svg",
        link: "https://en.wikipedia.org/wiki/Denmark",
        coordinates: [9.5018, 56.2639],
      },
      {
        id: "ecuador",
        name: "Ecuador",
        imageUrl: "https://flagcdn.com/ec.svg",
        link: "https://en.wikipedia.org/wiki/Ecuador",
        coordinates: [-78.1834, -1.8312],
      },
      {
        id: "egypt",
        name: "Egypt",
        imageUrl: "https://flagcdn.com/eg.svg",
        link: "https://en.wikipedia.org/wiki/Egypt",
        coordinates: [30.8025, 26.8206],
      },
      {
        id: "finland",
        name: "Finland",
        imageUrl: "https://flagcdn.com/fi.svg",
        link: "https://en.wikipedia.org/wiki/Finland",
        coordinates: [25.7482, 61.9241],
      },
      {
        id: "france",
        name: "France",
        imageUrl: "https://flagcdn.com/fr.svg",
        link: " https://en.wikipedia.org/wiki/France",
        coordinates: [2.2137, 46.6034],
      },
      {
        id: "morocco",
        name: "Morocco",
        imageUrl: "https://flagcdn.com/ma.svg",
        link: "https://en.wikipedia.org/wiki/Morocco",
        coordinates: [-7.0926, 31.7917],
      },
      {
        id: "germany",
        name: "Germany",
        imageUrl: "https://flagcdn.com/de.svg",
        link: "https://en.wikipedia.org/wiki/Germany",
        coordinates: [10.4515, 51.1657],
      },
      {
        id: "greece",
        name: "Greece",
        imageUrl: "https://flagcdn.com/gr.svg",
        link: "https://en.wikipedia.org/wiki/Greece",
        coordinates: [21.8243, 39.0742],
      },
      {
        id: "hungary",
        name: "Hungary",
        imageUrl: "https://flagcdn.com/hu.svg",
        link: "https://en.wikipedia.org/wiki/Hungary",
        coordinates: [19.5033, 47.1625],
      },
      {
        id: "iceland",
        name: "Iceland",
        imageUrl: "https://flagcdn.com/is.svg",
        link: "https://en.wikipedia.org/wiki/Iceland",
        coordinates: [-19.0208, 64.9631],
      },
      {
        id: "india",
        name: "India",
        imageUrl: "https://flagcdn.com/in.svg",
        link: "https://en.wikipedia.org/wiki/India",
        coordinates: [78.9629, 20.5937],
      },
      {
        id: "indonesia",
        name: "Indonesia",
        imageUrl: "https://flagcdn.com/id.svg",
        link: "https://en.wikipedia.org/wiki/Indonesia",
        coordinates: [113.9213, -0.7893],
      },
      {
        id: "ireland",
        name: "Ireland",
        imageUrl: "https://flagcdn.com/ie.svg",
        link: "https://en.wikipedia.org/wiki/Ireland",
        coordinates: [-8.2439, 53.4129],
      },
      {
        id: "italy",
        name: "Italy",
        imageUrl: "https://flagcdn.com/it.svg",
        link: "https://en.wikipedia.org/wiki/Italy",
        coordinates: [12.5674, 41.8719],
      },
      {
        id: "japan",
        name: "Japan",
        imageUrl: "https://flagcdn.com/jp.svg",
        link: "https://en.wikipedia.org/wiki/Japan",
        coordinates: [138.2529, 36.2048],
      },
      {
        id: "Kuwait",
        name: "Kuwait",
        imageUrl: "https://flagcdn.com/jo.svg",
        link: "https://en.wikipedia.org/wiki/Kuwait",
        coordinates: [48.1472, 29.3759  ],
      },
      {
        id: "latvia",
        name: "Latvia",
        imageUrl: "https://flagcdn.com/lv.svg",
        link: "https://en.wikipedia.org/wiki/Latvia",
        coordinates: [24.6032, 56.8796],
      },
      {
        id: "lithuania",
        name: "Lithuania",
        imageUrl: "https://flagcdn.com/lt.svg",
        link: "https://en.wikipedia.org/wiki/Lithuania",
        coordinates: [23.8813, 55.1694],
      },
      {
        id: "mexico",
        name: "Mexico",
        imageUrl: "https://flagcdn.com/mx.svg",
        link: "https://en.wikipedia.org/wiki/Mexico",
        coordinates: [-102.5528, 23.6345],
      },
      {
        id: "newZealand",
        name: "New Zealand",
        imageUrl: "https://flagcdn.com/nz.svg",
        link: "https://en.wikipedia.org/wiki/New_Zealand",
        coordinates: [174.885971, -40.900557],
      },
      {
        id: "northMacedonia",
        name: "North Macedonia",
        imageUrl: "https://flagcdn.com/mk.svg",
        link: "https://en.wikipedia.org/wiki/North_Macedonia",
        coordinates: [21.7453, 41.6086],
      },
      {
        id: "norway",
        name: "Norway",
        imageUrl: "https://flagcdn.com/no.svg",
        link: "https://en.wikipedia.org/wiki/Norway",
        coordinates: [8.4689, 60.472],
      },
      {
        id: "peru",
        name: "Peru",
        imageUrl: "https://flagcdn.com/pe.svg",
        link: "https://en.wikipedia.org/wiki/Peru",
        coordinates: [-75.0152, -9.1900],
      },
      {
        id: "philippines",
        name: "Philippines",
        imageUrl: "https://flagcdn.com/ph.svg",
        link: "https://en.wikipedia.org/wiki/Philippines",
        coordinates: [121.7740, 12.8797],
      },
      {
        id: "poland",
        name: "Poland",
        imageUrl: "https://flagcdn.com/pl.svg",
        link: "https://en.wikipedia.org/wiki/Poland",
        coordinates: [19.1451, 51.9194],
      },
      {
        id: "portugal",
        name: "Portugal",
        imageUrl: "https://flagcdn.com/pt.svg",
        link: "https://en.wikipedia.org/wiki/Portugal",
        coordinates: [-8.2245, 39.3999],
      },
      {
        id: "qatar",
        name: "Qatar",
        imageUrl: "https://flagcdn.com/qa.svg",
        link: "",
        coordinates: [51.1839, 25.3548],
      },
      {
        id: "iraq",
        name: "Iraq",
        imageUrl: "https://flagcdn.com/iq.svg",
        link: "https://en.wikipedia.org/wiki/Iraq",
        coordinates: [43.6793, 33.2232],
      },
      {
        id: "romania",
        name: "Romania",
        imageUrl: "https://flagcdn.com/ro.svg",
        link: "https://en.wikipedia.org/wiki/Romania",
        coordinates: [24.9668, 45.9432],
      },
      {
        id: "serbia",
        name: "Serbia",
        imageUrl: "https://flagcdn.com/rs.svg",
        link: "https://en.wikipedia.org/wiki/Serbia",
        coordinates: [21.0059, 44.0165],
      },
      {
        id: "singapore",
        name: "Singapore & Malaysia",
        imageUrl: "https://flagcdn.com/sg.svg",
        link: "https://en.wikipedia.org/wiki/Singapore",
        coordinates: [103.8198, 1.3521],
      },
      {
        id: "spain",
        name: "Spain",
        imageUrl: "https://flagcdn.com/es.svg",
        link: "https://en.wikipedia.org/wiki/Spain",
        coordinates: [-3.7492, 40.4637],
      },
      {
        id: "sweden",
        name: "Sweden",
        imageUrl: "https://flagcdn.com/se.svg",
        link: "https://en.wikipedia.org/wiki/Sweden",
        coordinates: [18.6435, 60.1282],
      },
      {
        id: "switzerland",
        name: "Switzerland",
        imageUrl: "https://flagcdn.com/ch.svg",
        link: "https://en.wikipedia.org/wiki/Switzerland",
        coordinates: [8.2275, 46.8182],
      },
      {
        id: "turkiye",
        name: "Turkiye",
        imageUrl: "https://flagcdn.com/tr.svg",
        link: "https://en.wikipedia.org/wiki/Turkey",
        coordinates: [35.2433, 38.9637],
      },
      {
        id: "uk",
        name: "UK",
        imageUrl: "https://flagcdn.com/gb.svg",
        link: "https://en.wikipedia.org/wiki/United_Kingdom",
        coordinates: [-3.4359, 55.3781],
      },
      {
        id: "ukraine",
        name: "Ukraine",
        imageUrl: "https://flagcdn.com/ua.svg",
        link: "https://en.wikipedia.org/wiki/Ukraine",
        coordinates: [31.1656, 48.3794],
      },
      {
        id: "uruguay",
        name: "Uruguay",
        imageUrl: "https://flagcdn.com/uy.svg",
        link: "https://en.wikipedia.org/wiki/Uruguay",
        coordinates: [-55.7658, -32.5228],
      },
      {
        id: "usa",
        name: "USA",
        imageUrl: "https://flagcdn.com/us.svg",
        link: "https://en.wikipedia.org/wiki/United_States",
        coordinates: [-95.7129, 37.0902],
      },
      {
        id: "venezuela",
        name: "Venezuela",
        imageUrl: "https://flagcdn.com/ve.svg",
        link: "https://en.wikipedia.org/wiki/Venezuela",
        coordinates: [-66.5897, 6.4238],
      },
    ],
    []
  );

  return (
    <section>
      <MaplibreWorldMap
        data={countries}
        onClick={(c) => verbose("Clicked", c)}
        style={{ width: "100%", height: "100vh" }}
      />
    </section>
  );
};

export default WorldMap;
