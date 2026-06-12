---
title: 모듈과 require
description: require 호출의 배치, 정렬, 출처별 블록 분리, 그리고 require-by-string 별칭 규약
sidebar:
  order: 3
  label: 모듈과 require
---

## 규칙

1. 모든 `require` 호출은 **파일 최상단**에 둔다([2장 「파일 구조」](/sections/file-structure/)와 정합).
2. `require` 호출은 **모듈 경로 기준 알파벳 순**으로 정렬한다.
3. 출처가 다른 모듈은 **블록을 나누어** 정렬한다. 권장 순서는:
   1. 표준 라이브러리 (`@std`, `@lute` 등 실행 환경 제공 모듈)
   2. 외부 패키지(서드파티)
   3. 같은 프로젝트 내부 모듈
4. 한 모듈에서 여러 심볼을 직접 꺼내 쓸 때는, `require` 한 줄 다음 줄에 **분해(destructure) 정의**를 모은다. 분해 정의도 알파벳 순.

## 근거

- **정적 분석 가능성**: 모든 `require`가 최상단에 있고 인자가 리터럴 문자열이면, 도구가 의존 그래프를 코드 실행 없이 추출할 수 있다.
- **diff 안정성**: 정렬이 알파벳 순이면 새 임포트 추가/삭제 시 변경되는 줄이 최소화된다([1장「지도 원칙」- 쓰기보다 읽기를 최적화하라](/sections/guiding-principles/#쓰기보다-읽기를-최적화하라)).
- **출처 가시화**: 외부 패키지와 내부 모듈을 시각적으로 분리하면, 보안 리뷰나 라이선스 감사 시 "어떤 외부 코드를 끌어왔는가"를 한 블록만 봐도 확인할 수 있다.

## 예시

**좋음 - 블록 분리와 알파벳 정렬**

```luau
-- 외부 패키지 (서드파티)
const Promise = require("@pkg/Promise")
const Signal = require("@pkg/Signal")

-- 패키지에서 꺼낸 정의
const new = Promise.new
const resolve = Promise.resolve

-- 같은 프로젝트 모듈
const Config = require("./Config")
const StringUtil = require("./util/StringUtil")
const Validator = require("./Validator")
```

**나쁨 - 정렬 없음, 출처 혼재**

```luau
const Validator = require("./Validator")
const Promise = require("@pkg/Promise")
const StringUtil = require("./util/StringUtil")
const Config = require("./Config")
const Signal = require("@pkg/Signal")
```

외부 패키지(`@pkg/...`)와 내부 모듈(`./...`)이 섞여 있고 알파벳 순도 아니라, 임포트를 추가할 때마다 어디에 끼워 넣을지를 매번 판단해야 한다.

**좋음 - 한 모듈에서 다수 심볼을 꺼내는 경우**

```luau
const http = require("@std/http")

const get = HttpService.get
const post = HttpService.post
const request = HttpService.request
```

`HttpService.get(...)`를 매번 호출하지 않고 분해해 두면 호출부가 짧아진다. 분해는 `require` 직후에 모아 둔다.

**나쁨 - 분해 정의가 모듈 본문에 흩어진 경우**

```luau
const http = require("@std/http")

const function fetchUser(id: number)
    const get = HttpService.get  -- 함수마다 분해 반복
    return get("/users/" .. id)
end

const function fetchPost(id: number)
    const get = HttpService.get  -- 같은 분해가 다시 등장
    return get("/posts/" .. id)
end
```

## 장단점

- **장점**: 의존 그래프가 정적으로 추출 가능하다. 임포트 영역만 보고 모듈의 "외부 표면적"을 파악할 수 있다. 정렬 규칙이 자동화 도구(`stylua` 등)로 강제 가능.
- **단점**: 동적 모듈 로딩(예: 플러그인 시스템에서 런타임에 모듈명을 결정해 로드)이 필요한 드문 경우에는 본 규칙을 따를 수 없다. 그런 경우는 **모듈 로더 자체를 별도 헬퍼로 캡슐화**하여, 호출부에서는 일반 함수처럼 보이게 한다.

## require-by-string 별칭과 RFC 상태

본 강령의 예시는 `@pkg/`, `@std/`, `./` 같은 require-by-string 경로 형식을 사용한다. 이 형식의 의미론은 [`new-require-by-string-semantics`](https://github.com/luau-lang/rfcs/blob/master/docs/new-require-by-string-semantics.md), 별칭 정의는 [`require-by-string-aliases`](https://github.com/luau-lang/rfcs/blob/master/docs/require-by-string-aliases.md) RFC에 정의되어 있다.

실행 환경에 따라 별칭 규칙과 `.luaurc` 설정 방식이 다를 수 있다[^1]. 본 강령은 **별칭 그 자체의 규칙은 정의하지 않으며**, 다음만을 요구한다.

- 같은 의미의 모듈은 항상 같은 별칭으로 부른다(한 곳에서 `@pkg/Promise`, 다른 곳에서 `Promise/init`처럼 혼용하지 않는다).
- 별칭은 `.luaurc` 등 환경 설정 파일에서 일괄 관리하고, 코드 본문에서는 그 별칭만 사용한다.

[^1]: Roblox는 따로 환경 설정이 불가능하다. 단 `Workspace`에서 `languageMode`등 일부 설정이 가능하다.