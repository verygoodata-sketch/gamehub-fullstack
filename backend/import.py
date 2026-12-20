import subprocess as sp, json, concurrent.futures as cf, re, html, pathlib

# Каталог создаётся заранее: ImageMagick не создаёт промежуточные папки.
IMAGE_DIR = pathlib.Path("public/g")
IMAGE_DIR.mkdir(parents=True, exist_ok=True)

ids = [
    1091500,
    1245620,
    1174180,
    1086940,
    292030,
    2358720,
    1593500,
    1817070,
    1145360,
    990080,
    1716740,
    367520,
    413150,
    814380,
    1240440,
    1687950,
]


def curl(url):
    return sp.check_output(["curl", "-sL", "--max-time", "20", url])


def load(i):
    try:
        for lang in ["&cc=lv&l=russian", "&cc=us&l=russian", "&cc=lv&l=english"]:
            try:
                d = json.loads(
                    curl(
                        f"https://store.steampowered.com/api/appdetails?appids={i}"
                        + lang
                    )
                )[str(i)]["data"]
                break
            except:
                pass

        def image(name, urls, size):
            path = f"public/g/{i}{name}.webp"
            for url in urls:
                if pathlib.Path(path).exists():
                    return True
                if not sp.run(
                    ["magick", "-", "-thumbnail", size + ">", "-quality", "85", path],
                    input=curl(url),
                    stderr=sp.DEVNULL,
                ).returncode:
                    return True
            print("missing", i, name, flush=True)

        for name, key, size in [
            ("c", "library_600x900", "600"),
            ("h", "library_hero", "1920"),
        ]:
            image(
                name,
                [
                    f"https://{host}/{folder}/steam/apps/{i}/{key}.jpg"
                    for host, folder in [
                        ("shared.fastly.steamstatic.com", "store_item_assets"),
                        ("shared.akamai.steamstatic.com", "store_item_assets"),
                        ("cdn.cloudflare.steamstatic.com", "steam"),
                        ("cdn.akamai.steamstatic.com", "steam"),
                    ]
                ],
                size,
            )
        shots = []
        for n, s in enumerate(d["screenshots"][:6]):
            urls = [s["path_full"], s["path_thumbnail"], s["path_full"].split("?")[0]]
            if image(str(n), urls, "1200"):
                shots.append(n)
            if len(shots) == 3:
                break
        req = d["pc_requirements"].get("minimum", "")
        req = html.unescape(re.sub("<.*?>", "", req.replace("<li>", "\n"))).strip()
        print(
            i,
            d["name"],
            d["release_date"]["date"],
            d["short_description"][:22],
            shots,
            flush=True,
        )
        return dict(
            id=i,
            name=d["name"],
            date=d["release_date"]["date"],
            studio=d["developers"][0],
            about=html.unescape(d["short_description"]),
            requirements=req,
            shots=shots,
        )
    except Exception as e:
        print(i, e)


with cf.ThreadPoolExecutor(8) as pool:
    records = list(pool.map(load, ids))

pathlib.Path("backend").mkdir(parents=True, exist_ok=True)
with open("backend/raw.json", "w", encoding="utf-8") as output:
    json.dump(records, output, ensure_ascii=False, indent=2)

# Hero и фон авторизации используют отдельные пути из public/.
# Берём загруженный hero Cyberpunk 2077; это локальная копия WebP.
hero = IMAGE_DIR / "1091500h.webp"
if hero.exists():
    import shutil
    shutil.copy2(hero, "public/banner.webp")
    sp.run(["magick", str(hero), "-quality", "88", "public/city.jpg"], check=False)
else:
    print("Не удалось создать banner.webp и city.jpg: отсутствует 1091500h.webp")
