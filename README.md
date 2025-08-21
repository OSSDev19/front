# AI 의료정보 검증 프론트엔드

## 📋 프로젝트 개요

이 프로젝트는 **React 19** 기반의 AI 의료·약품 정보 검증 시스템의 프론트엔드입니다. 사용자가 의료 정보를 입력하면 백엔드 API와 연동하여 실시간으로 검증 결과를 제공하며, Chrome 브라우저 확장 기능으로도 동작합니다.

### 🎯 주요 목적
- 의료 정보의 정확성 실시간 검증
- 사용자 친화적인 인터페이스 제공
- Chrome 확장 기능을 통한 웹페이지 내 검증
- 신뢰도 점수 및 상세 검증 근거 제공

## 🏗️ 프로젝트 구조

```
front/
├── public/                    # 정적 파일
│   ├── index.html            # 메인 HTML 파일
│   ├── manifest.json         # Chrome 확장 매니페스트
│   ├── content.js            # 콘텐츠 스크립트
│   ├── popup.css             # 팝업 스타일
│   ├── config.js             # 설정 파일
│   └── modules/              # 확장 기능 모듈
│       ├── popupManager.js   # 팝업 관리
│       ├── resultManager.js  # 결과 관리
│       └── verificationAPI.js # API 연동
├── src/                      # React 소스 코드
│   ├── components/           # React 컴포넌트
│   │   ├── TextSelector.js   # 텍스트 선택 컴포넌트
│   │   ├── VerificationButton.js # 검증 버튼
│   │   └── VerificationResult.js # 검증 결과 표시
│   ├── hooks/               # 커스텀 React 훅
│   │   ├── useTextSelection.js # 텍스트 선택 관리
│   │   └── useVerification.js # 검증 로직 관리
│   ├── services/            # API 서비스
│   │   └── api.js          # 백엔드 API 연동
│   ├── App.js              # 메인 앱 컴포넌트
│   ├── App.css             # 앱 스타일
│   ├── index.js            # 앱 진입점
│   └── index.css           # 글로벌 스타일
├── build/                   # 프로덕션 빌드 결과물
├── node_modules/           # Node.js 의존성
├── package.json            # 프로젝트 설정 및 의존성
├── package-lock.json       # 의존성 잠금 파일
└── README.md              # 이 파일
```

## 🚀 주요 기능

### 1. 웹 애플리케이션
- **React 19** 기반 모던 UI/UX
- 실시간 의료 정보 검증
- 직관적인 사용자 인터페이스
- 반응형 디자인 (모바일/데스크톱 지원)
- 검증 결과 시각화

### 2. Chrome 브라우저 확장
- 웹페이지에서 텍스트 선택 및 검증
- 팝업 인터페이스로 빠른 검증
- 콘텐츠 스크립트를 통한 페이지 연동
- 자동 텍스트 감지 및 선택

### 3. 검증 결과 표시
- 신뢰도 점수 (0-100%) 시각화
- 상세한 검증 근거 표시
- 출처 정보 및 참고 자료 제공
- 색상 코딩된 결과 표시

## 🛠️ 기술 스택

### Frontend Framework
- **React 19.1.0** - 사용자 인터페이스 프레임워크
- **React DOM 19.1.0** - DOM 렌더링

### Development Tools
- **React Scripts 5.0.1** - 개발 및 빌드 도구
- **Web Vitals 2.1.4** - 성능 측정

### Testing
- **@testing-library/react 16.3.0** - React 컴포넌트 테스트
- **@testing-library/jest-dom 6.6.3** - Jest DOM 매처
- **@testing-library/user-event 13.5.0** - 사용자 이벤트 시뮬레이션
- **@testing-library/dom 10.4.0** - DOM 테스트 유틸리티

### Browser Extension
- **Chrome Extension API** - 브라우저 확장 기능
- **Manifest V3** - 확장 기능 매니페스트

### Styling
- **CSS3** - 스타일링
- **Responsive Design** - 반응형 디자인

## 📦 설치 및 실행

### 사전 요구사항
- Node.js 16.0.0 이상
- npm 8.0.0 이상
- Chrome 브라우저 (확장 기능 사용 시)

### 1. 프로젝트 클론
```bash
git clone <repository-url>
cd proto/front
```

### 2. 의존성 설치
```bash
npm install
```

### 3. 개발 서버 실행
```bash
npm start
```
- 브라우저에서 `http://localhost:3000` 접속
- 자동으로 브라우저가 열리지 않는 경우 수동으로 접속

### 4. 프로덕션 빌드
```bash
npm run build
```
- `build/` 폴더에 최적화된 프로덕션 파일 생성

### 5. 테스트 실행
```bash
npm test
```
- Jest를 사용한 단위 테스트 실행
- 대화형 테스트 모드 제공

### 6. 코드 이젝트 (고급 사용자)
```bash
npm run eject
```
⚠️ **주의**: 이 명령은 되돌릴 수 없습니다!

## 🔧 설정

### 환경 변수
프로젝트 루트에 `.env` 파일을 생성하여 설정:

```env
# 백엔드 API 서버 URL
REACT_APP_API_URL=http://localhost:8000

# 개발 모드 설정
REACT_APP_DEBUG=true

# Chrome 확장 기능 ID (선택사항)
REACT_APP_EXTENSION_ID=your_extension_id
```

### Chrome 확장 기능 설정

#### 1. 개발자 모드 활성화
1. Chrome 브라우저에서 `chrome://extensions/` 접속
2. 우측 상단의 "개발자 모드" 토글 활성화

#### 2. 확장 기능 로드
1. "압축해제된 확장 프로그램을 로드합니다" 버튼 클릭
2. `front/public` 폴더 선택
3. 확장 기능이 성공적으로 로드되면 브라우저 툴바에 아이콘 표시

#### 3. 확장 기능 사용
1. 웹페이지에서 검증하고 싶은 텍스트 선택
2. 우클릭 후 "의료정보 검증" 메뉴 선택
3. 또는 확장 기능 아이콘 클릭하여 팝업에서 직접 입력

## 📊 컴포넌트 구조

### 주요 컴포넌트

#### 1. App.js
- 메인 애플리케이션 컴포넌트
- 전체 레이아웃 관리
- 라우팅 및 상태 관리

#### 2. TextSelector.js
- 텍스트 선택 및 입력 인터페이스
- 드래그 앤 드롭 지원
- 자동 텍스트 감지

#### 3. VerificationButton.js
- 검증 요청 버튼
- 로딩 상태 표시
- 에러 처리

#### 4. VerificationResult.js
- 검증 결과 표시
- 신뢰도 점수 시각화
- 상세 정보 토글

### 커스텀 훅

#### 1. useTextSelection.js
- 텍스트 선택 상태 관리
- 선택된 텍스트 추출
- 선택 이벤트 처리

#### 2. useVerification.js
- 검증 API 호출
- 결과 상태 관리
- 에러 처리

### 서비스

#### 1. api.js
- 백엔드 API 통신
- HTTP 요청/응답 처리
- 에러 핸들링

## 🎨 UI/UX 특징

### 디자인 시스템
- **모던한 미니멀 디자인**
- **직관적인 사용자 인터페이스**
- **접근성 고려** (WCAG 2.1 준수)
- **다크/라이트 모드 지원** (향후 업데이트 예정)

### 반응형 디자인
- **모바일 우선 설계**
- **태블릿 및 데스크톱 최적화**
- **터치 친화적 인터페이스**

### 시각적 피드백
- **로딩 애니메이션**
- **성공/에러 상태 표시**
- **진행률 표시**
- **색상 코딩된 결과**

## 🔍 사용법

### 웹 애플리케이션 사용
1. 브라우저에서 `http://localhost:3000` 접속
2. 검증하고 싶은 의료 정보를 텍스트 영역에 입력
3. "검증하기" 버튼 클릭
4. 검증 결과 확인 및 상세 정보 탐색

### Chrome 확장 기능 사용
1. 웹페이지에서 검증할 텍스트 선택
2. 우클릭 후 "의료정보 검증" 선택
3. 팝업에서 검증 결과 확인
4. 또는 확장 기능 아이콘 클릭하여 직접 입력

## 🐛 문제 해결

### 일반적인 문제

#### 1. 개발 서버가 시작되지 않는 경우
```bash
# 포트 3000이 사용 중인 경우
npm start -- --port 3001
```

#### 2. 의존성 설치 오류
```bash
# node_modules 삭제 후 재설치
rm -rf node_modules package-lock.json
npm install
```

#### 3. Chrome 확장 기능이 작동하지 않는 경우
- 개발자 모드가 활성화되어 있는지 확인
- 확장 기능을 다시 로드
- 브라우저 캐시 삭제

#### 4. API 연결 오류
- 백엔드 서버가 실행 중인지 확인
- `REACT_APP_API_URL` 환경 변수 확인
- CORS 설정 확인

### 디버깅
- 브라우저 개발자 도구 사용
- React Developer Tools 확장 기능 설치
- 콘솔 로그 확인

## 📈 성능 최적화

### 현재 적용된 최적화
- **React.memo**를 통한 컴포넌트 메모이제이션
- **useCallback** 및 **useMemo** 훅 활용
- **Code Splitting** 적용
- **Lazy Loading** 구현

### 추가 최적화 계획
- **Service Worker** 구현
- **PWA** 지원
- **Bundle 분석** 및 최적화
- **이미지 최적화**

## 🔒 보안

### 현재 보안 조치
- **HTTPS** 사용 권장
- **CORS** 설정
- **XSS 방지** (React 기본 제공)
- **CSRF 토큰** 사용

### 보안 모범 사례
- 환경 변수를 통한 민감 정보 관리
- 정기적인 의존성 업데이트
- 보안 취약점 스캔

## 🤝 기여하기

### 개발 환경 설정
1. 프로젝트 포크
2. 로컬에 클론
3. 의존성 설치
4. 개발 서버 실행

### 코딩 스타일
- **ESLint** 규칙 준수
- **Prettier** 포맷팅 사용
- **TypeScript** 사용 권장 (향후 마이그레이션 예정)

### 테스트
- 새로운 기능에 대한 테스트 작성
- 기존 테스트 통과 확인
- 테스트 커버리지 유지

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 📞 지원

### 이슈 리포트
- GitHub Issues를 통한 버그 리포트
- 기능 요청 및 개선 제안

### 문의사항
- 프로젝트 관련 문의: [이메일 주소]
- 기술 지원: [기술 지원 채널]

---

**버전**: 2.0.0  
**최종 업데이트**: 2025년 8월 21일  
**개발자**: AI 의료정보 검증 팀
