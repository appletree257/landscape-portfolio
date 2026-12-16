# 조경 포트폴리오 웹사이트

Hugo로 만든 정적 사이트를 Cloudflare Pages에 무료로 올리고, `/admin` 관리자 화면(Sveltia CMS)에서
블로그처럼 프로젝트와 글을 올리는 구성입니다. **비용은 0원**이며, 개인 도메인을 쓰고 싶을 때만 따로 돈이 듭니다.

```
내가 /admin 에서 글 저장 → GitHub 저장소에 자동 저장 → Cloudflare가 자동으로 사이트 다시 빌드 (약 1분)
```

---

## 처음 한 번만 하는 설정 (약 20분)

### 1. GitHub에 올리기
1. https://github.com 에 가입합니다.
2. 오른쪽 위 **+** → **New repository**를 누르고, 이름을 `landscape-portfolio`로 정한 뒤 **Create repository**를 누릅니다.
3. 새 저장소 화면에서 **uploading an existing file**을 누르고, 이 폴더 안의 **모든 파일과 폴더**를 끌어다 놓은 뒤 **Commit changes**를 누릅니다.
   (폴더째가 아니라 `hugo.yaml`, `content`, `layouts` … 이 맨 위에 오도록 올려야 합니다.)

### 2. Cloudflare Pages에 연결하기
1. https://dash.cloudflare.com 에 가입합니다.
2. **Workers & Pages** → **Create** → **Pages** → **Connect to Git**을 누르고, 방금 만든 저장소를 선택합니다.
   (화면 이름은 Cloudflare 업데이트에 따라 조금 다를 수 있습니다.)
3. 빌드 설정은 다음과 같이 입력합니다.
   - Framework preset: **Hugo**
   - Build command: `hugo --minify`
   - Build output directory: `public`
   - Environment variables: `HUGO_VERSION` = `0.172.1`
4. **Save and Deploy**를 누르면 `https://landscape-portfolio.pages.dev` 같은 주소가 생깁니다.

### 3. 주소와 저장소 이름 넣기 (GitHub에서 파일 직접 수정)
- `hugo.yaml`: `baseURL` 값을 2단계에서 받은 실제 주소로 바꿉니다.
- `static/admin/config.yml`: `repo` 값을 `내GitHub아이디/landscape-portfolio`로 바꿉니다.

### 4. 관리자 로그인용 토큰 만들기
1. GitHub에서 프로필 사진 → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**을 누릅니다.
2. 다음과 같이 설정합니다.
   - Repository access: **Only select repositories** → `landscape-portfolio`
   - Permissions → Contents: **Read and write**
3. 생성된 토큰(`github_pat_...`)을 복사합니다. 이 값은 비밀번호처럼 다른 사람에게 보여주지 마세요.
4. `https://내주소.pages.dev/admin` 에 접속해 **Sign In with Token**을 누르고 토큰을 붙여넣습니다.
   한 번 로그인하면 그 브라우저에서는 계속 로그인된 상태로 유지됩니다.

---

## 평소 사용법

| 하고 싶은 것 | 관리자 화면에서 |
|---|---|
| 프로젝트 올리기 | 프로젝트 → New → 이름, 카테고리, 대표 이미지, 추가 이미지, 정보 입력 → Save |
| 프로젝트 아래 이미지·글 이어 붙이기 | 프로젝트 → 스토리 블록 → Add → 이미지 1장 / 이미지 여러 장 / 텍스트 / 인용문 중 선택 (끌어서 순서 변경) |
| 블로그 글 쓰기 | 저널 → New → 제목, 분류 선택, 본문(사진을 끌어다 놓으면 업로드됨) → Save |
| 저널 분류 추가·삭제 | 사이트 설정 → 저널 분류 → + Add / 휴지통 / 끌어서 순서 변경 → Save |
| 메인 화면 사진 바꾸기 | 사이트 설정 → 메인 화면 슬라이드 이미지 |
| 이름, 로고, 이메일 바꾸기 | 사이트 설정 → 기본 정보 |
| 소개, 이력 수정 | 페이지 → About / CV / Contact |

- 업로드한 사진은 자동으로 WebP(최대 2400px)로 줄어듭니다.
- 프로젝트 페이지의 모든 사진은 클릭하면 전체 화면으로 커지고, ← → 키나 손가락으로 넘겨 볼 수 있어요. 큰 화면에서 사진을 한 번 더 클릭하면 2배로 확대됩니다.
- 메인 화면 **Selected Works**에는 프로젝트에서 "메인 화면에 표시"를 체크한 것만 나옵니다.
- 저널 분류는 글이 1개 이상 있어야 탭에 나타나요. 분류 이름을 바꾸면 기존 글에서도 새 이름으로 다시 선택해 주세요.
- 프로젝트 카테고리를 추가하려면 `static/admin/config.yml`의 options와 사이트 설정의 "프로젝트 메뉴 순서"에 같은 이름을 넣으면 됩니다.

## 무료 한도 (Cloudflare Pages Free)
- 방문자 트래픽: 무제한
- 사이트당 파일 수: 20,000개 / 파일 하나당 최대 25MB
- 자동 빌드: 월 500회 (저장 1번 = 빌드 1번)

## 샘플 콘텐츠 지우기
`content/projects`, `content/journal`의 샘플 글과 `static/uploads`의 `project-*`, `journal-*`, `hero-*` 이미지는
임시 자료입니다. 실제 자료를 올린 뒤 관리자 화면이나 GitHub에서 지우면 됩니다.

## 내 컴퓨터에서 미리보기 (선택)
Hugo를 설치한 뒤 이 폴더에서 `hugo server`를 실행하고, http://localhost:1313 에 접속합니다.
