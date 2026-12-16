"""키워드 발굴 -> 블랙키위 등급 필터 -> 블로그 초안 생성 자동화 (초안 버전)

실행:  python auto_blog.py [--dry-run] [--config config.json]
필요:  pip install playwright && playwright install chromium
"""
import argparse, csv, glob, json, logging, re, subprocess, sys, time
from datetime import datetime
from pathlib import Path

GRADES = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "F"]
GRADE_RE = re.compile(r"(?<![A-Za-z])([A-D][+-]?|F)(?![A-Za-z])")
log = logging.getLogger("auto_blog")


def grade_ok(grade, min_grade):
    return grade in GRADES and GRADES.index(grade) <= GRADES.index(min_grade)


def latest_file(cwd, pattern):
    files = glob.glob(str(Path(cwd) / pattern))
    return max(files, key=lambda f: Path(f).stat().st_mtime) if files else None


# ---------- 1단계: 키워드 발굴 ----------
def discover_keywords(cfg):
    run_started = time.time()
    log.info("1) 키워드 도구 실행: %s", cfg["command"])
    subprocess.run(cfg["command"], cwd=cfg["cwd"], check=True)
    f = latest_file(cfg["cwd"], cfg["result_glob"])
    if not f or Path(f).stat().st_mtime < run_started:
        raise RuntimeError("키워드 도구 결과 파일을 찾지 못했습니다 (result_glob 확인)")
    log.info("   결과 파일: %s", f)
    with open(f, encoding="utf-8-sig", newline="") as fp:
        rows = list(csv.DictReader(fp))
    kws = [r[cfg["keyword_column"]].strip() for r in rows if r.get(cfg["keyword_column"])]
    return kws[: cfg["max_keywords"]]  # 결과가 이미 경쟁력 순이라고 가정


# ---------- 2단계: 블랙키위 등급 조회 ----------
def fetch_grades(keywords, cfg):
    from playwright.sync_api import sync_playwright
    result = {}
    with sync_playwright() as p:
        # persistent profile: 최초 1회 수동 로그인하면 세션이 유지됨
        ctx = p.chromium.launch_persistent_context(cfg["profile_dir"], headless=cfg["headless"])
        page = ctx.new_page()
        for kw in keywords:
            try:
                page.goto(cfg["url"].format(keyword=kw), wait_until="networkidle", timeout=60000)
                result[kw] = extract_grade(page)
                log.info("   %s -> %s", kw, result[kw])
            except Exception as e:
                log.warning("   %s 조회 실패: %s", kw, e)
                result[kw] = None
            time.sleep(cfg["delay_sec"])
        ctx.close()
    return result


def extract_grade(page):
    # TODO: 실제 페이지에서 '키워드 등급' 요소의 셀렉터를 확인해 교체 (현재는 텍스트 휴리스틱)
    text = page.inner_text("body")
    m = re.search(r"키워드\s*등급\s*[:\s]*([A-DF][+-]?)", text)
    return m.group(1) if m else None


# ---------- 3단계: 블로그 파이프라인 ----------
def run_pipeline(kw, cfg):
    before = set(glob.glob(str(Path(cfg["output_dir"]) / "*")))
    cmd = [c.format(keyword=kw) for c in cfg["command"]]
    log.info("3) 초안 생성: %s", cmd)
    subprocess.run(cmd, cwd=cfg["cwd"], check=True, timeout=cfg["timeout_sec"])
    new = set(glob.glob(str(Path(cfg["output_dir"]) / "*"))) - before
    return sorted(new)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=str(Path(__file__).with_name("config.json")))
    ap.add_argument("--dry-run", action="store_true", help="초안 생성 없이 대상 키워드만 출력")
    args = ap.parse_args()
    cfg = json.loads(Path(args.config).read_text(encoding="utf-8"))

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(message)s",
                        handlers=[logging.StreamHandler(), logging.FileHandler("auto_blog.log", encoding="utf-8")])
    state_path = Path(cfg["state_file"])
    state = json.loads(state_path.read_text(encoding="utf-8")) if state_path.exists() else {}

    keywords = [k for k in discover_keywords(cfg["keyword_tool"]) if k not in state]  # 중복 방지
    log.info("2) 신규 키워드 %d개 등급 조회", len(keywords))
    grades = fetch_grades(keywords, cfg["grade_check"])
    targets = [k for k, g in grades.items() if g and grade_ok(g, cfg["grade_check"]["min_grade"])]
    log.info("   통과(%s 이상): %s", cfg["grade_check"]["min_grade"], targets)

    for kw in keywords:  # 탈락 키워드도 기록해 재조회 방지
        if kw not in targets and grades.get(kw):
            state[kw] = {"grade": grades[kw], "status": "skipped"}
    if not args.dry_run:
        for kw in targets:
            try:
                files = run_pipeline(kw, cfg["blog_pipeline"])
                state[kw] = {"grade": grades[kw], "status": "done", "files": files,
                             "at": datetime.now().isoformat(timespec="seconds")}
            except Exception as e:
                log.error("   %s 실패: %s", kw, e)
                state[kw] = {"grade": grades[kw], "status": "failed", "error": str(e)}
    state_path.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
    log.info("완료")


if __name__ == "__main__":
    sys.exit(main())
