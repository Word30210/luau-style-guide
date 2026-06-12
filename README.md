# Luau 범용 코딩 컨벤션

Luau 코드에 대한 범용 코딩 스타일 가이드를 Astro Starlight 사이트로 제공한다.

원본 출력물은 [`src/content/docs/`](src/content/docs/)에 챕터별 Markdown으로 분할되어 있으며, 빌드 시 사이드바가 자동 생성된다.

## 명령

| 명령 | 동작 |
| :--- | :--- |
| `npm install` | 의존성 설치 |
| `npm run dev` | 로컬 개발 서버 (`http://localhost:4321`) |
| `npm run build` | `./dist/` 로 정적 사이트 빌드 |
| `npm run preview` | 빌드 결과 로컬 미리보기 |

## 구조

```
.
├── src/
│   ├── assets/
│   ├── content/
│   │   └── docs/
│   │       ├── index.mdx          ← 랜딩 (splash)
│   │       ├── overview/          ← 가이드 개요
│   │       ├── introduction/      ← 가이드 소개
│   │       └── sections/          ← 가이드 본문
│   └── content.config.ts
├── public/
├── astro.config.mjs               ← 사이드바·로케일 설정
└── package.json
```

## 참고

- 원본 자료(Luau 공식 문서, RFC) 위치 및 RFC 구현 여부 판정 규칙은 [`CLAUDE.md`](CLAUDE.md) 참조.
- Starlight 문서: <https://starlight.astro.build/>
