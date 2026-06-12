---
title: 파일 구조
description: 모듈 파일 내 요소 배치 순서와 그 근거
sidebar:
  order: 2
  label: 파일 구조
---

## 규칙

모듈 파일은 다음 요소들이 존재하는 경우 아래 순서로 배치한다.

1. 파일의 존재 이유를 설명하는 **선택적 도입 블록 주석**
2. `require`를 통한 **모듈 임포트**
3. **모듈 수준 상수**
4. **모듈 수준 변수와 함수**
5. **모듈이 반환하는 객체**
6. **`return` 문**

## 근거

- **예측 가능성**: 모든 모듈이 같은 형태를 따르면, 독자는 파일을 처음 열었을 때 "임포트가 어디 있고, 공개 인터페이스는 어디 있는지"를 찾기 위해 스캔할 필요가 없다.
- **의존성 가시화**: 임포트가 항상 최상단에 모여 있으면, 모듈의 외부 의존을 파악하기 위해 파일 전체를 훑지 않아도 된다.
- **도입 주석의 범위**: 도입 주석에 파일명·작성자·작성일을 넣지 않는다. 이 정보는 버전 관리 시스템(`git blame`, 파일 시스템)이 더 정확하게 제공한다. 주석에는 **이 파일이 왜 존재하는가**만 적는다.

## 예시

**좋음**

```luau
-- 사용자 입력을 검증하는 헬퍼들의 모음. UI 계층과 서비스 계층 양쪽에서
-- 동일한 규칙을 적용하기 위해 별도 모듈로 분리되었다.

const StringUtil = require("./StringUtil")

const MAX_USERNAME_LENGTH = 32
const USERNAME_PATTERN = "^[%w_]+$"

const function isValidUsername(name: string): boolean
    if #name == 0 or #name > MAX_USERNAME_LENGTH then
        return false
    end
    return StringUtil.matches(name, USERNAME_PATTERN)
end

const Validator = {
    isValidUsername = isValidUsername,
}

return Validator
```

**나쁨**

```luau
const Validator = {}

const MAX_USERNAME_LENGTH = 32

function Validator.isValidUsername(name)
    const StringUtil = require("./StringUtil")  -- 임포트가 함수 안으로 흩어짐
    return StringUtil.matches(name, "^[%w_]+$") and #name <= MAX_USERNAME_LENGTH
end

return Validator
```

위 코드는 동작은 동일하지만 임포트가 함수 본문에 숨어 있어 모듈의 의존을 한눈에 파악할 수 없다.

**예외는 두지 않는다 - 순환 임포트는 재설계로 해결한다**

함수 본문 안에 `require`를 두는 "지연 임포트" 트릭은 순환 의존을 해결하는 안정적인 방법이 아니다. 현재 Luau의 `require`는 순환을 감지하면 런타임 에러를 발생시키며, 함수 본문 내부의 require는 단지 호출 시점을 늦출 뿐 — 클래스처럼 최상위에서 정의되어야 하는 모듈에는 도움이 되지 않는다. 만약 재설계가 아닌 다른 방법으로 순환 임포트 문제를 해결했다면 그것은 robust하지 못한 해결책일 것이다.

따라서 순환 의존이 발생하면 다음 중 하나로 **모듈 구조를 재설계**한다.

1. 두 모듈이 공통으로 의존하는 타입/상수를 **세 번째 모듈**로 분리.
2. 한 모듈을 다른 모듈의 일부로 흡수하여 의존 방향을 단방향으로 정리.
3. 콜백 주입(의존 역전) - 의존받는 쪽이 의존하는 쪽의 함수를 인자로 받음.

향후 [`support-for-cyclic-requires` RFC](https://github.com/luau-lang/rfcs/blob/master/docs/support-for-cyclic-requires.md)가 구현되면 순환 임포트가 부분적으로 허용되지만, 이는 본 절 작성 시점(2026-06)에는 **제안 단계**이므로 채택하지 않는다.

## 장단점

- **장점**: 모듈 형태가 표준화되어 코드 리뷰와 정적 분석이 쉬워진다. 임포트가 모여 있어 의존 관계 그래프 추출이 가능하다. 순환 의존을 허용하지 않음으로써 모듈 그래프가 DAG로 유지된다.
- **단점**: 순환 의존이 있는 기존 코드를 강령에 맞추려면 모듈 분해 작업이 필요하다. 이는 일회성 비용이며, 결과적으로 모듈 경계가 더 명확해지는 이득이 크다.
