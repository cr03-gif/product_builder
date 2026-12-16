# 블로그 자동화 초안

흐름: `naver_keyword_tool` 실행 → 결과 CSV 읽기 → 블랙키위 등급 조회(B- 이상) → `blog` 파이프라인 실행 → `output`에 초안

## 설치
    pip install playwright && playwright install chromium
## 첫 실행 (로그인 필요 시)
`config.json`의 `headless`를 false로 두고 실행 → 열린 브라우저에서 블랙키위 로그인 (이후 세션 유지)
## 확인용
    python auto_blog.py --dry-run
## 매일 자동 실행 (Windows 작업 스케줄러)
    schtasks /create /tn "BlogAuto" /tr "python C:\Users\brown\Desktop\CLAUDE\blog_automation\auto_blog.py" /sc daily /st 09:00

## 맞춰야 할 가정 (config.json)
- 키워드 도구 실행 파일명/결과 위치/컬럼명
- 블로그 파이프라인 실행 명령과 키워드 전달 방식
- 블랙키위 등급 셀렉터 (`extract_grade`)
