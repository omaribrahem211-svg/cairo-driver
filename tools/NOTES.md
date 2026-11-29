# Cairo driver prototype (local only, NOT published; Omar said do not host/publish until it reaches the reference level)
Run: python3 -m http.server in this folder, open index.html (?auto=1&demo=1 for autopilot). prep.mjs builds data.json from /tmp/cairo/{roads,bld}.json (Overpass bbox 30.0400,31.2290,30.0530,31.2440; needs a User-Agent header or Overpass returns 406).
shot.mjs N SKIP renders frames in headless Chrome (swiftshader, ~0.8 s/frame) to /tmp/fr; probe2.mjs checks autopilot.
Done: OSM roads/buildings, taxi, collision, ride loop, HUD, minimap, golden-hour light.
Below reference: no pedestrians, traffic, audio, Nile, landmarks, detailed vehicles/buildings, real-device test.
Added Nov 28: water.json (prepwater.mjs from /tmp/cairo/water.json, Overpass natural=water/riverbank), traffic, pedestrians, audio, Cairo Tower. game.v0.js = earlier version. Omar: keep local, free only, message parent only at an honest milestone vs reference.
Nov 28 20:51: 4 facade variants (mkFacade). Still below reference. Next: landmarks, lights/props, vehicles, dialogue.
Nov 28 22:39: CC0 glTF taxi+sedan (tevy.dev, CC0), OSM-named landmarks (museum, Omar Makram mosque, Maspero, Ritz, Semiramis, Groppi, Yacoubian, Arab League, Stock Exchange) with own facades + cards, Cairo Tower. Heights of landmarks are approximations.
Nov 29 07:48: added CC0 tevy.dev delivery-van/minivan (microbus stand-ins), motor-scooter, traffic-light models (static, not functional).
