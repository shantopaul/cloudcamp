"""
HotZone BD - Raw Data Downloader
Downloads official Bangladesh administrative boundaries, census data,
WorldPop gridded rasters, BBS statistics, and SPARRSO/BARC disaster risk datasets.
"""
import os
import urllib.request
import zipfile
import sys

RAW_DIR = os.path.join(os.path.dirname(__file__), "raw")
os.makedirs(RAW_DIR, exist_ok=True)

URLS = {
    # 1. Official UN OCHA / BBS Admin 3 (Upazila) Boundaries GeoJSON
    "admin_boundaries.zip": "https://data.humdata.org/dataset/401d3fae-4262-48c9-891f-461fd776d49b/resource/cec2abe3-d8b7-4025-9362-9f7e780f2a07/download/bgd_admin_boundaries.geojson.zip",
    
    # 2. BBS 2022 Census Upazila Population (from UN OCHA COD-PS)
    "bgd_admpop_adm3_2022.csv": "https://data.humdata.org/dataset/fdf0606c-8a3b-421a-b3e8-903301e5b2ff/resource/f23d4da2-e473-4960-9d94-37df92c8d044/download/bgd_admpop_adm3_2022.csv",
    "bgd_admin_tabular_data.xlsx": "https://data.humdata.org/dataset/fdf0606c-8a3b-421a-b3e8-903301e5b2ff/resource/a211d3bc-9273-4b22-89c5-e55eaf91a62b/download/bgd_adminboundaries_tabulardata.xlsx",

    # 3. WorldPop 1km Constrained Grids (2015 - 2030)
    "worldpop_2015.tif": "https://data.worldpop.org/GIS/Population/Global_2015_2030/R2025A/2015/BGD/v1/1km_ua/constrained/bgd_pop_2015_CN_1km_R2025A_UA_v1.tif",
    "worldpop_2018.tif": "https://data.worldpop.org/GIS/Population/Global_2015_2030/R2025A/2018/BGD/v1/1km_ua/constrained/bgd_pop_2018_CN_1km_R2025A_UA_v1.tif",
    "worldpop_2020.tif": "https://data.worldpop.org/GIS/Population/Global_2015_2030/R2025A/2020/BGD/v1/1km_ua/constrained/bgd_pop_2020_CN_1km_R2025A_UA_v1.tif",
    "worldpop_2022.tif": "https://data.worldpop.org/GIS/Population/Global_2015_2030/R2025A/2022/BGD/v1/1km_ua/constrained/bgd_pop_2022_CN_1km_R2025A_UA_v1.tif",
    "worldpop_2025.tif": "https://data.worldpop.org/GIS/Population/Global_2015_2030/R2025A/2025/BGD/v1/1km_ua/constrained/bgd_pop_2025_CN_1km_R2025A_UA_v1.tif",
    "worldpop_2030.tif": "https://data.worldpop.org/GIS/Population/Global_2015_2030/R2025A/2030/BGD/v1/1km_ua/constrained/bgd_pop_2030_CN_1km_R2025A_UA_v1.tif",

    # 4. BBS District Statistics (2011 Census upazila stats)
    "bbs_pop_density_2011.csv": "https://raw.githubusercontent.com/yasserius/bd_district_statistics_dataset/main/CSVs_merged-districts/all-districts_CHAPTER-2_Number-of-household-population-and-density-2011.csv",
    "bbs_pop_historical_2011.csv": "https://raw.githubusercontent.com/yasserius/bd_district_statistics_dataset/main/CSVs_merged-districts/all-districts_CHAPTER-2_Population-and-literacy-rate-of-1981-1991-2001-%26-2011-and-number-of-voter-2011.csv",
    "bbs_growth_centres_2011.csv": "https://raw.githubusercontent.com/yasserius/bd_district_statistics_dataset/main/CSVs_merged-districts/all-districts_CHAPTER-2_Number-of-growth-centre-hat-bazar-poultry-farm-dairy-farm-nursery-horticulture-centre-brick-kiln-decorator-service-2011.csv",
    "bbs_civic_amenities_2011.csv": "https://raw.githubusercontent.com/yasserius/bd_district_statistics_dataset/main/CSVs_merged-districts/all-districts_CHAPTER-2_Number-of-filling-station%2C-fire-brigade-station%2C-police-station%2C-camp%2C-union-land-(tohsil)-office%2C-BOP-(BGB-camp)%2C-cyber-cafe-2011.csv",
    "bbs_river_erosion_2011.csv": "https://raw.githubusercontent.com/yasserius/bd_district_statistics_dataset/main/CSVs_merged-districts/all-districts_CHAPTER-3_Occurrence-of-river-erosion-during-the-year-2008-2011-(Yes-No).csv",

    # 5. SPARRSO / BARC National Hazard Datasets
    "bgd_nhr_floods_barc.zip": "https://data.humdata.org/dataset/7362ef2d-7282-459f-bc1b-0347076fcc12/resource/ca979980-e533-43f8-83c9-2a6b5ac570c6/download/bgd_nhr_floods_barc.zip",
    "bgd_nhr_earthquake_barc.zip": "https://data.humdata.org/dataset/7362ef2d-7282-459f-bc1b-0347076fcc12/resource/994c0647-dc44-400f-b969-4f41dc3df812/download/bgd_nhr_earthquake_barc.zip",
    "bgd_nhr_rivererosion_barc.zip": "https://data.humdata.org/dataset/7362ef2d-7282-459f-bc1b-0347076fcc12/resource/b9845724-c2d2-4fd5-9513-98b1f0cc0d25/download/bgd_nhr_rivererosion_barc.zip",

    # 6. HeiGIT / HOT Risk Assessment Datasets
    "cyclone_exposure.csv": "https://hot.storage.heigit.org/heigit-hdx-public/risk_assessment_inputs/bgd/BGD_ADM2_cyclone_exposure.csv",
    "access_indicators.csv": "https://hot.storage.heigit.org/heigit-hdx-public/risk_assessment_inputs/bgd/BGD_ADM2_access.csv",
    "facilities_indicators.csv": "https://hot.storage.heigit.org/heigit-hdx-public/risk_assessment_inputs/bgd/BGD_ADM2_facilities.csv",
}

def download_file(filename, url):
    target = os.path.join(RAW_DIR, filename)
    if os.path.exists(target) and os.path.getsize(target) > 1000:
        print(f"[SKIP] {filename} exists ({os.path.getsize(target):,} bytes)")
        return target
    
    print(f"[DOWNLOADING] {filename} from {url[:70]}...")
    headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) HotZoneBD/1.0"}
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=120) as resp, open(target, "wb") as out:
        out.write(resp.read())
    print(f"[SAVED] {filename} ({os.path.getsize(target):,} bytes)")
    return target

def extract_zips():
    # Extract admin3.geojson from admin_boundaries.zip
    admin_zip = os.path.join(RAW_DIR, "admin_boundaries.zip")
    admin3_geojson = os.path.join(RAW_DIR, "bgd_admin3.geojson")
    if os.path.exists(admin_zip) and not os.path.exists(admin3_geojson):
        print("[EXTRACTING] bgd_admin3.geojson from admin_boundaries.zip...")
        with zipfile.ZipFile(admin_zip) as zf:
            zf.extract("bgd_admin3.geojson", RAW_DIR)
        print(f"[EXTRACTED] bgd_admin3.geojson ({os.path.getsize(admin3_geojson):,} bytes)")

    # Extract BARC hazard shapefiles
    for hz_zip in ["bgd_nhr_floods_barc.zip", "bgd_nhr_earthquake_barc.zip", "bgd_nhr_rivererosion_barc.zip"]:
        zip_path = os.path.join(RAW_DIR, hz_zip)
        extract_folder = os.path.join(RAW_DIR, hz_zip.replace(".zip", ""))
        if os.path.exists(zip_path) and not os.path.exists(extract_folder):
            print(f"[EXTRACTING] {hz_zip} to {extract_folder}...")
            with zipfile.ZipFile(zip_path) as zf:
                zf.extractall(extract_folder)
            print(f"[EXTRACTED] {hz_zip}")

if __name__ == "__main__":
    for fname, url in URLS.items():
        try:
            download_file(fname, url)
        except Exception as e:
            print(f"[ERROR] Failed to download {fname}: {e}", file=sys.stderr)
    extract_zips()
    print("All raw datasets downloaded and extracted successfully.")
