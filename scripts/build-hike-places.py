"""
Regenerates src/content/generated/hike-places.json: the districts each hike
crosses, and the named places beside its trail.

Reads an OpenStreetMap extract, so no shared server is queried:
  pip install osmium
  curl -LO https://download.geofabrik.de/asia/nepal-latest.osm.pbf
  python scripts/build-hike-places.py nepal-latest.osm.pbf

Run it after build-hikes.mjs. Takes about two minutes.
"""

import json
import math
import re
import sys
from pathlib import Path

import osmium

CONTENT = Path(__file__).resolve().parent.parent / "src/content"
MAX_KM = {"temple": 0.4, "heritage": 0.5, "stay": 0.4}
DEFAULT_MAX_KM = 0.8
MAX_PER_KIND = 8
MIN_DISTRICT_SHARE = 0.03
DISTRICT_NAMES = {"Kavrepalanchok": "Kavre", "Sindhupalchowk": "Sindhupalchok"}

KINDS = {
    ("tourism", "viewpoint"): "view",
    ("natural", "peak"): "view",
    ("natural", "saddle"): "view",
    ("natural", "water"): "nature",
    ("natural", "cave_entrance"): "nature",
    ("natural", "hot_spring"): "nature",
    ("waterway", "waterfall"): "nature",
    ("leisure", "park"): "nature",
    ("leisure", "nature_reserve"): "nature",
    ("tourism", "picnic_site"): "nature",
    ("amenity", "place_of_worship"): "temple",
    ("amenity", "monastery"): "temple",
    ("historic", "monument"): "heritage",
    ("historic", "archaeological_site"): "heritage",
    ("historic", "ruins"): "heritage",
    ("historic", "fort"): "heritage",
    ("historic", "city_gate"): "heritage",
    ("tourism", "museum"): "heritage",
    ("tourism", "attraction"): "heritage",
    ("tourism", "camp_site"): "stay",
    ("tourism", "alpine_hut"): "stay",
}
# Private houses are often tagged as castles; keep the ones named as such.
CASTLE = re.compile(r"durbar|darbar|gadhi|palace|fort", re.I)
# Too vague to help anyone, or not a place to visit.
GENERIC = re.compile(
    r"^(the )?(small |old |big )?(hindu |buddhist )?"
    r"(temple|mandir|stupa|chorten|mani( wall)?|mane( temple)?|gompa|gumba|park|"
    r"pond|pokhari|lake|statue|shalik|saalik|pati|memorial|view ?point|cave|"
    r"waterfall|camp ?site|picnic (spot|area)|garden|wheels|prayer wheels?|rock)$"
    r"|water tank|football|ground\b|\bfarm\b|fish pond|church|entrance|ticket|"
    r"sudhar samiti|zipline|bungee|reserv|clinic|school|party palace|hotel|restaurant",
    re.I,
)
FAITHS = {"hindu", "buddhist", None}


def kind_of(tags):
    if tags.get("historic") == "castle":
        return "heritage" if CASTLE.search(tags.get("name:en") or tags["name"]) else None
    for (key, value), kind in KINDS.items():
        if tags.get(key) == value:
            if kind == "temple" and tags.get("religion") not in FAITHS:
                return None
            return kind
    return None


def read_places(source):
    places = []
    keys = osmium.filter.KeyFilter(*{key for key, _ in KINDS})
    for item in osmium.FileProcessor(source).with_locations().with_filter(keys):
        tags = dict(item.tags)
        if "name" not in tags or item.is_relation():
            continue
        kind = kind_of(tags)
        name = (tags.get("name:en") or tags["name"]).strip()
        if not kind or len(name) > 45 or GENERIC.search(name):
            continue
        if item.is_node():
            lon, lat = item.location.lon, item.location.lat
        else:
            nodes = [n for n in item.nodes if n.location.valid()]
            if not nodes:
                continue
            lons, lats = [n.lon for n in nodes], [n.lat for n in nodes]
            lon = (min(lons) + max(lons)) / 2
            lat = (min(lats) + max(lats)) / 2
        places.append(
            {
                "id": f"{'node' if item.is_node() else 'way'}/{item.id}",
                "name": name,
                "kind": kind,
                "position": [round(lon, 5), round(lat, 5)],
                "known": "wikidata" in tags or "wikipedia" in tags,
            }
        )
    return places


def read_districts(source):
    level = osmium.filter.KeyFilter("admin_level")
    factory = osmium.geom.GeoJSONFactory()
    districts = {}
    reader = osmium.FileProcessor(source).with_areas(level).with_filter(level)
    for item in reader:
        if not item.is_area() or item.tags.get("admin_level") != "6":
            continue
        if item.tags.get("boundary") != "administrative":
            continue
        name = item.tags.get("name:en") or item.tags["name"]
        name = re.sub(r" District.*", "", name)
        shape = json.loads(factory.create_multipolygon(item))
        districts[DISTRICT_NAMES.get(name, name)] = shape["coordinates"]
    return districts


def inside(point, ring):
    x, y = point
    result = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            result = not result
    return result


def districts_of(trail, districts):
    samples = trail[:: max(1, len(trail) // 60)]
    shares = {
        name: sum(any(inside(p, polygon[0]) for polygon in shape) for p in samples)
        / len(samples)
        for name, shape in districts.items()
    }
    names = [n for n, share in shares.items() if share >= MIN_DISTRICT_SHARE]
    return sorted(names, key=lambda name: -shares[name])


def nearest(point, trail):
    """Distance to the trail, and how far along it that is, in kilometres."""
    scale = 111.2 * math.cos(math.radians(point[1]))
    flat = [((x - point[0]) * scale, (y - point[1]) * 111.2) for x, y in trail]
    best, along, walked = math.inf, 0, 0
    for (ax, ay), (bx, by) in zip(flat, flat[1:]):
        dx, dy = bx - ax, by - ay
        length = math.hypot(dx, dy)
        t = max(0, min(1, -(ax * dx + ay * dy) / length**2)) if length else 0
        distance = math.hypot(ax + t * dx, ay + t * dy)
        if distance < best:
            best, along = distance, walked + t * length
        walked += length
    return best, along


def places_near(trail, places, stops):
    lons, lats = [p[0] for p in trail], [p[1] for p in trail]
    margin = 0.012
    skip_ids = {stop["osm"] for stop in stops}
    seen = {re.sub(r"\W", "", stop["name"].lower()) for stop in stops}
    found = []
    for place in places:
        x, y = place["position"]
        if place["id"] in skip_ids or not (
            min(lons) - margin < x < max(lons) + margin
            and min(lats) - margin < y < max(lats) + margin
        ):
            continue
        distance, along = nearest(place["position"], trail)
        if distance <= MAX_KM.get(place["kind"], DEFAULT_MAX_KM):
            found.append((not place["known"], distance, along, place))
    # Well-known places first, then one from each stretch of trail in turn, so
    # a long trek is not represented only by its first village.
    found.sort(key=lambda item: item[:3])
    total = max((along for _, _, along, _ in found), default=0) or 1
    taken, ranked = {}, []
    for item in found:
        stretch = (item[3]["kind"], int(item[2] / total * MAX_PER_KIND * 0.999))
        taken[stretch] = taken.get(stretch, 0) + 1
        ranked.append((item[0], taken[stretch], *item[1:]))
    ranked.sort(key=lambda item: item[:4])

    counts, chosen = {}, []
    for _, _, distance, along, place in ranked:
        key = re.sub(r"\W", "", place["name"].lower())
        kind = place["kind"]
        if key in seen or counts.get(kind, 0) >= MAX_PER_KIND:
            continue
        seen.add(key)
        counts[kind] = counts.get(kind, 0) + 1
        chosen.append(
            {
                "name": place["name"],
                "kind": kind,
                "position": place["position"],
                "offTrailKm": round(distance, 2),
                "atKm": round(along, 1),
            }
        )
    return sorted(chosen, key=lambda place: place["atKm"])


def main(source):
    hikes = json.loads((CONTENT / "generated/hikes.json").read_text())
    stops = {
        hike["slug"]: hike["stops"]
        for hike in json.loads((CONTENT / "hike-stops.json").read_text())
    }
    places, districts = read_places(source), read_districts(source)
    result = {}
    for hike in hikes:
        slug = hike["slug"]
        trail = [point for leg in hike["legs"] for point in leg["coordinates"]]
        result[slug] = {
            "districts": districts_of(trail, districts),
            "places": places_near(trail, places, stops[slug]),
        }
        entry = result[slug]
        print(f"{slug}: {', '.join(entry['districts'])}; {len(entry['places'])} places")
    output = CONTENT / "generated/hike-places.json"
    output.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")))


if __name__ == "__main__":
    main(sys.argv[1])
